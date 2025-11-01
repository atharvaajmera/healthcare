// src/lib/pusher.ts

import Pusher from "pusher";

// Server-side code uses variables WITHOUT the NEXT_PUBLIC_ prefix.
if (
  !process.env.PUSHER_APP_ID ||
  !process.env.PUSHER_KEY ||       // <-- REMOVED NEXT_PUBLIC_
  !process.env.PUSHER_SECRET ||
  !process.env.PUSHER_CLUSTER      // <-- REMOVED NEXT_PUBLIC_
) {
  throw new Error("FATAL_ERROR: Pusher server environment variables are not set.");
}

const pusher = new Pusher({
  appId: process.env.PUSHER_APP_ID,
  key: process.env.PUSHER_KEY,         // <-- CORRECTED
  secret: process.env.PUSHER_SECRET,
  cluster: process.env.PUSHER_CLUSTER,   // <-- CORRECTED
  useTLS: true,
});

export default pusher;