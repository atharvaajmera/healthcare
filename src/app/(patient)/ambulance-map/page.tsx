"use client";

import { useEffect, useState, useRef } from "react";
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

// Type definitions for driver data
interface DriverLocation {
  userId: string;
  driverName: string;
  latitude: number;
  longitude: number;
  isOnline: boolean;
}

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
  const [onlineDrivers, setOnlineDrivers] = useState<DriverLocation[]>([]);
  const [driverLocations, setDriverLocations] = useState<Map<string, { latitude: number; longitude: number; name: string }>>(new Map());

  // Use ref to access latest driverLocations without causing re-renders
  const driverLocationsRef = useRef(driverLocations);

  // Keep ref in sync with state
  useEffect(() => {
    driverLocationsRef.current = driverLocations;
  }, [driverLocations]);

  // Helper function to update online drivers list
  const updateOnlineDriversList = (onlineUserIds: Set<string>) => {
    console.log('📍 Updating online drivers list...');
    console.log('   Online user IDs:', Array.from(onlineUserIds));
    console.log('   Available locations in map:', driverLocationsRef.current.size);

    setOnlineDrivers(prevDrivers => {
      const updatedDrivers: DriverLocation[] = [];
      const processedIds = new Set<string>();

      // Update existing drivers or add new ones
      onlineUserIds.forEach(userId => {
        const location = driverLocationsRef.current.get(userId);
        console.log(`   Checking userId ${userId}:`, location ? '✅ Found' : '❌ Not in map');

        if (location) {
          updatedDrivers.push({
            userId,
            driverName: location.name,
            latitude: location.latitude,
            longitude: location.longitude,
            isOnline: true
          });
          processedIds.add(userId);
        }
      });

      // Keep existing drivers that weren't in the recent update (smooth tracking)
      prevDrivers.forEach(driver => {
        if (!processedIds.has(driver.userId)) {
          // Keep the driver but mark as potentially stale
          updatedDrivers.push(driver);
        }
      });

      console.log("✅ Updated online drivers:", updatedDrivers);

      // Update map position to first online driver if available
      if (updatedDrivers.length > 0 && updatedDrivers[0]) {
        setPosition([
          updatedDrivers[0].latitude,
          updatedDrivers[0].longitude
        ]);
        setError(null);
      } else {
        console.log('⚠️ No drivers found in location map');
        setError("No drivers are currently online");
      }

      return updatedDrivers;
    });
  };

  // Fallback: Check which drivers are online based on last_seen heartbeat
  const checkOnlineDriversByHeartbeat = async () => {
    try {
      // Wait for driver locations to be loaded first
      if (driverLocationsRef.current.size === 0) {
        console.log('Waiting for driver locations to load...');
        return;
      }

      const now = new Date();
      const sixtySecondsAgo = new Date(now.getTime() - 60000); // 60 seconds for smooth tracking

      console.log('🔍 Checking for online drivers...');
      console.log('   Current time:', now.toISOString());
      console.log('   Looking for drivers active since:', sixtySecondsAgo.toISOString());

      const { data: recentDrivers, error } = await supabase
        .from('driver_details')
        .select('user_id, name, latitude, longitude, last_seen')
        .not('latitude', 'is', null)
        .not('longitude', 'is', null)
        .not('last_seen', 'is', null)
        .gte('last_seen', sixtySecondsAgo.toISOString());

      if (error) {
        console.error('❌ Error checking driver heartbeats:', error);
        // If last_seen column doesn't exist, show helpful error
        if (error.message?.includes('column') && error.message?.includes('last_seen')) {
          console.error('❌ last_seen column missing! Run: ALTER TABLE driver_details ADD COLUMN last_seen TIMESTAMPTZ;');
          setError('Database schema update required. Please check console.');
        }
        return;
      }

      console.log('📊 Query result:', recentDrivers);
      console.log('   Total drivers found:', recentDrivers?.length || 0);

      if (recentDrivers && recentDrivers.length > 0) {
        recentDrivers.forEach(d => {
          console.log(`   Driver ${d.user_id}:`, {
            lat: d.latitude,
            lng: d.longitude,
            last_seen: d.last_seen,
            age_seconds: ((now.getTime() - new Date(d.last_seen).getTime()) / 1000).toFixed(1)
          });
        });

        const onlineUserIds = new Set(recentDrivers.map(d => d.user_id).filter(id => id && id !== 'null'));
        console.log('✅ Online driver IDs from heartbeat:', Array.from(onlineUserIds));
        updateOnlineDriversList(onlineUserIds);
      } else {
        console.log('⚠️ No drivers with recent heartbeat found');
        setError("No drivers are currently online");
        setOnlineDrivers([]);
      }
    } catch (err) {
      console.error('Exception checking heartbeats:', err);
    }
  };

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

    // Fetch all driver details and their locations
    const fetchDriverLocations = async () => {
      console.log("=== FETCHING DRIVER LOCATIONS ===");

      try {
        // Get all drivers with their user_id from driver_details
        // Include last_seen for fallback when Presence doesn't work
        const { data: drivers, error: driverError } = await supabase
          .from('driver_details')
          .select('user_id, name, latitude, longitude, last_seen')
          .not('latitude', 'is', null)
          .not('longitude', 'is', null);

        console.log("Driver query result:", { drivers, driverError });

        if (driverError) {
          console.error("Error fetching drivers - Full error:", JSON.stringify(driverError, null, 2));
          setError(`Unable to load driver data: ${driverError.message || 'Unknown error'}`);
          return;
        }

        if (!drivers || drivers.length === 0) {
          console.log("No drivers found with location data");
          setError("No drivers available at the moment");
          return;
        }

        console.log("Found drivers:", drivers);

        // Get profile names for all driver user_ids
        // Filter out null, undefined, or invalid user_ids
        const validUserIds = drivers
          .map(d => d.user_id)
          .filter(id => id && id !== 'null' && id !== 'undefined' && typeof id === 'string' && id.length > 0);

        console.log("Valid user IDs:", validUserIds);

        let profiles = null;
        let profileError = null;

        // Only query profiles if we have valid user IDs
        if (validUserIds.length > 0) {
          const result = await supabase
            .from('profiles')
            .select('id, name, role')
            .in('id', validUserIds);

          profiles = result.data;
          profileError = result.error;
        } console.log("Profile query result:", { profiles, profileError });

        if (profileError) {
          console.error("Error fetching profiles - Full error:", JSON.stringify(profileError, null, 2));
          // Continue anyway - we can still show locations without names
          console.log("Continuing without driver names...");
        }

        console.log("Found driver profiles:", profiles);

        // Create a map of user_id to location and name
        const locationMap = new Map();
        drivers.forEach(driver => {
          // Skip drivers with invalid user_ids
          if (!driver.user_id || driver.user_id === 'null' || driver.user_id === 'undefined') {
            console.warn("Skipping driver with invalid user_id:", driver);
            return;
          }

          const profile = profiles?.find(p => p.id === driver.user_id);
          if (driver.latitude !== 0 && driver.longitude !== 0) {
            locationMap.set(driver.user_id, {
              latitude: driver.latitude,
              longitude: driver.longitude,
              name: driver.name || profile?.name || `Driver ${driver.user_id.substring(0, 8)}`
            });
          }
        });

        setDriverLocations(locationMap);
        console.log("Driver locations map:", locationMap);

        // Clear any previous error if we got here successfully
        if (locationMap.size > 0) {
          setError(null);
        }

      } catch (err) {
        console.error("Exception fetching driver locations:", err);
        setError("Error loading driver information");
      }
    };

    fetchDriverLocations();

    // Immediately check for online drivers using heartbeat (don't wait for presence)
    checkOnlineDriversByHeartbeat();

    // Set up Supabase Presence to track online drivers
    console.log("=== SETTING UP PRESENCE TRACKING ===");
    console.log("ℹ️ Using dual-mode tracking: Realtime Presence + Heartbeat fallback");
    const presenceChannel = supabase.channel('drivers-online', {
      config: {
        presence: {
          key: 'driver-presence',
        },
      },
    });

    // Subscribe to presence state changes
    presenceChannel
      .on('presence', { event: 'sync' }, () => {
        const presenceState = presenceChannel.presenceState();
        console.log("Presence sync:", presenceState);

        // Extract online driver user IDs
        const onlineUserIds = new Set<string>();
        Object.values(presenceState).forEach((presences) => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          presences.forEach((presence: any) => {
            if (presence.user_id) {
              onlineUserIds.add(presence.user_id);
            }
          });
        });

        console.log("Online driver IDs from presence:", Array.from(onlineUserIds));

        // FALLBACK: If presence is empty, check last_seen timestamps
        if (onlineUserIds.size === 0) {
          console.log("No drivers in presence, checking last_seen timestamps...");
          checkOnlineDriversByHeartbeat();
        } else {
          // Update online drivers with their locations
          updateOnlineDriversList(onlineUserIds);
        }
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }) => {
        console.log("Driver joined:", key, newPresences);
      })
      .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
        console.log("Driver left:", key, leftPresences);
      })
      .subscribe(async (status) => {
        console.log("Presence subscription status:", status);
      });

    // Set up realtime subscription for location updates
    console.log("=== SETTING UP LOCATION UPDATES ===");
    const locationChannel = supabase
      .channel('driver-location-updates')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'driver_details'
        },
        (payload) => {
          console.log("Location update received:", payload);

          const newData = payload.new as {
            user_id: string;
            latitude: number;
            longitude: number;
          };

          // Update location in the map if coordinates are valid
          if (newData.latitude && newData.longitude &&
            newData.latitude !== 0 && newData.longitude !== 0) {

            setDriverLocations(prev => {
              const updated = new Map(prev);
              const existing = updated.get(newData.user_id);
              if (existing) {
                updated.set(newData.user_id, {
                  ...existing,
                  latitude: newData.latitude,
                  longitude: newData.longitude
                });
              }
              return updated;
            });

            // Update online drivers list if this driver is online
            setOnlineDrivers(prev => {
              const updatedDrivers = prev.map(driver => {
                if (driver.userId === newData.user_id) {
                  return {
                    ...driver,
                    latitude: newData.latitude,
                    longitude: newData.longitude
                  };
                }
                return driver;
              });

              // Update map to first online driver's new position
              if (updatedDrivers.length > 0) {
                setPosition([updatedDrivers[0].latitude, updatedDrivers[0].longitude]);
              }

              return updatedDrivers;
            });
          }
        }
      )
      .subscribe((status) => {
        console.log("Location subscription status:", status);
      });

    // ============================================================================
    // DUMMY DRIVER SIMULATOR - Set USE_DUMMY_DRIVERS to true to enable
    // ============================================================================
    // SAFE TO UNCOMMENT: This will NOT interfere with real driver tracking
    // Set the flag below to true when you want to test with dummy drivers
    const USE_DUMMY_DRIVERS = true; // Change to true to enable dummy mode

    let heartbeatInterval: NodeJS.Timeout | null = null;
    let dummyMovementInterval: NodeJS.Timeout | null = null;

    if (USE_DUMMY_DRIVERS) {
      // DUMMY MODE: Simulate drivers without affecting real tracking
      console.log("🚨 DUMMY DRIVER MODE ENABLED - Using simulated drivers");

      const simulateDummyDrivers = () => {
        const dummyDrivers = [
          {
            userId: "dummy-driver-1",
            driverName: "Driver 1",
            latitude: 26.48121276041184,
            longitude: 73.11961401904524,
            isOnline: true,
          },
          {
            userId: "dummy-driver-2",
            driverName: "Driver 2",
            latitude: 26.48121276041184,
            longitude: 73.12361401904524,
            isOnline: true,
          },
          {
            userId: "dummy-driver-3",
            driverName: "Driver 3",
            latitude: 26.47721276041184,
            longitude: 73.11561401904524,
            isOnline: true,
          },
        ];

        setOnlineDrivers(dummyDrivers);
        setPosition([dummyDrivers[0].latitude, dummyDrivers[0].longitude]);
        setError(null);

        // Simulate movement every 3 seconds
        dummyMovementInterval = setInterval(() => {
          setOnlineDrivers((prev) => {
            return prev.map((driver) => ({
              ...driver,
              latitude: driver.latitude + (Math.random() - 0.5) * 0.001,
              longitude: driver.longitude + (Math.random() - 0.5) * 0.001,
            }));
          });
        }, 3000);
      };

      // Start dummy simulation after a short delay
      setTimeout(simulateDummyDrivers, 2000);

    } else {
      // REAL MODE: Use actual driver tracking with heartbeat fallback
      heartbeatInterval = setInterval(() => {
        checkOnlineDriversByHeartbeat();
      }, 5000);
    }

    return () => {
      console.log("Cleaning up subscriptions");
      if (heartbeatInterval) clearInterval(heartbeatInterval);
      if (dummyMovementInterval) clearInterval(dummyMovementInterval);
      supabase.removeChannel(presenceChannel);
      supabase.removeChannel(locationChannel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
              <p className="text-sm mt-2">
                Make sure drivers have opened their driver page and allowed location access.
              </p>
            </div>
          )}
          {!error && onlineDrivers.length > 0 && (
            <div className="mt-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded">
              <p className="font-semibold">Available Drivers at the moment: {onlineDrivers.length}</p>
              <ul className="list-disc list-inside">
                {onlineDrivers.map(driver => (
                  <li key={driver.userId}>{driver.driverName}</li>
                ))}
              </ul>
            </div>
          )}
          {!error && onlineDrivers.length === 0 && (
            <div className="mt-4 p-4 bg-blue-100 border border-blue-400 text-blue-700 rounded">
              <p className="font-semibold">Waiting for drivers to come online...</p>
              <p className="text-sm mt-1">Drivers will appear here when they open their driver page.</p>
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
              {/* Show markers only for online drivers */}
              {onlineDrivers.map(driver => (
                <Marker
                  key={driver.userId}
                  position={[driver.latitude, driver.longitude]}
                >
                  <Popup>
                    <div>
                      <strong>{driver.driverName}</strong>
                      <br />
                      <span className="text-green-600">● Online</span>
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