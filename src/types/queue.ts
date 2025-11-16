export interface QueuePatient {
  id: string;
  patient_name: string;
  patient_id: string;
  doctor_id: string;
  queue_position: number;
  status: "waiting" | "in-progress" | "completed";
  check_in_time: string;
  estimated_wait_time: number;
  created_at?: string;
  updated_at?: string;
}

export interface QueueInsert {
  patient_name: string;
  patient_id: string;
  doctor_id: string;
  queue_position: number;
  status: "waiting" | "in-progress" | "completed";
  check_in_time?: string;
  estimated_wait_time: number;
}

export interface QueueUpdate {
  patient_name?: string;
  patient_id?: string;
  doctor_id?: string;
  queue_position?: number;
  status?: "waiting" | "in-progress" | "completed";
  check_in_time?: string;
  estimated_wait_time?: number;
}
