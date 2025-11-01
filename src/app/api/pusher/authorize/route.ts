// src/app/api/pusher/auth/route.ts

import { NextRequest, NextResponse } from 'next/server';
import pusher from '@/lib/pusher';

export async function GET() {
  return NextResponse.json({ ok: true, method: 'GET' });
}

export async function POST(req: NextRequest) {
  try {
    const data = await req.formData();
    const socketId = data.get('socket_id') as string;
    const channel = data.get('channel_name') as string;

    const authResponse = pusher.authorizeChannel(socketId, channel);

    return NextResponse.json(authResponse);

  } catch (error) {
    console.error("Pusher auth error:", error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}