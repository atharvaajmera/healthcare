// In your driver/page.tsx file

"use client";

import { useEffect, useState } from 'react';

export default function DriverPage() {
  const [position, setPosition] = useState<{ lat: number; lng: number } | null>(null);
  const [status, setStatus] = useState<string>("Requesting location...");

  useEffect(() => {
    // This effect runs only once to set up the location watcher
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setStatus("Location found. Sending update...");
        setPosition({ lat: latitude, lng: longitude });
      },
      (error) => {
        // Handle errors (e.g., user denies permission)
        console.error("Geolocation error:", error);
        setStatus("Unable to retrieve location.");
      },
      {
        // Options for higher accuracy
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0,
      }
    );

    // Cleanup function: Stop watching when the component is unmounted
    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, []); // Empty array ensures this runs only once

  useEffect(() => {
    // This effect runs every time the 'position' state changes
    if (position) {
      // Send the new position to your server API
      fetch('/api/pusher/update-location', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          latitude: position.lat,
          longitude: position.lng,
        }),
      })
      .then(res => {
        if (res.ok) setStatus("Location updated successfully!");
      })
      .catch(err => {
        console.error("Failed to send location:", err);
        setStatus("Failed to update server.");
      });
    }
  }, [position]); // Dependency on 'position'

  return (
    <div>
      <h1 className='flex justify-center text-2xl text-red-600'>This page is for tracking the driver&apos;s live location.</h1>
      <h2 className='mt-10'>Keep this browser window open in the background to allow seamless flow of the location.</h2>
      <p>Status: {status}</p>
      {position && (
        <p>
          Current Location: {position.lat}, {position.lng}
        </p>
      )}
    </div>
  );
}