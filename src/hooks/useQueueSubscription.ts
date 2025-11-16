import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { RealtimeChannel } from "@supabase/supabase-js";

/**
 * Custom hook for subscribing to real-time queue updates
 * @param doctorId - The doctor ID to filter queue updates
 * @param onUpdate - Callback function when queue changes
 */
export function useQueueSubscription(
  doctorId: string | null,
  onUpdate: () => void | Promise<void>
) {
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!doctorId) return;

    const supabase = createClient();
    let channel: RealtimeChannel;

    const setupSubscription = async () => {
      channel = supabase
        .channel(`queue-${doctorId}`)
        .on(
          "postgres_changes",
          {
            event: "*", // Listen to all events (INSERT, UPDATE, DELETE)
            schema: "public",
            table: "queue",
            filter: `doctor_id=eq.${doctorId}`,
          },
          async (payload) => {
            console.log("Queue update received:", payload);
            await onUpdate();
          }
        )
        .subscribe((status) => {
          if (status === "SUBSCRIBED") {
            console.log("✅ Subscribed to queue updates for doctor:", doctorId);
            setIsConnected(true);
          } else if (status === "CHANNEL_ERROR") {
            console.error("❌ Error subscribing to queue updates");
            setIsConnected(false);
          }
        });
    };

    setupSubscription();

    // Cleanup function
    return () => {
      if (channel) {
        console.log("🔌 Unsubscribing from queue updates");
        supabase.removeChannel(channel);
        setIsConnected(false);
      }
    };
  }, [doctorId, onUpdate]);

  return { isConnected };
}
