"use client";

export interface QueuePatient {
  id: string;
  patientName: string;
  patientId: string;
  doctorId: string;
  queuePosition: number;
  status: "waiting" | "in-progress" | "completed";
  checkInTime: string;
  estimatedWaitTime: number;
}

const QUEUE_STORAGE_KEY = "healthcare_queue_data";
const QUEUE_INITIALIZED_KEY = "healthcare_queue_initialized";

// Get initial dummy data
export function getInitialQueueData(doctorIds: string[]): QueuePatient[] {
  const firstDoctorId = doctorIds[0] || "default-doctor-1";
  const secondDoctorId = doctorIds[1] || doctorIds[0] || "default-doctor-2";

  return [
    {
      id: "q1",
      patientName: "John Smith",
      patientId: "p001",
      doctorId: firstDoctorId,
      queuePosition: 1,
      status: "in-progress",
      checkInTime: new Date().toISOString(),
      estimatedWaitTime: 5,
    },
    {
      id: "q2",
      patientName: "Emily Johnson",
      patientId: "p002",
      doctorId: firstDoctorId,
      queuePosition: 2,
      status: "waiting",
      checkInTime: new Date(Date.now() - 10 * 60000).toISOString(),
      estimatedWaitTime: 15,
    },
    {
      id: "q3",
      patientName: "Michael Brown",
      patientId: "p003",
      doctorId: firstDoctorId,
      queuePosition: 3,
      status: "waiting",
      checkInTime: new Date(Date.now() - 5 * 60000).toISOString(),
      estimatedWaitTime: 25,
    },
    {
      id: "q4",
      patientName: "Sarah Davis",
      patientId: "p004",
      doctorId: secondDoctorId,
      queuePosition: 1,
      status: "in-progress",
      checkInTime: new Date(Date.now() - 15 * 60000).toISOString(),
      estimatedWaitTime: 5,
    },
    {
      id: "q5",
      patientName: "Robert Wilson",
      patientId: "p005",
      doctorId: secondDoctorId,
      queuePosition: 2,
      status: "waiting",
      checkInTime: new Date(Date.now() - 8 * 60000).toISOString(),
      estimatedWaitTime: 20,
    },
  ];
}

// Initialize queue with doctor IDs if not already initialized
export function initializeQueueStorage(doctorIds: string[]): void {
  if (typeof window === "undefined") return;

  const isInitialized = localStorage.getItem(QUEUE_INITIALIZED_KEY);
  if (!isInitialized && doctorIds.length > 0) {
    const initialData = getInitialQueueData(doctorIds);
    localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(initialData));
    localStorage.setItem(QUEUE_INITIALIZED_KEY, "true");
    console.log("Queue initialized with doctor IDs:", doctorIds);
  }
}

// Get all queue data from localStorage
export function getQueueData(): QueuePatient[] {
  if (typeof window === "undefined") return [];

  const stored = localStorage.getItem(QUEUE_STORAGE_KEY);
  if (!stored) return [];

  try {
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

// Save queue data to localStorage
export function saveQueueData(queue: QueuePatient[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(queue));

  // Trigger storage event for cross-tab communication
  window.dispatchEvent(
    new StorageEvent("storage", {
      key: QUEUE_STORAGE_KEY,
      newValue: JSON.stringify(queue),
      storageArea: localStorage,
    })
  );
}

// Get queue for specific doctor
export function getQueueForDoctor(doctorId: string): QueuePatient[] {
  const allQueue = getQueueData();
  return allQueue
    .filter(
      (patient) =>
        patient.doctorId === doctorId && patient.status !== "completed"
    )
    .sort((a, b) => a.queuePosition - b.queuePosition);
}

// Mark patient as treated
export function markPatientAsTreated(patientQueueId: string): void {
  const queue = getQueueData();
  const patientIndex = queue.findIndex((p) => p.id === patientQueueId);

  if (patientIndex !== -1) {
    const patient = queue[patientIndex];
    const doctorId = patient.doctorId;

    // Mark as completed
    queue[patientIndex].status = "completed";

    // Reorder remaining queue for this doctor
    const remainingQueue = queue
      .filter((p) => p.doctorId === doctorId && p.status !== "completed")
      .sort((a, b) => a.queuePosition - b.queuePosition);

    remainingQueue.forEach((p, index) => {
      const idx = queue.findIndex((q) => q.id === p.id);
      if (idx !== -1) {
        queue[idx].queuePosition = index + 1;
        queue[idx].estimatedWaitTime = (index + 1) * 10;
        if (index === 0) {
          queue[idx].status = "in-progress";
        } else {
          queue[idx].status = "waiting";
        }
      }
    });

    saveQueueData(queue);
  }
}

// Add patient to queue
export function addPatientToQueue(
  patientName: string,
  patientId: string,
  doctorId: string
): QueuePatient {
  const queue = getQueueData();
  const doctorQueue = queue.filter(
    (p) => p.doctorId === doctorId && p.status !== "completed"
  );

  const newQueuePosition = doctorQueue.length + 1;
  const newPatient: QueuePatient = {
    id: `q${Date.now()}`,
    patientName,
    patientId,
    doctorId,
    queuePosition: newQueuePosition,
    status: newQueuePosition === 1 ? "in-progress" : "waiting",
    checkInTime: new Date().toISOString(),
    estimatedWaitTime: newQueuePosition * 10,
  };

  queue.push(newPatient);
  saveQueueData(queue);
  return newPatient;
}

// Reset queue (for testing)
export function resetQueue(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(QUEUE_STORAGE_KEY);
  localStorage.removeItem(QUEUE_INITIALIZED_KEY);
}
