"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface QueueItem {
    id: string;
    patient_name: string;
    patient_id: string;
    doctor_id: string;
    queue_position: number;
    status: string;
    medication_status: string;
    check_in_time: string;
    estimated_wait_time: number;
    pharmacist_id?: string;
    medication_dispensed_at?: string;
}

interface DoctorInfo {
    name: string;
}

export default function PharmacistDashboard() {
    const [queueItems, setQueueItems] = useState<QueueItem[]>([]);
    const [doctorInfo, setDoctorInfo] = useState<Record<string, DoctorInfo>>({});
    const [userId, setUserId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedFilter, setSelectedFilter] = useState<string>("pending");
    const supabase = createClient();

    useEffect(() => {
        const fetchData = async () => {
            const {
                data: { session },
            } = await supabase.auth.getSession();
            if (!session) return;

            const currentUserId = session.user.id;
            setUserId(currentUserId);

            // Fetch queue items that have completed doctor consultation
            const { data: queueData } = await supabase
                .from("queue")
                .select("*")
                .eq("status", "completed")
                .order("updated_at", { ascending: false });

            if (queueData) {
                setQueueItems(queueData);

                // Fetch doctor info
                const doctorIds = [...new Set(queueData.map((q) => q.doctor_id))];

                const { data: doctors } = await supabase
                    .from("profiles")
                    .select("id, name")
                    .in("id", doctorIds);

                if (doctors) {
                    const doctorMap: Record<string, DoctorInfo> = {};
                    doctors.forEach((d) => {
                        doctorMap[d.id] = { name: d.name };
                    });
                    setDoctorInfo(doctorMap);
                }
            }

            setLoading(false);
        };

        fetchData();

        // Set up real-time subscription
        const channel = supabase
            .channel("pharmacist-queue-updates")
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

    const handleDispenseMedication = async (queueId: string) => {
        const { error } = await supabase
            .from("queue")
            .update({
                medication_status: "dispensed",
                pharmacist_id: userId,
                medication_dispensed_at: new Date().toISOString(),
            })
            .eq("id", queueId);

        if (!error) {
            // Refresh queue
            const { data: queueData } = await supabase
                .from("queue")
                .select("*")
                .eq("status", "completed")
                .order("updated_at", { ascending: false });

            if (queueData) setQueueItems(queueData);
        }
    };

    const handleMarkNotRequired = async (queueId: string) => {
        const { error } = await supabase
            .from("queue")
            .update({
                medication_status: "not-required",
                pharmacist_id: userId,
                medication_dispensed_at: new Date().toISOString(),
            })
            .eq("id", queueId);

        if (!error) {
            // Refresh queue
            const { data: queueData } = await supabase
                .from("queue")
                .select("*")
                .eq("status", "completed")
                .order("updated_at", { ascending: false });

            if (queueData) setQueueItems(queueData);
        }
    };

    const filteredQueueItems = queueItems.filter((q) => {
        if (selectedFilter === "all") return true;
        return q.medication_status === selectedFilter;
    });

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <p>Loading dashboard...</p>
            </div>
        );
    }

    const pendingCount = queueItems.filter((q) => q.medication_status === "pending").length;
    const dispensedCount = queueItems.filter((q) => q.medication_status === "dispensed").length;

    return (
        <div className="space-y-6">
            <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                    Welcome to Pharmacy Portal!
                </h2>
                <p className="text-gray-600">
                    View patients who have completed their doctor consultations and dispense medications.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white shadow rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        Pending Medications
                    </h3>
                    <p className="text-3xl font-bold text-[#7209b7]">{pendingCount}</p>
                </div>
                <div className="bg-white shadow rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        Dispensed Today
                    </h3>
                    <p className="text-3xl font-bold text-green-600">{dispensedCount}</p>
                </div>
                <div className="bg-white shadow rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        Total Patients
                    </h3>
                    <p className="text-3xl font-bold text-gray-700">
                        {queueItems.length}
                    </p>
                </div>
            </div>

            <div className="bg-white shadow rounded-lg p-6">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-gray-900">Patient Queue</h3>
                    <div className="space-x-2">
                        <button
                            onClick={() => setSelectedFilter("all")}
                            className={`px-4 py-2 rounded-md text-sm ${selectedFilter === "all"
                                    ? "bg-gray-700 text-white"
                                    : "bg-gray-200 text-gray-700"
                                }`}
                        >
                            All
                        </button>
                        <button
                            onClick={() => setSelectedFilter("pending")}
                            className={`px-4 py-2 rounded-md text-sm ${selectedFilter === "pending"
                                    ? "bg-[#7209b7] text-white"
                                    : "bg-gray-200 text-gray-700"
                                }`}
                        >
                            Pending
                        </button>
                        <button
                            onClick={() => setSelectedFilter("dispensed")}
                            className={`px-4 py-2 rounded-md text-sm ${selectedFilter === "dispensed"
                                    ? "bg-green-600 text-white"
                                    : "bg-gray-200 text-gray-700"
                                }`}
                        >
                            Dispensed
                        </button>
                        <button
                            onClick={() => setSelectedFilter("not-required")}
                            className={`px-4 py-2 rounded-md text-sm ${selectedFilter === "not-required"
                                    ? "bg-blue-600 text-white"
                                    : "bg-gray-200 text-gray-700"
                                }`}
                        >
                            Not Required
                        </button>
                    </div>
                </div>

                {filteredQueueItems.length === 0 ? (
                    <p className="text-gray-500">No patients in {selectedFilter} status</p>
                ) : (
                    <div className="space-y-4">
                        {filteredQueueItems.map((patient) => (
                            <div
                                key={patient.id}
                                className={`border rounded-lg p-4 ${patient.medication_status === "pending"
                                        ? "bg-yellow-50 border-yellow-300"
                                        : patient.medication_status === "dispensed"
                                            ? "bg-green-50 border-green-300"
                                            : "bg-blue-50 border-blue-300"
                                    }`}
                            >
                                <div className="flex justify-between items-start">
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between mb-2">
                                            <p className="font-semibold text-gray-900 text-lg">
                                                {patient.patient_name}
                                            </p>
                                            <span
                                                className={`px-3 py-1 rounded-full text-xs font-medium ${patient.medication_status === "pending"
                                                        ? "bg-yellow-200 text-yellow-800"
                                                        : patient.medication_status === "dispensed"
                                                            ? "bg-green-200 text-green-800"
                                                            : "bg-blue-200 text-blue-800"
                                                    }`}
                                            >
                                                {patient.medication_status === "pending"
                                                    ? "Pending Medication"
                                                    : patient.medication_status === "dispensed"
                                                        ? "Medication Dispensed"
                                                        : "No Medication Required"}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-3">
                                            <div>
                                                <p className="font-medium">Patient ID:</p>
                                                <p>{patient.patient_id}</p>
                                            </div>
                                            <div>
                                                <p className="font-medium">Doctor:</p>
                                                <p>
                                                    {doctorInfo[patient.doctor_id]?.name || "Loading..."}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="font-medium">Consultation Completed:</p>
                                                <p>
                                                    {new Date(patient.check_in_time).toLocaleString()}
                                                </p>
                                            </div>
                                            {patient.medication_dispensed_at && (
                                                <div>
                                                    <p className="font-medium">Medication Processed:</p>
                                                    <p>
                                                        {new Date(
                                                            patient.medication_dispensed_at
                                                        ).toLocaleString()}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {patient.medication_status === "pending" && (
                                        <div className="ml-4 space-y-2">
                                            <button
                                                onClick={() => handleDispenseMedication(patient.id)}
                                                className="block w-full bg-[#7209b7] hover:bg-[#5a189a] text-white px-4 py-2 rounded-md text-sm font-medium whitespace-nowrap"
                                            >
                                                ✓ Dispense Medication
                                            </button>
                                            <button
                                                onClick={() => handleMarkNotRequired(patient.id)}
                                                className="block w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium whitespace-nowrap"
                                            >
                                                No Medication Needed
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
