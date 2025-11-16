"use server";

import { createClient } from "@/lib/supabase/client";

/**
 * Fix queue data by updating placeholder doctor IDs with actual UUIDs
 * Run this once to fix your existing queue data
 */
export async function fixQueueDoctorIds() {
  const supabase = createClient();

  // Get all doctors
  const { data: doctors, error: doctorError } = await supabase
    .from("doctors_list")
    .select("id, name")
    .limit(10);

  if (doctorError || !doctors || doctors.length === 0) {
    return {
      success: false,
      error: "No doctors found. Please add doctors first.",
    };
  }

  console.log("Found doctors:", doctors);

  // Get queue entries with placeholder IDs
  const { data: queueEntries, error: queueError } = await supabase
    .from("queue")
    .select("*");

  if (queueError) {
    return {
      success: false,
      error: "Failed to fetch queue: " + queueError.message,
    };
  }

  if (!queueEntries || queueEntries.length === 0) {
    return {
      success: false,
      error: "No queue entries found",
    };
  }

  console.log("Found queue entries:", queueEntries.length);

  // Map placeholder IDs to actual doctor UUIDs
  const updates = [];

  for (const entry of queueEntries) {
    let newDoctorId = entry.doctor_id;

    // Map placeholder IDs to actual UUIDs
    if (entry.doctor_id === "doctor-id-1" && doctors[0]) {
      newDoctorId = doctors[0].id;
    } else if (entry.doctor_id === "doctor-id-2" && doctors[1]) {
      newDoctorId = doctors[1].id;
    } else if (entry.doctor_id === "doctor-id-3" && doctors[2]) {
      newDoctorId = doctors[2].id;
    }

    if (newDoctorId !== entry.doctor_id) {
      updates.push({
        id: entry.id,
        oldDoctorId: entry.doctor_id,
        newDoctorId: newDoctorId,
      });

      // Update the entry
      const { error: updateError } = await supabase
        .from("queue")
        .update({ doctor_id: newDoctorId })
        .eq("id", entry.id);

      if (updateError) {
        console.error("Error updating entry:", entry.id, updateError);
      }
    }
  }

  return {
    success: true,
    message: `Updated ${updates.length} queue entries`,
    updates: updates,
    doctors: doctors,
  };
}
