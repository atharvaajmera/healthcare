import { NextResponse } from "next/server";
import { getQueueForDoctor } from "@/actions/queue-actions";

/**
 * API endpoint to get queue for a doctor
 * GET /api/queue/doctor/[doctorId]
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ doctorId: string }> }
) {
  try {
    const { doctorId } = await params;

    if (!doctorId) {
      return NextResponse.json(
        { error: "Doctor ID is required" },
        { status: 400 }
      );
    }

    const queue = await getQueueForDoctor(doctorId);

    return NextResponse.json({
      success: true,
      data: queue,
      count: queue.length,
    });
  } catch (error) {
    console.error("Error fetching queue:", error);
    return NextResponse.json(
      { error: "Failed to fetch queue" },
      { status: 500 }
    );
  }
}
