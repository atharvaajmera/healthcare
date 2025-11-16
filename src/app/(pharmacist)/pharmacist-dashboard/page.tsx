"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface Prescription {
    id: string;
    patient_id: string;
    doctor_id: string;
    prescription_date: string;
    status: string;
    medications: {
        name: string;
        dosage: string;
        frequency: string;
        duration: string;
    }[];
    notes: string;
    filled_at?: string;
}

interface PatientInfo {
    name: string;
    email: string;
}

interface DoctorInfo {
    name: string;
    email: string;
}

export default function PharmacistDashboard() {
    const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
    const [patientInfo, setPatientInfo] = useState<Record<string, PatientInfo>>({});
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

            // Fetch prescriptions
            const { data: prescriptionData } = await supabase
                .from("prescriptions")
                .select("*")
                .order("created_at", { ascending: false });

            if (prescriptionData) {
                setPrescriptions(prescriptionData);

                // Fetch patient and doctor info
                const patientIds = [...new Set(prescriptionData.map((p) => p.patient_id))];
                const doctorIds = [...new Set(prescriptionData.map((p) => p.doctor_id))];

                const { data: patients } = await supabase
                    .from("profiles")
                    .select("id, name, email")
                    .in("id", patientIds);

                const { data: doctors } = await supabase
                    .from("profiles")
                    .select("id, name, email")
                    .in("id", doctorIds);

                if (patients) {
                    const patientMap: Record<string, PatientInfo> = {};
                    patients.forEach((p) => {
                        patientMap[p.id] = { name: p.name, email: p.email };
                    });
                    setPatientInfo(patientMap);
                }

                if (doctors) {
                    const doctorMap: Record<string, DoctorInfo> = {};
                    doctors.forEach((d) => {
                        doctorMap[d.id] = { name: d.name, email: d.email };
                    });
                    setDoctorInfo(doctorMap);
                }
            }

            setLoading(false);
        };

        fetchData();

        // Set up real-time subscription
        const channel = supabase
            .channel("pharmacist-prescription-updates")
            .on(
                "postgres_changes",
                {
                    event: "*",
                    schema: "public",
                    table: "prescriptions",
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

    const handleFillPrescription = async (prescriptionId: string) => {
        const { error } = await supabase
            .from("prescriptions")
            .update({
                status: "filled",
                pharmacist_id: userId,
                filled_at: new Date().toISOString(),
            })
            .eq("id", prescriptionId);

        if (!error) {
            // Refresh prescriptions
            const { data: prescriptionData } = await supabase
                .from("prescriptions")
                .select("*")
                .order("created_at", { ascending: false });

            if (prescriptionData) setPrescriptions(prescriptionData);
        }
    };

    const filteredPrescriptions = prescriptions.filter(
        (p) => p.status === selectedFilter
    );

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
                    Welcome to Pharmacy Portal!
                </h2>
                <p className="text-gray-600">
                    Manage prescriptions, check inventory, and fill patient orders.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white shadow rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        Pending Prescriptions
                    </h3>
                    <p className="text-3xl font-bold text-[#7209b7]">
                        {prescriptions.filter((p) => p.status === "pending").length}
                    </p>
                </div>
                <div className="bg-white shadow rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        Filled Today
                    </h3>
                    <p className="text-3xl font-bold text-green-600">
                        {prescriptions.filter((p) => p.status === "filled").length}
                    </p>
                </div>
                <div className="bg-white shadow rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        Total Prescriptions
                    </h3>
                    <p className="text-3xl font-bold text-gray-700">
                        {prescriptions.length}
                    </p>
                </div>
            </div>

            <div className="bg-white shadow rounded-lg p-6">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-gray-900">Prescriptions</h3>
                    <div className="space-x-2">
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
                            onClick={() => setSelectedFilter("filled")}
                            className={`px-4 py-2 rounded-md text-sm ${selectedFilter === "filled"
                                    ? "bg-green-600 text-white"
                                    : "bg-gray-200 text-gray-700"
                                }`}
                        >
                            Filled
                        </button>
                        <button
                            onClick={() => setSelectedFilter("cancelled")}
                            className={`px-4 py-2 rounded-md text-sm ${selectedFilter === "cancelled"
                                    ? "bg-red-600 text-white"
                                    : "bg-gray-200 text-gray-700"
                                }`}
                        >
                            Cancelled
                        </button>
                    </div>
                </div>

                {filteredPrescriptions.length === 0 ? (
                    <p className="text-gray-500">No {selectedFilter} prescriptions</p>
                ) : (
                    <div className="space-y-4">
                        {filteredPrescriptions.map((prescription) => (
                            <div
                                key={prescription.id}
                                className="border rounded-lg p-4 bg-gray-50"
                            >
                                <div className="flex justify-between items-start">
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between mb-2">
                                            <p className="font-semibold text-gray-900">
                                                Prescription #{prescription.id.substring(0, 8)}
                                            </p>
                                            <span
                                                className={`px-3 py-1 rounded-full text-xs font-medium ${prescription.status === "pending"
                                                        ? "bg-yellow-100 text-yellow-800"
                                                        : prescription.status === "filled"
                                                            ? "bg-green-100 text-green-800"
                                                            : "bg-red-100 text-red-800"
                                                    }`}
                                            >
                                                {prescription.status}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-3">
                                            <div>
                                                <p className="font-medium">Patient:</p>
                                                <p>
                                                    {patientInfo[prescription.patient_id]?.name ||
                                                        "Loading..."}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="font-medium">Doctor:</p>
                                                <p>
                                                    {doctorInfo[prescription.doctor_id]?.name ||
                                                        "Loading..."}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="font-medium">Date:</p>
                                                <p>
                                                    {new Date(
                                                        prescription.prescription_date
                                                    ).toLocaleDateString()}
                                                </p>
                                            </div>
                                            {prescription.filled_at && (
                                                <div>
                                                    <p className="font-medium">Filled At:</p>
                                                    <p>
                                                        {new Date(prescription.filled_at).toLocaleString()}
                                                    </p>
                                                </div>
                                            )}
                                        </div>

                                        <div className="mb-3">
                                            <p className="font-medium text-sm text-gray-700 mb-2">
                                                Medications:
                                            </p>
                                            <div className="space-y-2">
                                                {prescription.medications.map((med, index) => (
                                                    <div
                                                        key={index}
                                                        className="bg-white border border-gray-200 rounded p-2 text-sm"
                                                    >
                                                        <p className="font-medium">{med.name}</p>
                                                        <p className="text-gray-600">
                                                            Dosage: {med.dosage} | Frequency: {med.frequency}{" "}
                                                            | Duration: {med.duration}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {prescription.notes && (
                                            <div className="mb-3">
                                                <p className="font-medium text-sm text-gray-700">
                                                    Notes:
                                                </p>
                                                <p className="text-sm text-gray-600">
                                                    {prescription.notes}
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    {prescription.status === "pending" && (
                                        <button
                                            onClick={() => handleFillPrescription(prescription.id)}
                                            className="ml-4 bg-[#7209b7] hover:bg-[#5a189a] text-white px-4 py-2 rounded-md text-sm font-medium"
                                        >
                                            Fill Prescription
                                        </button>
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
