import { NextRequest, NextResponse } from "next/server";
import { markPatientAsTreated } from "@/data";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { patientQueueId } = body;

  if (!patientQueueId) {
    return NextResponse.json(
      { error: "Patient Queue ID is required" },
      { status: 400 }
    );
  }

  await markPatientAsTreated(patientQueueId);
  return NextResponse.json({ success: true });
}
