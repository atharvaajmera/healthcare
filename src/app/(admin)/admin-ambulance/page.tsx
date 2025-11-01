"use client";

import { useEffect, useState } from "react";
import "./leaflet-custom.css";
import dynamic from "next/dynamic";
import type { LatLngTuple } from "leaflet";
import Pusher from "pusher-js";
import Navbar from "@/components/admin/navbar";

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

const initialPosition: LatLngTuple = [26.471063621033288, 73.11355426511592];

export default function AmbulanceMap() {
  const [isClient, setIsClient] = useState(false);
  const [position, setPosition] = useState<LatLngTuple>(initialPosition);

  useEffect(() => {
    Pusher.logToConsole = true;
    console.log("--- CLIENT-SIDE DEBUG ---", {
      key: process.env.NEXT_PUBLIC_PUSHER_KEY,
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER,
    });

    (async () => {
      const L = await import("leaflet");
      // @ts-expect-errorignore
      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconUrl: "/images/marker-icon.png",
        iconRetinaUrl: "/images/marker-icon-2x.png",
        shadowUrl: "/images/marker-shadow.png",
      });
      setIsClient(true);
    })();

    const pusherClient = new Pusher(process.env.NEXT_PUBLIC_PUSHER_KEY!, {
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
      authEndpoint: "/api/pusher/authorize", // <-- ADD THIS LINE
    });

    const channelName = "private-ambulance-channel";

    console.log(`CLIENT: Subscribing to channel '${channelName}'`);

    const channel = pusherClient.subscribe("private-ambulance-channel");

    channel.bind(
      "location-update",
      (data: { latitude: number; longitude: number }) => {
        console.log("New location received:", data);
        setPosition([data.latitude, data.longitude]);
      }
    );

    return () => {
      pusherClient.unsubscribe("private-ambulance-channel");
    };
  }, []);

  return (
    <div className="">
      <Navbar />
      <main className="flex flex-col gap-[32px] row-start-2">
        <header className="flex flex-col items-start ">
          <h1 className="text-2xl font-bold text-left mt-10">Live Ambulance Tracking</h1>
        </header>
        <div className="flex w-[800px] h-[500px] justify-center mt-20">
          <MapContainer
            center={initialPosition} // Center the map initially
            zoom={15}
            scrollWheelZoom={true}
            dragging={true}
            className="w-full h-full flex-grow items-center justify-center"
          >
            <TileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {isClient && (
              <Marker position={position}>
                <Popup>The ambulance is here at the moment.</Popup>
              </Marker>
            )}
          </MapContainer>
        </div>
      </main>
      <footer className="row-start-3 flex gap-[24px] flex-wrap items-center justify-center">
        <p className="text-sm text-gray-600"></p>
      </footer>
    </div>
  );
}
