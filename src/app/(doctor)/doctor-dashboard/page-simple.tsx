"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface QueueItem {
    id: string;
    patient_name: string;
    patient_id: string;
    queue_position: number;
    status: string;
    check_in_time: string;
    estimated_wait_time: number;
    medication_status: string;
}

export default function DoctorDashboard() {
    const [queue, setQueue] = useState<QueueItem[]>([]);
    const [userId, setUserId] = useState<string | null>(null);
    const [doctorName, setDoctorName] = useState<string>("");
    const [loading, setLoading] = useState(true);
    const supabase = createClient();

    useEffect(() => {
        const fetchData = async () => {
            const {
                data: { session },
            } = await supabase.auth.getSession();
            if (!session) return;

            const currentUserId = session.user.id;
            setUserId(currentUserId);

            // Get doctor name
            const { data: profileData } = await supabase
                .from("profiles")
                .select("name")
                .eq("id", currentUserId)
                .single();

            if (profileData) setDoctorName(profileData.name);

            // Fetch queue - all statuses for doctor's patients
            const { data: queueData } = await supabase
                .from("queue")
                .select("*")
                .eq("doctor_id", currentUserId)
                .order("queue_position");

            if (queueData) setQueue(queueData);

            setLoading(false);
        };

        fetchData();

        // Set up real-time subscription for queue
        const channel = supabase
            .channel("doctor-queue-updates")
            .on(
                "postgres_changes",
                {
                    event: "*",
                    schema: "public",
                    table: "queue",
                },
                () => {
                    fetchData();
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [supabase]);

    const handleStartConsultation = async (queueId: string) => {
        const { error } = await supabase
            .from("queue")
            .update({ status: "in-progress" })
            .eq("id", queueId);

        if (!error) {
            // Refresh queue
            const { data: queueData } = await supabase
                .from("queue")
                .select("*")
                .eq("doctor_id", userId)
                .order("queue_position");

            if (queueData) setQueue(queueData);
        }
    };

    const handleCompleteConsultation = async (queueId: string) => {
        const { error } = await supabase
            .from("queue")
            .update({
                status: "completed",
                medication_status: "pending" // Default to pending medication
            })
            .eq("id", queueId);

        if (!error) {
            // Refresh queue
            const { data: queueData } = await supabase
                .from("queue")
                .select("*")
                .eq("doctor_id", userId)
                .order("queue_position");

            if (queueData) setQueue(queueData);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <p>Loading dashboard...</p>
            </div>
        );
    }

    const waitingPatients = queue.filter((q) => q.status === "waiting");
    const currentPatient = queue.find((q) => q.status === "in-progress");
    const completedPatients = queue.filter((q) => q.status === "completed");

    return (
        <div className="space-y-6">
            <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    Welcome, {doctorName}!
                </h2>
                <p className="text-gray-600">
                    View your patient queue and mark consultations as complete.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white shadow rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        Waiting Patients
                    </h3>
                    <p className="text-3xl font-bold text-[#4361ee]">
                        {waitingPatients.length}
                    </p>
                </div>
                <div className="bg-white shadow rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        Current Patient
                    </h3>
                    <p className="text-lg font-medium text-gray-700">
                        {currentPatient?.patient_name || "None"}
                    </p>
                </div>
                <div className="bg-white shadow rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        Completed Today
                    </h3>
                    <p className="text-3xl font-bold text-green-600">
                        {completedPatients.length}
                    </p>
                </div>
            </div>

            {/* Current Patient */}
            {currentPatient && (
                <div className="bg-white shadow rounded-lg p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">
                        Current Patient
                    </h3>
                    <div className="border rounded-lg p-4 bg-green-50 border-green-300">
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="font-semibold text-gray-900 text-lg">
                                    {currentPatient.queue_position}. {currentPatient.patient_name}
                                </p>
                                <p className="text-sm text-gray-600">
                                    Patient ID: {currentPatient.patient_id}
                                </p>
                                <p className="text-xs text-gray-500">
                                    Check-in: {new Date(currentPatient.check_in_time).toLocaleTimeString()}
                                </p>
                            </div>
                            <button
                                onClick={() => handleCompleteConsultation(currentPatient.id)}
                                className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-md text-sm font-medium"
                            >
                                ✓ Complete Consultation
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Waiting Queue */}
            <div className="bg-white shadow rounded-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                    Waiting Patients
                </h3>
                {waitingPatients.length === 0 ? (
                    <p className="text-gray-500">No patients waiting</p>
                ) : (
                    <div className="space-y-3">
                        {waitingPatients.map((patient) => (
                            <div
                                key={patient.id}
                                className="border rounded-lg p-4 bg-gray-50 border-gray-200"
                            >
                                <div className="flex justify-between items-center">
                                    <div>
                                        <p className="font-semibold text-gray-900">
                                            {patient.queue_position}. {patient.patient_name}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            Patient ID: {patient.patient_id}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            Check-in: {new Date(patient.check_in_time).toLocaleTimeString()}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => handleStartConsultation(patient.id)}
                                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm"
                                    >
                                        Start Consultation
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Completed Patients */}
            <div className="bg-white shadow rounded-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                    Completed Consultations
                </h3>
                {completedPatients.length === 0 ? (
                    <p className="text-gray-500">No completed consultations today</p>
                ) : (
                    <div className="space-y-3">
                        {completedPatients.map((patient) => (
                            <div
                                key={patient.id}
                                className={`border rounded-lg p-4 ${patient.medication_status === "dispensed"
                                        ? "bg-green-50 border-green-200"
                                        : patient.medication_status === "not-required"
                                            ? "bg-blue-50 border-blue-200"
                                            : "bg-yellow-50 border-yellow-200"
                                    }`}
                            >
                                <div className="flex justify-between items-center">
                                    <div>
                                        <p className="font-semibold text-gray-900">
                                            {patient.patient_name}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            Patient ID: {patient.patient_id}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            Status: Consultation Complete
                                        </p>
                                    </div>
                                    <div>
                                        <span
                                            className={`px-3 py-1 rounded-full text-xs font-medium ${patient.medication_status === "dispensed"
                                                    ? "bg-green-200 text-green-800"
                                                    : patient.medication_status === "not-required"
                                                        ? "bg-blue-200 text-blue-800"
                                                        : "bg-yellow-200 text-yellow-800"
                                                }`}
                                        >
                                            {patient.medication_status === "dispensed"
                                                ? "Medication Dispensed"
                                                : patient.medication_status === "not-required"
                                                    ? "No Medication"
                                                    : "Pending Medication"}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
