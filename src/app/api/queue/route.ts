import { NextRequest, NextResponse } from "next/server";
import { getQueueForDoctor } from "@/data";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const doctorId = searchParams.get("doctorId");

  if (!doctorId) {
    return NextResponse.json(
      { error: "Doctor ID is required" },
      { status: 400 }
    );
  }

  const queue = await getQueueForDoctor(doctorId);
  return NextResponse.json({ queue });
}
