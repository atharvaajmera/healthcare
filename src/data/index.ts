import { createClient } from "@/lib/supabase/client";

const supabase = createClient();

// Types
export interface QueuePatient {
  id: string;
  patientName?: string;
  patient_name?: string;
  patientId?: string;
  patient_id?: string;
  doctorId?: string;
  doctor_id?: string;
  queuePosition?: number;
  queue_position?: number;
  status: "waiting" | "in-progress" | "completed";
  checkInTime?: string;
  check_in_time?: string;
  estimatedWaitTime?: number;
  estimated_wait_time?: number;
}

// Visiting Specialists Doctors Data
export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  roomNo: string;
  timing: string;
  available: boolean;
}

const visitingSpecialists: Doctor[] = [
  {
    id: "doc1",
    name: "Dr. Chandra Shekhar Bhargava",
    specialty: "Physician (Internal Medicine)",
    roomNo: "Room No. 7 (SOPD-1)",
    timing: "03:30 PM to 07:00 PM",
    available: true,
  },
  {
    id: "doc2",
    name: "Dr. Vibha Dubey",
    specialty: "Pediatrician",
    roomNo: "Room No. 10 (SOPD-3)",
    timing: "03:00 PM to 06:00 PM",
    available: true,
  },
  {
    id: "doc3",
    name: "Dr. Priti Airun",
    specialty: "Dentist",
    roomNo: "Room No. 9 (SOPD-3)",
    timing: "05:00 PM to 07:00 PM",
    available: true,
  },
];

// Dummy Queue Data - will be initialized with actual doctor IDs
let queueData: QueuePatient[] = [];
let isQueueInitialized = false;

// Initialize queue with actual doctor IDs
async function initializeQueue() {
  if (isQueueInitialized) return;

  const doctors = await getDoctorsSync();

  // Use visiting specialists if no doctors in database
  const doctorsToUse = doctors.length > 0 ? doctors : visitingSpecialists;

  if (doctorsToUse.length > 0) {
    const firstDoctorId = doctorsToUse[0].id;
    const secondDoctorId =
      doctorsToUse.length > 1 ? doctorsToUse[1].id : firstDoctorId;
    const thirdDoctorId =
      doctorsToUse.length > 2 ? doctorsToUse[2].id : firstDoctorId;

    queueData = [
      {
        id: "q1",
        patient_name: "Rajesh Kumar",
        patient_id: "p001",
        doctor_id: firstDoctorId,
        queue_position: 1,
        status: "in-progress",
        check_in_time: new Date(Date.now() - 12 * 60000).toISOString(),
        estimated_wait_time: 5,
      },
      {
        id: "q2",
        patient_name: "Priya Sharma",
        patient_id: "p002",
        doctor_id: firstDoctorId,
        queue_position: 2,
        status: "waiting",
        check_in_time: new Date(Date.now() - 10 * 60000).toISOString(),
        estimated_wait_time: 15,
      },
      {
        id: "q3",
        patient_name: "Amit Patel",
        patient_id: "p003",
        doctor_id: firstDoctorId,
        queue_position: 3,
        status: "waiting",
        check_in_time: new Date(Date.now() - 5 * 60000).toISOString(),
        estimated_wait_time: 25,
      },
      {
        id: "q4",
        patient_name: "Sneha Reddy",
        patient_id: "p004",
        doctor_id: firstDoctorId,
        queue_position: 4,
        status: "waiting",
        check_in_time: new Date(Date.now() - 2 * 60000).toISOString(),
        estimated_wait_time: 35,
      },
      {
        id: "q5",
        patient_name: "Aarav Singh",
        patient_id: "p005",
        doctor_id: secondDoctorId,
        queue_position: 1,
        status: "in-progress",
        check_in_time: new Date(Date.now() - 15 * 60000).toISOString(),
        estimated_wait_time: 5,
      },
      {
        id: "q6",
        patient_name: "Kavya Verma",
        patient_id: "p006",
        doctor_id: secondDoctorId,
        queue_position: 2,
        status: "waiting",
        check_in_time: new Date(Date.now() - 8 * 60000).toISOString(),
        estimated_wait_time: 15,
      },
      {
        id: "q7",
        patient_name: "Rohan Gupta",
        patient_id: "p007",
        doctor_id: secondDoctorId,
        queue_position: 3,
        status: "waiting",
        check_in_time: new Date(Date.now() - 3 * 60000).toISOString(),
        estimated_wait_time: 25,
      },
      {
        id: "q8",
        patient_name: "Ananya Joshi",
        patient_id: "p008",
        doctor_id: thirdDoctorId,
        queue_position: 1,
        status: "in-progress",
        check_in_time: new Date(Date.now() - 18 * 60000).toISOString(),
        estimated_wait_time: 8,
      },
      {
        id: "q9",
        patient_name: "Vikram Mehta",
        patient_id: "p009",
        doctor_id: thirdDoctorId,
        queue_position: 2,
        status: "waiting",
        check_in_time: new Date(Date.now() - 6 * 60000).toISOString(),
        estimated_wait_time: 18,
      },
    ];
    isQueueInitialized = true;
    console.log("Queue initialized with doctor IDs:", {
      firstDoctorId,
      secondDoctorId,
      thirdDoctorId,
      totalPatients: queueData.length,
    });
  }
}

