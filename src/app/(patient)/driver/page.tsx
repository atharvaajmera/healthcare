// In your driver/page.tsx file

"use client";

import { useEffect, useState } from 'react';
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function DriverPage() {
  const [position, setPosition] = useState<{ lat: number; lng: number } | null>(null);
  const [status, setStatus] = useState<string>("Initializing...");
  const [userId, setUserId] = useState<string | null>(null);
  const [driverName, setDriverName] = useState<string>("Driver");
  const [presenceStatus, setPresenceStatus] = useState<string>("Offline");

  // Get current user and set up presence
  useEffect(() => {
    const initializeDriver = async () => {
      try {
        // Get current authenticated user
        const { data: { session }, error: authError } = await supabase.auth.getSession();

        if (authError || !session) {
          setStatus("Please log in as a driver");
          return;
        }

        const currentUserId = session.user.id;
        setUserId(currentUserId);

        // Get driver profile
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('name, role')
          .eq('id', currentUserId)
          .single();

        if (profileError || !profile) {
          setStatus("Error loading driver profile");
          return;
        }

        if (profile.role !== 'driver') {
          setStatus("Access denied: This page is only for drivers");
          return;
        }

        setDriverName(profile.name || 'Driver');
        setStatus("Setting up location tracking...");

        // Set up Supabase Presence
        const presenceChannel = supabase.channel('drivers-online', {
          config: {
            presence: {
              key: currentUserId,
            },
          },
        });

        // Track presence
        presenceChannel
          .on('presence', { event: 'sync' }, () => {
            const state = presenceChannel.presenceState();
            console.log('Presence state:', state);
          })
          .on('presence', { event: 'join' }, ({ key, newPresences }) => {
            console.log('Driver joined:', key, newPresences);
          })
          .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
            console.log('Driver left:', key, leftPresences);
          })
          .subscribe(async (status) => {
            console.log('Presence subscription status:', status);

            if (status === 'SUBSCRIBED') {
              // Track this driver as online
              const presenceTrack = await presenceChannel.track({
                user_id: currentUserId,
                driver_name: profile.name || 'Driver',
                online_at: new Date().toISOString(),
              });

              if (presenceTrack === 'ok') {
                setPresenceStatus("Online");
                console.log("Driver marked as online");
              }
            }
          });

        // Cleanup presence on unmount
        return () => {
          presenceChannel.untrack();
          supabase.removeChannel(presenceChannel);
          setPresenceStatus("Offline");
        };
      } catch (error) {
        console.error("Error initializing driver:", error);
        setStatus("Error initializing driver tracking");
      }
    };

    initializeDriver();
  }, []);

  // Set up location tracking
  useEffect(() => {
    if (!userId) return;

    setStatus("Requesting location...");

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setStatus("Location found. Sending update...");
        setPosition({ lat: latitude, lng: longitude });
      },
      (error) => {
        console.error("Geolocation error:", error);
        setStatus("Unable to retrieve location. Please enable location services.");
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0,
      }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [userId]);

  // Update location in Supabase when position changes
  useEffect(() => {
    if (!position || !userId) return;

    const updateLocation = async () => {
      try {
        // Update driver_details table with new location
        const { error } = await supabase
          .from('driver_details')
          .update({
            latitude: position.lat,
            longitude: position.lng,
            updated_at: new Date().toISOString(),
          })
          .eq('user_id', userId);

        if (error) {
          console.error("Error updating location:", error);
          setStatus("Failed to update location");
        } else {
          setStatus("Location updated successfully!");
        }
      } catch (err) {
        console.error("Failed to send location:", err);
        setStatus("Failed to update server.");
      }
    };

    updateLocation();
  }, [position, userId]);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h1 className='text-3xl font-bold text-center text-blue-600 mb-4'>
            Driver Location Tracker
          </h1>

          <div className="mb-6 p-4 bg-blue-50 rounded-lg">
            <h2 className='text-xl font-semibold mb-2'>Welcome, {driverName}!</h2>
            <p className="text-gray-700">
              Keep this browser window open to allow seamless tracking of your location.
            </p>
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="font-semibold">Presence Status:</span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${presenceStatus === 'Online'
                  ? 'bg-green-100 text-green-800'
                  : 'bg-gray-100 text-gray-800'
                  }`}>
                  {presenceStatus === 'Online' ? '● Online' : '○ Offline'}
                </span>
              </div>
            </div>

            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="font-semibold mb-2">Status:</p>
              <p className="text-gray-700">{status}</p>
            </div>

            {position && (
              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <p className="font-semibold mb-2">Current Location:</p>
                <div className="space-y-1 text-sm">
                  <p><span className="font-medium">Latitude:</span> {position.lat.toFixed(6)}</p>
                  <p><span className="font-medium">Longitude:</span> {position.lng.toFixed(6)}</p>
                </div>
              </div>
            )}

            {presenceStatus === 'Online' && (
              <div className="p-4 bg-green-100 border border-green-300 rounded-lg">
                <p className="text-green-800 font-medium">
                  ✓ You are visible to patients on the ambulance tracking map
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}