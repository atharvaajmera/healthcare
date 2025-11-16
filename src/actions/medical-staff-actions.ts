"use server";

import { createClient } from "@/utils/supabase/server";

// Types
export interface Doctor {
  id: string;
  name: string;
  email: string;
  specialization: string;
  department: string;
  license_number: string;
  consultation_fee: number;
  available: boolean;
  working_hours?: Record<string, { start: string; end: string }>;
}

export interface Pharmacist {
  id: string;
  name: string;
  email: string;
  license_number: string;
  department: string;
  shift: string;
  specialization?: string;
  available: boolean;
}

// ====================================
// DOCTOR ACTIONS
// ====================================

/**
 * Get all active doctors
 */
export async function getActiveDoctors(): Promise<Doctor[]> {
  const supabase = await createClient();

  const { data, error } = await supabase.from("active_doctors").select("*");

  if (error) {
    console.error("Error fetching active doctors:", error);
    return [];
  }

  return data || [];
}

/**
 * Get doctor by ID
 */
export async function getDoctorById(doctorId: string): Promise<Doctor | null> {
  const supabase = await createClient();

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", doctorId)
    .eq("role", "doctor")
    .single();

  if (profileError || !profile) {
    console.error("Error fetching doctor profile:", profileError);
    return null;
  }

  const { data: details, error: detailsError } = await supabase
    .from("doctor_details")
    .select("*")
    .eq("user_id", doctorId)
    .single();

  if (detailsError || !details) {
    console.error("Error fetching doctor details:", detailsError);
    return null;
  }

  return {
    id: profile.id,
    name: profile.name,
    email: profile.email,
    specialization: details.specialization,
    department: details.department,
    license_number: details.license_number,
    consultation_fee: details.consultation_fee,
    available: details.available,
    working_hours: details.working_hours,
  };
}

/**
 * Update doctor availability
 */
export async function updateDoctorAvailability(
  doctorId: string,
  available: boolean
): Promise<{ success: boolean; message: string }> {
  const supabase = await createClient();

  const { error } = await supabase
    .from("doctor_details")
    .update({ available })
    .eq("user_id", doctorId);

  if (error) {
    console.error("Error updating doctor availability:", error);
    return { success: false, message: "Failed to update availability" };
  }

  return { success: true, message: "Availability updated successfully" };
}

/**
 * Get doctors by department
 */
export async function getDoctorsByDepartment(
  department: string
): Promise<Doctor[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("active_doctors")
    .select("*")
    .eq("department", department);

  if (error) {
    console.error("Error fetching doctors by department:", error);
    return [];
  }

  return data || [];
}

// ====================================
// PHARMACIST ACTIONS
// ====================================

/**
 * Get all active pharmacists
 */
export async function getActivePharmacists(): Promise<Pharmacist[]> {
  const supabase = await createClient();

  const { data, error } = await supabase.from("active_pharmacists").select("*");

  if (error) {
    console.error("Error fetching active pharmacists:", error);
    return [];
  }

  return data || [];
}

/**
 * Get pharmacist by ID
 */
export async function getPharmacistById(
  pharmacistId: string
): Promise<Pharmacist | null> {
  const supabase = await createClient();

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", pharmacistId)
    .eq("role", "pharmacist")
    .single();

  if (profileError || !profile) {
    console.error("Error fetching pharmacist profile:", profileError);
    return null;
  }

  const { data: details, error: detailsError } = await supabase
    .from("pharmacist_details")
    .select("*")
    .eq("user_id", pharmacistId)
    .single();

  if (detailsError || !details) {
    console.error("Error fetching pharmacist details:", detailsError);
    return null;
  }

  return {
    id: profile.id,
    name: profile.name,
    email: profile.email,
    license_number: details.license_number,
    department: details.department,
    shift: details.shift,
    specialization: details.specialization,
    available: details.available,
  };
}

/**
 * Update pharmacist availability
 */
export async function updatePharmacistAvailability(
  pharmacistId: string,
  available: boolean
): Promise<{ success: boolean; message: string }> {
  const supabase = await createClient();

  const { error } = await supabase
    .from("pharmacist_details")
    .update({ available })
    .eq("user_id", pharmacistId);

  if (error) {
    console.error("Error updating pharmacist availability:", error);
    return { success: false, message: "Failed to update availability" };
  }

  return { success: true, message: "Availability updated successfully" };
}

/**
 * Get pharmacists by shift
 */
export async function getPharmacistsByShift(
  shift: "day" | "night" | "rotating"
): Promise<Pharmacist[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("active_pharmacists")
    .select("*")
    .eq("shift", shift);

  if (error) {
    console.error("Error fetching pharmacists by shift:", error);
    return [];
  }

  return data || [];
}

// ====================================
// PRESCRIPTION ACTIONS
// ====================================

export interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
}

export interface Prescription {
  id?: string;
  patient_id: string;
  doctor_id: string;
  pharmacist_id?: string;
  medications: Medication[];
  notes?: string;
  status: "pending" | "filled" | "cancelled";
  filled_at?: string;
}

/**
 * Create a new prescription (Doctor action)
 */
export async function createPrescription(
  prescription: Omit<Prescription, "id" | "status">
): Promise<{ success: boolean; message: string; id?: string }> {
  const supabase = await createClient();

  // Verify the current user is a doctor
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, message: "Not authenticated" };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "doctor") {
    return { success: false, message: "Only doctors can create prescriptions" };
  }

  const { data, error } = await supabase
    .from("prescriptions")
    .insert({
      ...prescription,
      status: "pending",
    })
    .select()
    .single();

  if (error) {
    console.error("Error creating prescription:", error);
    return { success: false, message: "Failed to create prescription" };
  }

  return {
    success: true,
    message: "Prescription created successfully",
    id: data.id,
  };
}

/**
 * Fill a prescription (Pharmacist action)
 */
export async function fillPrescription(
  prescriptionId: string
): Promise<{ success: boolean; message: string }> {
  const supabase = await createClient();

  // Verify the current user is a pharmacist
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, message: "Not authenticated" };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "pharmacist") {
    return {
      success: false,
      message: "Only pharmacists can fill prescriptions",
    };
  }

  const { error } = await supabase
    .from("prescriptions")
    .update({
      status: "filled",
      pharmacist_id: user.id,
      filled_at: new Date().toISOString(),
    })
    .eq("id", prescriptionId);

  if (error) {
    console.error("Error filling prescription:", error);
    return { success: false, message: "Failed to fill prescription" };
  }

  return { success: true, message: "Prescription filled successfully" };
}

/**
 * Get prescriptions for a doctor
 */
export async function getDoctorPrescriptions(
  doctorId: string
): Promise<Prescription[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("prescriptions")
    .select("*")
    .eq("doctor_id", doctorId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching doctor prescriptions:", error);
    return [];
  }

  return data || [];
}

/**
 * Get prescriptions for a patient
 */
export async function getPatientPrescriptions(
  patientId: string
): Promise<Prescription[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("prescriptions")
    .select("*")
    .eq("patient_id", patientId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching patient prescriptions:", error);
    return [];
  }

  return data || [];
}

/**
 * Get pending prescriptions (for pharmacist)
 */
export async function getPendingPrescriptions(): Promise<Prescription[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("prescriptions")
    .select("*")
    .eq("status", "pending")
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Error fetching pending prescriptions:", error);
    return [];
  }

  return data || [];
}
