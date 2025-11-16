"use client";

import { useState, useEffect, useCallback } from "react";
import Navbar from "@/components/admin/navbar";
import { getDoctors } from "@/data";
import type { QueuePatient } from "@/types/queue";
import {
    getQueueForDoctor,
    markPatientAsTreated,
} from "@/actions/queue-actions";
import { createClient } from "@/lib/supabase/client";

type Doctor = {
    id: string;
    name: string;
    speciality?: string;
    room?: string;
};

export default function QueueManagementPage() {
    const [selectedDoctorId, setSelectedDoctorId] = useState<string>("");
    const [queue, setQueue] = useState<QueuePatient[]>([]);
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [loading, setLoading] = useState(false);
    const [treating, setTreating] = useState<string | null>(null);

    const loadQueue = useCallback(async () => {
        if (!selectedDoctorId) return;
        console.log("📋 Loading queue for doctor ID:", selectedDoctorId);
        setLoading(true);
        const queueData = await getQueueForDoctor(selectedDoctorId);
        console.log("📦 Received queue data:", queueData);
        setQueue(queueData);
        setLoading(false);
    }, [selectedDoctorId]);

    // Real-time subscription to queue changes
    const subscribeToQueueChanges = useCallback(() => {
        if (!selectedDoctorId) return;

        const supabase = createClient();

        const channel = supabase
            .channel(`queue-${selectedDoctorId}`)
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'queue',
                    filter: `doctor_id=eq.${selectedDoctorId}`,
                },
                (payload) => {
                    console.log('Queue change detected:', payload);
                    loadQueue();
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [selectedDoctorId, loadQueue]);

    useEffect(() => {
        loadDoctors();
    }, []);

    useEffect(() => {
        if (selectedDoctorId) {
            loadQueue();
            const unsubscribe = subscribeToQueueChanges();
            return unsubscribe;
        }
    }, [selectedDoctorId, loadQueue, subscribeToQueueChanges]);

    const loadDoctors = async () => {
        const doctorsData = await getDoctors();
        console.log("👨‍⚕️ Loaded doctors:", doctorsData);
        setDoctors(doctorsData);
        if (doctorsData.length > 0) {
            setSelectedDoctorId(doctorsData[0].id);
            console.log("✅ Selected doctor ID:", doctorsData[0].id);
        }
    };

    const handleMarkAsTreated = async (patientQueueId: string) => {
        try {
            setTreating(patientQueueId);
            await markPatientAsTreated(patientQueueId);
            // Queue will auto-refresh via real-time subscription
        } catch (error) {
            console.error("Error marking patient as treated:", error);
            alert("Failed to mark patient as treated. Please try again.");
        } finally {
            setTreating(null);
        }
    };

    const formatTime = (isoString: string) => {
        const date = new Date(isoString);
        return date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const selectedDoctor = doctors.find(d => d.id === selectedDoctorId);

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="container mx-auto p-6">
                <h1 className="text-3xl font-bold mb-6 text-center">Queue Management</h1>

                {/* Doctor Selection */}
                <div className="bg-white shadow-md rounded-lg p-6 mb-6 max-w-4xl mx-auto">
                    <label className="block text-gray-700 text-sm font-bold mb-2">
                        Select Doctor
                    </label>
                    <select
                        value={selectedDoctorId}
                        onChange={(e) => setSelectedDoctorId(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        {doctors.map((doctor) => (
                            <option key={doctor.id} value={doctor.id}>
                                Dr. {doctor.name} - {doctor.speciality}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Queue Display */}
                {selectedDoctor && (
                    <div className="bg-white shadow-md rounded-lg p-6 max-w-4xl mx-auto">
                        <div className="mb-4 border-b pb-4">
                            <h2 className="text-2xl font-semibold">Dr. {selectedDoctor.name}</h2>
                            <p className="text-gray-600">{selectedDoctor.speciality} • Room {selectedDoctor.room}</p>
                        </div>

                        {loading ? (
                            <div className="text-center py-8">
                                <p className="text-gray-500">Loading queue...</p>
                            </div>
                        ) : queue.length === 0 ? (
                            <div className="text-center py-8">
                                <p className="text-gray-500">No patients in queue</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {queue.map((patient) => (
                                    <div
                                        key={patient.id}
                                        className={`border rounded-lg p-4 ${patient.status === 'in-progress'
                                            ? 'border-green-500 bg-green-50'
                                            : 'border-gray-300 bg-white'
                                            }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <span className="text-2xl font-bold text-blue-600">
                                                        #{patient.queue_position}
                                                    </span>
                                                    <div>
                                                        <h3 className="text-lg font-semibold">
                                                            {patient.patient_name}
                                                        </h3>
                                                        <p className="text-sm text-gray-500">
                                                            ID: {patient.patient_id}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex gap-4 text-sm text-gray-600">
                                                    <span>
                                                        Check-in: {formatTime(patient.check_in_time)}
                                                    </span>
                                                    <span>•</span>
                                                    <span>
                                                        Est. Wait: {patient.estimated_wait_time} min
                                                    </span>
                                                    <span>•</span>
                                                    <span
                                                        className={`font-semibold ${patient.status === 'in-progress'
                                                            ? 'text-green-600'
                                                            : 'text-yellow-600'
                                                            }`}
                                                    >
                                                        {patient.status === 'in-progress'
                                                            ? 'In Progress'
                                                            : 'Waiting'}
                                                    </span>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => handleMarkAsTreated(patient.id)}
                                                className={`px-6 py-2 rounded-lg font-semibold transition ${patient.status === 'in-progress'
                                                    ? 'bg-green-600 hover:bg-green-700 text-white'
                                                    : 'bg-gray-300 text-gray-600 cursor-not-allowed'
                                                    }`}
                                                disabled={patient.status !== 'in-progress' || treating === patient.id}
                                            >
                                                {treating === patient.id ? 'Treating...' :
                                                    patient.status === 'in-progress'
                                                        ? 'Mark as Treated'
                                                        : 'Waiting'}
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
