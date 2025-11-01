"use client";

import { useEffect, useState } from "react";
import "./leaflet-custom.css";
import dynamic from "next/dynamic";
import type { LatLngTuple } from "leaflet";
import Navbar from "@/components/patients/navbar";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const MapContainer = dynamic(
  () => import("react-leaflet").then((mod) => mod.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import("react-leaflet").then((mod) => mod.TileLayer),
  { ssr: false }
);
const Marker = dynamic(
  () => import("react-leaflet").then((mod) => mod.Marker),
  { ssr: false }
);
const Popup = dynamic(() => import("react-leaflet").then((mod) => mod.Popup), {
  ssr: false,
});
import { useMap } from "react-leaflet";

const initialPosition: LatLngTuple = [26.48121276041184, 73.11961401904524];

function MapUpdater({ position }: { position: LatLngTuple }) {
 const map = useMap();
  
  useEffect(() => {
    const center = map.getCenter();
    const distance = map.distance(center, position);
    
    let zoom = 15; 
    if (distance < 500) zoom = 17;
    else if (distance < 1000) zoom = 16;
    else if (distance < 2000) zoom = 15;
    else if (distance < 5000) zoom = 14;
    else zoom = 13;
    
    map.setView(position, zoom, { animate: true });
  }, [position, map]);
  
  return null;
}

const DynamicMapUpdater = dynamic(
  () => Promise.resolve(MapUpdater),
  { ssr: false }
);

export default function AmbulanceMap() {
  const [isClient, setIsClient] = useState(false);
  const [position, setPosition] = useState<LatLngTuple>(initialPosition);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const L = await import("leaflet");
      // @ts-expect-error - Leaflet type issue
      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconUrl: "/images/marker-icon.png",
        iconRetinaUrl: "/images/marker-icon-2x.png",
        shadowUrl: "/images/marker-shadow.png",
      });
      setIsClient(true);
    })();

    const fetchInitialPosition = async () => {
      console.log("=== SUPABASE DEBUG INFO ===");
      console.log("URL:", process.env.NEXT_PUBLIC_SUPABASE_URL);
      console.log("Key exists:", !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

      const user_id="1e2f71db-b6fb-4a52-9074-131b4e01a569";

      try {
        console.log("Fetching ALL drivers to verify data...");
        const { data: allDrivers, error: debugError } = await supabase
          .from('driver_details')
          .select('*');

        console.log("All drivers found:", allDrivers?.length);
        console.log("All drivers data:", allDrivers);
        console.log("Debug error:", debugError);
        console.log(`Fetching driver with ID: ${user_id}...`);
        const { data, error: fetchError } = await supabase
          .from('driver_details')
          .select('*')
          .eq('user_id', user_id)  
          .maybeSingle();  

        console.log("Driver data:", data);

        if (fetchError) {
          console.error("Database error:", fetchError);
          setError(`Database error: ${fetchError.message}`);
          return;
        }

        if (!data) {
          setError(`Driver ${user_id} not found`);
          return;
        }

        if (data.latitude && data.longitude && 
            data.latitude !== 0 && data.longitude !== 0) {
          setPosition([data.latitude, data.longitude]);
          setError(null);
        } else {
          setError("Waiting for valid driver location...");
        }

      } catch (err) {
        console.error("Exception:", err);
        setError(`Error: ${err instanceof Error ? err.message : String(err)}`);
      }
    };

    fetchInitialPosition();

    // Set up realtime Supabase subscription
    console.log("Setting up realtime Supabase subscription...");
    const channel = supabase
      .channel('driver-location-updates')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'driver_details'
        },
        (payload) => {
          const timestamp = new Date().toLocaleTimeString();
          console.log("=== LOCATION UPDATE RECEIVED ===");
          console.log("Timestamp:", timestamp);
          console.log("Full payload:", payload);
          console.log("Event type:", payload.eventType);
          console.log("Record ID:", payload.new?.id || 'N/A');
          console.log("Location update received:", payload);
          const newData = payload.new as { latitude: number; longitude: number };
          if (newData.latitude && newData.longitude && 
              newData.latitude !== 0 && newData.longitude !== 0) {
            console.log("Updating map position:", newData);
            setPosition([newData.latitude, newData.longitude]);
            setError(null);
          } else {
            console.warn("Received invalid coordinates:", newData);
          }
        }
      )
      .subscribe((status) => {
        console.log("Subscription status:", status);
      });

    return () => {
      console.log("Unsubscribing from channel");
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div className="">
      <Navbar />
      <main className="flex flex-col gap-[32px] row-start-2">
        <header className="flex flex-col items-center">
          <h1 className="text-2xl font-bold mt-20 ">Live Ambulance Tracking</h1>
          {error && (
            <div className="mt-4 p-4 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded">
              <p className="font-semibold">Status:</p>
              <p>{error}</p>
            </div>
          )}
        </header>
        <div style={{
          background: "white",
          borderRadius: "12px",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
          padding: "1rem",
          margin: "1rem auto",
          width: "80%",
          height: "500px"
        }}>
          {isClient && (
            <MapContainer
              center={position}
              zoom={20}
              scrollWheelZoom={true}
              dragging={true}
              className="w-full h-full"
            >
              <TileLayer
                attribution="&copy; HealthConnect"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <DynamicMapUpdater position={position} />
              <Marker position={position}>
                <Popup>The ambulance is here at the moment.</Popup>
              </Marker>
            </MapContainer>
          )}
        </div>
      </main>
      <footer className="row-start-3 flex gap-[24px] flex-wrap items-center justify-center">
        <p className="text-sm text-gray-600"></p>
      </footer>
    </div>
  );
}