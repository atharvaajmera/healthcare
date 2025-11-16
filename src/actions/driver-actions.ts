"use server";

import { createClient } from "@/lib/supabase/server";

export interface ActiveDriver {
  id: string;
  name: string;
  email: string;
  phone?: string;
  latitude: number;
  longitude: number;
  lastUpdated: string;
  vehicleNumber?: string;
  status?: string;
}

/**
 * Get all currently active/logged-in drivers with their locations
 * Joins profiles table (for role check) with drivers table (for location data)
 */
export async function getActiveDrivers(): Promise<ActiveDriver[]> {
  const supabase = await createClient();

  try {
    // First, get all users with 'driver' role from profiles
    const { data: driverProfiles, error: profileError } = await supabase
      .from("profiles")
      .select("user_id, role")
      .eq("role", "driver");

    if (profileError) {
      console.error("Error fetching driver profiles:", profileError);
      return [];
    }

    if (!driverProfiles || driverProfiles.length === 0) {
      console.log("No drivers found in profiles");
      return [];
    }

    const driverUserIds = driverProfiles.map((p) => p.user_id);

    // Get driver details with location data from driver_details table
    const { data: drivers, error: driverError } = await supabase
      .from("driver_details")
      .select("*")
      .in("user_id", driverUserIds);

    if (driverError) {
      console.error("Error fetching driver data:", driverError);
      return [];
    }

    if (!drivers || drivers.length === 0) {
      console.log("No driver location data found");
      return [];
    }

    // Filter drivers who have location data and map to ActiveDriver format
    const activeDrivers: ActiveDriver[] = drivers
      .filter((driver) => driver.latitude && driver.longitude)
      .map((driver) => ({
        id: driver.id,
        name: driver.name || "Unknown Driver",
        email: driver.email || "",
        phone: driver.phone,
        latitude: driver.latitude,
        longitude: driver.longitude,
        lastUpdated:
          driver.updated_at || driver.created_at || new Date().toISOString(),
        vehicleNumber: driver.vehicle_number,
        status: driver.status || "active",
      }));

    console.log(
      `Found ${activeDrivers.length} active drivers with location data`
    );
    return activeDrivers;
  } catch (error) {
    console.error("Unexpected error in getActiveDrivers:", error);
    return [];
  }
}

/**
 * Get a specific driver's location by driver ID
 */
export async function getDriverLocation(driverId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("driver_details")
    .select("id, name, latitude, longitude, updated_at, vehicle_number")
    .eq("id", driverId)
    .single();

  if (error) {
    console.error("Error fetching driver location:", error);
    return null;
  }

  return data;
}

/**
 * Get count of currently active drivers
 */
export async function getActiveDriverCount(): Promise<number> {
  const drivers = await getActiveDrivers();
  return drivers.length;
}
