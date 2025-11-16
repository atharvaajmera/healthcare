"use client";

import { useEffect, useState } from "react";
import "./leaflet-custom.css";
import dynamic from "next/dynamic";
import type { LatLngTuple } from "leaflet";
import Navbar from "@/components/admin/navbar";
import { getActiveDrivers, type ActiveDriver } from "@/actions/driver-actions";
import { createClient } from "@/lib/supabase/client";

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
  const [drivers, setDrivers] = useState<ActiveDriver[]>([]);
  const [loading, setLoading] = useState(true);

  // Load active drivers
  const loadDrivers = async () => {
    try {
      const activeDrivers = await getActiveDrivers();
      console.log("Loaded active drivers:", activeDrivers);
      setDrivers(activeDrivers);
    } catch (error) {
      console.error("Error loading drivers:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log("--- Setting up Supabase real-time subscription ---");

    (async () => {
      const L = await import("leaflet");
      // @ts-expect-error ignore
      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconUrl: "/images/marker-icon.png",
        iconRetinaUrl: "/images/marker-icon-2x.png",
        shadowUrl: "/images/marker-shadow.png",
      });
      setIsClient(true);
    })();

    // Load drivers initially
    loadDrivers();

    // Refresh driver list every 30 seconds as backup
    const refreshInterval = setInterval(loadDrivers, 30000);

    // Set up Supabase real-time subscription for driver_details table
    const supabase = createClient();

    const channel = supabase
      .channel('driver-location-updates')
      .on(
        'postgres_changes',
        {
          event: '*', // Listen to all events (INSERT, UPDATE, DELETE)
          schema: 'public',
          table: 'driver_details'
        },
        (payload) => {
          console.log('Driver location change detected:', payload);

          // Reload all drivers when any change occurs
          // This ensures we have the latest data for all drivers
          loadDrivers();
        }
      )
      .subscribe((status) => {
        console.log('Supabase real-time subscription status:', status);
      });

    return () => {
      clearInterval(refreshInterval);
      channel.unsubscribe();
      console.log('Cleaned up Supabase subscription');
    };
  }, []);

  return (
    <div className="">
      <Navbar />
      <main className="flex flex-col gap-[32px] row-start-2">
        <header className="flex flex-col items-start ">
          <h1 className="text-2xl font-bold text-left mt-10">Live Ambulance Tracking</h1>
          {loading ? (
            <p className="text-sm text-gray-600 mt-2">Loading active drivers...</p>
          ) : (
            <p className="text-sm text-gray-600 mt-2">
              <strong>{drivers.length}</strong> active driver{drivers.length !== 1 ? 's' : ''} on duty
            </p>
          )}
        </header>
        <div className="flex w-[800px] h-[500px] justify-center mt-20">
          {loading ? (
            <div className="flex items-center justify-center w-full h-full">
              <p className="text-gray-600">Loading drivers...</p>
            </div>
          ) : drivers.length === 0 ? (
            <div className="flex items-center justify-center w-full h-full">
              <p className="text-gray-600">No active drivers found</p>
            </div>
          ) : (
            <MapContainer
              center={drivers.length > 0 ? [drivers[0].latitude, drivers[0].longitude] : initialPosition}
              zoom={15}
              scrollWheelZoom={true}
              dragging={true}
              className="w-full h-full flex-grow items-center justify-center"
            >
              <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {isClient && drivers.map((driver) => (
                <Marker
                  key={driver.id}
                  position={[driver.latitude, driver.longitude]}
                >
                  <Popup>
                    <div className="p-2">
                      <h3 className="font-bold text-lg mb-2">{driver.name}</h3>
                      {driver.vehicleNumber && (
                        <p className="text-sm text-gray-600">
                          Vehicle: {driver.vehicleNumber}
                        </p>
                      )}
                      {driver.phone && (
                        <p className="text-sm text-gray-600">
                          Phone: {driver.phone}
                        </p>
                      )}
                      {driver.status && (
                        <p className="text-sm text-gray-600">
                          Status: <span className="capitalize">{driver.status}</span>
                        </p>
                      )}
                      <p className="text-xs text-gray-500 mt-2">
                        Last updated: {new Date(driver.lastUpdated).toLocaleTimeString()}
                      </p>
                    </div>
                  </Popup>
                </Marker>
              ))}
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
