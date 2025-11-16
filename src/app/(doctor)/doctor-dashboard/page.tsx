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
}

interface Prescription {
    id: string;
    patient_id: string;
    prescription_date: string;
    status: string;
    medications: any;
}

export default function DoctorDashboard() {
    const [queue, setQueue] = useState<QueueItem[]>([]);
    const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
    const [userId, setUserId] = useState<string | null>(null);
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

            // Fetch queue
            const { data: queueData } = await supabase
                .from("queue")
                .select("*")
                .eq("doctor_id", currentUserId)
                .in("status", ["waiting", "in-progress"])
                .order("queue_position");

            if (queueData) setQueue(queueData);

            // Fetch recent prescriptions
            const { data: prescriptionData } = await supabase
                .from("prescriptions")
                .select("*")
                .eq("doctor_id", currentUserId)
                .order("created_at", { ascending: false })
                .limit(5);

            if (prescriptionData) setPrescriptions(prescriptionData);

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

    const handleTreatPatient = async (queueId: string) => {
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
                .in("status", ["waiting", "in-progress"])
                .order("queue_position");

            if (queueData) setQueue(queueData);
        }
    };

    const handleCompletePatient = async (queueId: string) => {
        const { error } = await supabase
            .from("queue")
            .update({ status: "completed" })
            .eq("id", queueId);

        if (!error) {
            // Refresh queue
            const { data: queueData } = await supabase
                .from("queue")
                .select("*")
                .eq("doctor_id", userId)
                .in("status", ["waiting", "in-progress"])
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

    return (
        <div className="space-y-6">
            <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                    Welcome, Doctor!
                </h2>
                <p className="text-gray-600">
                    Manage your appointments, view your queue, and create prescriptions.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white shadow rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        Patients in Queue
                    </h3>
                    <p className="text-3xl font-bold text-[#4361ee]">{queue.length}</p>
                </div>
                <div className="bg-white shadow rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        Current Patient
                    </h3>
                    <p className="text-lg font-medium text-gray-700">
                        {queue.find((q) => q.status === "in-progress")?.patient_name ||
                            "None"}
                    </p>
                </div>
                <div className="bg-white shadow rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        Recent Prescriptions
                    </h3>
                    <p className="text-3xl font-bold text-[#4361ee]">
                        {prescriptions.length}
                    </p>
                </div>
            </div>

            <div className="bg-white shadow rounded-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Patient Queue</h3>
                {queue.length === 0 ? (
                    <p className="text-gray-500">No patients in queue</p>
                ) : (
                    <div className="space-y-3">
                        {queue.map((patient) => (
                            <div
                                key={patient.id}
                                className={`border rounded-lg p-4 ${patient.status === "in-progress"
                                        ? "bg-green-50 border-green-300"
                                        : "bg-gray-50 border-gray-200"
                                    }`}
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
                                            Status: {patient.status}
                                        </p>
                                    </div>
                                    <div className="space-x-2">
                                        {patient.status === "waiting" && (
                                            <button
                                                onClick={() => handleTreatPatient(patient.id)}
                                                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm"
                                            >
                                                Start Treatment
                                            </button>
                                        )}
                                        {patient.status === "in-progress" && (
                                            <button
                                                onClick={() => handleCompletePatient(patient.id)}
                                                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm"
                                            >
                                                Complete
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="bg-white shadow rounded-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                    Recent Prescriptions
                </h3>
                {prescriptions.length === 0 ? (
                    <p className="text-gray-500">No recent prescriptions</p>
                ) : (
                    <div className="space-y-3">
                        {prescriptions.map((prescription) => (
                            <div
                                key={prescription.id}
                                className="border rounded-lg p-4 bg-gray-50"
                            >
                                <div className="flex justify-between items-center">
                                    <div>
                                        <p className="font-semibold text-gray-900">
                                            Prescription #{prescription.id.substring(0, 8)}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            Date:{" "}
                                            {new Date(prescription.prescription_date).toLocaleString()}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            Status: {prescription.status}
                                        </p>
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
