import { NextResponse } from "next/server";
import { addPatientToQueue } from "@/actions/queue-actions";

/**
 * API endpoint to add a patient to the queue
 * POST /api/queue/add
 * Body: { patient_name, patient_id, doctor_id, estimated_wait_time }
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { patient_name, patient_id, doctor_id, estimated_wait_time } = body;

    // Validate required fields
    if (!patient_name || !patient_id || !doctor_id) {
      return NextResponse.json(
        {
          error: "Missing required fields: patient_name, patient_id, doctor_id",
        },
        { status: 400 }
      );
    }

    // Add patient to queue
    const result = await addPatientToQueue({
      patient_name,
      patient_id,
      doctor_id,
      queue_position: 0, // Will be auto-assigned
      status: "waiting",
      estimated_wait_time: estimated_wait_time || 15,
    });

    return NextResponse.json({
      success: true,
      data: result,
      message: "Patient added to queue successfully",
    });
  } catch (error) {
    console.error("Error adding patient to queue:", error);
    return NextResponse.json(
      { error: "Failed to add patient to queue" },
      { status: 500 }
    );
  }
}
