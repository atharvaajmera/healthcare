"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { QueueInsert, QueueUpdate } from "@/types/queue";

/**
 * Get all queue entries for a specific doctor
 */
export async function getQueueForDoctor(doctorId: string) {
  const supabase = await createClient();

  console.log("🔍 Fetching queue for doctor:", doctorId);

  const { data, error } = await supabase
    .from("queue")
    .select("*")
    .eq("doctor_id", doctorId)
    .neq("status", "completed")
    .order("queue_position", { ascending: true });

  if (error) {
    console.error("❌ Error fetching queue:", error);
    return [];
  }

  console.log("✅ Queue data fetched:", data?.length || 0, "entries");
  console.log("📊 Queue data:", data);

  return data || [];
}

/**
 * Add a patient to the queue
 */
export async function addPatientToQueue(queueData: QueueInsert) {
  const supabase = await createClient();

  // Get the next queue position for this doctor
  const { data: existingQueue } = await supabase
    .from("queue")
    .select("queue_position")
    .eq("doctor_id", queueData.doctor_id)
    .neq("status", "completed")
    .order("queue_position", { ascending: false })
    .limit(1);

  const nextPosition =
    existingQueue && existingQueue.length > 0
      ? existingQueue[0].queue_position + 1
      : 1;

  const { data, error } = await supabase
    .from("queue")
    .insert({
      ...queueData,
      queue_position: nextPosition,
      check_in_time: queueData.check_in_time || new Date().toISOString(),
    })
    .select()
    .single();

  if (error) {
    console.error("Error adding patient to queue:", error);
    throw new Error("Failed to add patient to queue");
  }

  revalidatePath("/admin/queue-management");
  revalidatePath("/queue-view");

  return data;
}

/**
 * Mark a patient as treated (completed)
 */
export async function markPatientAsTreated(queueId: string) {
  const supabase = await createClient();

  // Get the patient being marked as completed
  const { data: patient, error: fetchError } = await supabase
    .from("queue")
    .select("doctor_id, queue_position")
    .eq("id", queueId)
    .single();

  if (fetchError || !patient) {
    console.error("Error fetching patient:", fetchError);
    throw new Error("Patient not found");
  }

  // Mark patient as completed
  const { error: updateError } = await supabase
    .from("queue")
    .update({ status: "completed" })
    .eq("id", queueId);

  if (updateError) {
    console.error("Error marking patient as treated:", updateError);
    throw new Error("Failed to mark patient as treated");
  }

  // Reorder remaining patients in the queue
  const { data: remainingPatients, error: fetchRemainingError } = await supabase
    .from("queue")
    .select("id, queue_position")
    .eq("doctor_id", patient.doctor_id)
    .neq("status", "completed")
    .gt("queue_position", patient.queue_position)
    .order("queue_position", { ascending: true });

  if (
    !fetchRemainingError &&
    remainingPatients &&
    remainingPatients.length > 0
  ) {
    // Update positions for remaining patients
    const updates = remainingPatients.map((p, index) => ({
      id: p.id,
      queue_position: patient.queue_position + index,
    }));

    for (const update of updates) {
      await supabase
        .from("queue")
        .update({ queue_position: update.queue_position })
        .eq("id", update.id);
    }
  }

  // If no one is in-progress, mark the first waiting patient as in-progress
  const { data: inProgressPatients } = await supabase
    .from("queue")
    .select("id")
    .eq("doctor_id", patient.doctor_id)
    .eq("status", "in-progress")
    .limit(1);

  if (!inProgressPatients || inProgressPatients.length === 0) {
    const { data: nextPatient } = await supabase
      .from("queue")
      .select("id")
      .eq("doctor_id", patient.doctor_id)
      .eq("status", "waiting")
      .order("queue_position", { ascending: true })
      .limit(1);

    if (nextPatient && nextPatient.length > 0) {
      await supabase
        .from("queue")
        .update({ status: "in-progress" })
        .eq("id", nextPatient[0].id);
    }
  }

  revalidatePath("/admin/queue-management");
  revalidatePath("/queue-view");

  return { success: true };
}

/**
 * Update queue entry
 */
export async function updateQueueEntry(queueId: string, updates: QueueUpdate) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("queue")
    .update(updates)
    .eq("id", queueId)
    .select()
    .single();

  if (error) {
    console.error("Error updating queue entry:", error);
    throw new Error("Failed to update queue entry");
  }

  revalidatePath("/admin/queue-management");
  revalidatePath("/queue-view");

  return data;
}

/**
 * Delete queue entry
 */
export async function deleteQueueEntry(queueId: string) {
  const supabase = await createClient();

  const { error } = await supabase.from("queue").delete().eq("id", queueId);

  if (error) {
    console.error("Error deleting queue entry:", error);
    throw new Error("Failed to delete queue entry");
  }

  revalidatePath("/admin/queue-management");
  revalidatePath("/queue-view");

  return { success: true };
}

/**
 * Get all completed patients for a doctor (for history)
 */
export async function getCompletedQueueForDoctor(doctorId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("queue")
    .select("*")
    .eq("doctor_id", doctorId)
    .eq("status", "completed")
    .order("updated_at", { ascending: false });

  if (error) {
    console.error("Error fetching completed queue:", error);
    return [];
  }

  return data || [];
}