// Sync version for initialization
async function getDoctorsSync() {
  const { data, error } = await supabase.from("doctors_list").select("*");
  if (error) {
    console.error("Error fetching doctors:", error);
    return [];
  }
  return data || [];
}

export async function getDoctors() {
  const { data, error } = await supabase.from("doctors_list").select("*");

  if (error) {
    console.error("Error fetching doctors:", error);
    console.log("Using visiting specialists data instead");
    return visitingSpecialists;
  }

  // If no doctors in database, use visiting specialists
  if (!data || data.length === 0) {
    console.log("No doctors in database, using visiting specialists");
    return visitingSpecialists;
  }

  console.log("Doctor data:", data);
  return data || [];
}

export async function getPatients() {
  const { data, error } = await supabase.from("patients").select("*");

  if (error) {
    console.error("Error fetching patients:", error);
    return [];
  }

  return data || [];
}

export async function getDrivers() {
  const { data, error } = await supabase.from("drivers").select("*");

  if (error) {
    console.error("Error fetching drivers:", error);
    return [];
  }

  return data || [];
}

export async function getAllData() {
  const [doctors, patients, drivers] = await Promise.all([
    getDoctors(),
    getPatients(),
    getDrivers(),
  ]);

  return {
    doctors,
    patients,
    drivers,
  };
}

// Queue Management Functions
export async function getQueueForDoctor(
  doctorId: string
): Promise<QueuePatient[]> {
  await initializeQueue();
  console.log("Getting queue for doctor:", doctorId);
  console.log("Current queue data:", queueData);
  const filteredQueue = queueData
    .filter(
      (patient) =>
        (patient.doctor_id || patient.doctorId) === doctorId &&
        patient.status !== "completed"
    )
    .sort(
      (a, b) =>
        (a.queue_position || a.queuePosition || 0) -
        (b.queue_position || b.queuePosition || 0)
    );
  console.log("Filtered queue:", filteredQueue);
  return filteredQueue;
}

export async function getAllQueues(): Promise<QueuePatient[]> {
  await initializeQueue();
  return queueData.filter((patient) => patient.status !== "completed");
}

export async function markPatientAsTreated(
  patientQueueId: string
): Promise<void> {
  await initializeQueue();
  const patientIndex = queueData.findIndex((p) => p.id === patientQueueId);

  if (patientIndex !== -1) {
    const patient = queueData[patientIndex];
    const doctorId = patient.doctor_id || patient.doctorId;

    // Mark as completed
    queueData[patientIndex].status = "completed";

    // Reorder remaining queue
    const remainingQueue = queueData
      .filter(
        (p) =>
          (p.doctor_id || p.doctorId) === doctorId && p.status !== "completed"
      )
      .sort(
        (a, b) =>
          (a.queue_position || a.queuePosition || 0) -
          (b.queue_position || b.queuePosition || 0)
      );

    remainingQueue.forEach((p, index) => {
      const idx = queueData.findIndex((q) => q.id === p.id);
      if (idx !== -1) {
        if (queueData[idx].queue_position !== undefined) {
          queueData[idx].queue_position = index + 1;
        } else {
          queueData[idx].queuePosition = index + 1;
        }
        if (queueData[idx].estimated_wait_time !== undefined) {
          queueData[idx].estimated_wait_time = (index + 1) * 10;
        } else {
          queueData[idx].estimatedWaitTime = (index + 1) * 10;
        }
        if (index === 0) {
          queueData[idx].status = "in-progress";
        }
      }
    });
  }
}

export async function addPatientToQueue(
  patientName: string,
  patientId: string,
  doctorId: string
): Promise<QueuePatient> {
  await initializeQueue();
  const doctorQueue = queueData.filter(
    (p) => (p.doctor_id || p.doctorId) === doctorId && p.status !== "completed"
  );

  const newQueuePosition = doctorQueue.length + 1;
  const newPatient: QueuePatient = {
    id: `q${Date.now()}`,
    patient_name: patientName,
    patient_id: patientId,
    doctor_id: doctorId,
    queue_position: newQueuePosition,
    status: newQueuePosition === 1 ? "in-progress" : "waiting",
    check_in_time: new Date().toISOString(),
    estimated_wait_time: newQueuePosition * 10,
  };

  queueData.push(newPatient);
  return newPatient;
}
