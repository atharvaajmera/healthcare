"use server";

import { createClient } from "@/lib/supabase/server";
import { getDoctors } from "@/data";

/**
 * Initialize queue with sample data for testing
 * This is useful for development/testing
 */
export async function initializeSampleQueue() {
  const supabase = await createClient();

  // Get first two doctors
  const doctors = await getDoctors();
  if (doctors.length === 0) {
    throw new Error("No doctors found. Please add doctors first.");
  }

  const doctor1Id = doctors[0].id;
  const doctor2Id = doctors[1]?.id || doctor1Id;

  const now = new Date();

  const sampleData = [
    // Doctor 1's queue
    {
      patient_name: "John Smith",
      patient_id: "P001",
      doctor_id: doctor1Id,
      queue_position: 1,
      status: "in-progress" as const,
      check_in_time: now.toISOString(),
      estimated_wait_time: 5,
    },
    {
      patient_name: "Emily Johnson",
      patient_id: "P002",
      doctor_id: doctor1Id,
      queue_position: 2,
      status: "waiting" as const,
      check_in_time: new Date(now.getTime() - 10 * 60000).toISOString(),
      estimated_wait_time: 15,
    },
    {
      patient_name: "Michael Brown",
      patient_id: "P003",
      doctor_id: doctor1Id,
      queue_position: 3,
      status: "waiting" as const,
      check_in_time: new Date(now.getTime() - 5 * 60000).toISOString(),
      estimated_wait_time: 25,
    },
    // Doctor 2's queue
    {
      patient_name: "Sarah Davis",
      patient_id: "P004",
      doctor_id: doctor2Id,
      queue_position: 1,
      status: "in-progress" as const,
      check_in_time: new Date(now.getTime() - 15 * 60000).toISOString(),
      estimated_wait_time: 5,
    },
    {
      patient_name: "Robert Wilson",
      patient_id: "P005",
      doctor_id: doctor2Id,
      queue_position: 2,
      status: "waiting" as const,
      check_in_time: new Date(now.getTime() - 8 * 60000).toISOString(),
      estimated_wait_time: 20,
    },
  ];

  try {
    const { data, error } = await supabase
      .from("queue")
      .insert(sampleData)
      .select();

    if (error) {
      console.error("Error inserting sample data:", error);
      throw new Error(`Failed to initialize sample queue: ${error.message}`);
    }

    console.log(`✅ Initialized ${data.length} sample queue entries`);
    return {
      success: true,
      count: data.length,
      data,
    };
  } catch (error) {
    console.error("Error in initializeSampleQueue:", error);
    throw error;
  }
}

/**
 * Clear all queue data (for testing)
 * WARNING: This will delete all queue entries!
 */
export async function clearAllQueue() {
  const supabase = await createClient();

  try {
    const { error } = await supabase
      .from("queue")
      .delete()
      .neq("id", "00000000-0000-0000-0000-000000000000"); // Delete all

    if (error) {
      console.error("Error clearing queue:", error);
      throw new Error(`Failed to clear queue: ${error.message}`);
    }

    console.log("✅ Cleared all queue entries");
    return { success: true };
  } catch (error) {
    console.error("Error in clearAllQueue:", error);
    throw error;
  }
}

/**
 * Clear completed patients from queue
 */
export async function clearCompletedPatients() {
  const supabase = await createClient();

  try {
    const { error } = await supabase
      .from("queue")
      .delete()
      .eq("status", "completed");

    if (error) {
      console.error("Error clearing completed patients:", error);
      throw new Error(`Failed to clear completed patients: ${error.message}`);
    }

    console.log("✅ Cleared completed patients");
    return { success: true };
  } catch (error) {
    console.error("Error in clearCompletedPatients:", error);
    throw error;
  }
}
