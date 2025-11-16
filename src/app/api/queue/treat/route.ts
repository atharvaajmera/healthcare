import { NextResponse } from "next/server";
import { markPatientAsTreated } from "@/actions/queue-actions";

/**
 * API endpoint to mark a patient as treated
 * POST /api/queue/treat
 * Body: { queue_id }
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { queue_id } = body;

    // Validate required fields
    if (!queue_id) {
      return NextResponse.json(
        { error: "Missing required field: queue_id" },
        { status: 400 }
      );
    }

    // Mark patient as treated
    const result = await markPatientAsTreated(queue_id);

    return NextResponse.json({
      success: true,
      data: result,
      message: "Patient marked as treated successfully",
    });
  } catch (error) {
    console.error("Error marking patient as treated:", error);
    return NextResponse.json(
      { error: "Failed to mark patient as treated" },
      { status: 500 }
    );
  }
}
