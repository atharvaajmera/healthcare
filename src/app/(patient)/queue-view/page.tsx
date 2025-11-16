"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import Navbar from "@/components/patients/navbar";
import { getDoctors, getQueueForDoctor } from "@/data";
import type { QueuePatient } from "@/types/queue";
import { createClient } from "@/lib/supabase/client";

export default function QueueViewPage() {
    const searchParams = useSearchParams();
    const doctorId = searchParams?.get("doctorId") ?? null;

    const [queue, setQueue] = useState<QueuePatient[]>([]);
    type Doctor = {
        id: string;
        name: string;
        speciality?: string;
        room?: string | number;
    };
    const [doctor, setDoctor] = useState<Doctor | null>(null);
    const [loading, setLoading] = useState(true);

    const loadQueueData = useCallback(async () => {
        if (!doctorId) {
            console.log("⚠️ No doctor ID provided");
            return;
        }

        console.log("📋 Loading queue for doctor ID:", doctorId);
        setLoading(true);
        const doctors = await getDoctors();
        const foundDoctor = (doctors as Doctor[]).find((d) => d.id === doctorId) ?? null;
        console.log("👨‍⚕️ Found doctor:", foundDoctor);
        setDoctor(foundDoctor);

        const queueData = await getQueueForDoctor(doctorId);
        console.log("📦 Received queue data:", queueData);
        setQueue(queueData);
        setLoading(false);
    }, [doctorId]);

    useEffect(() => {
        loadQueueData();
    }, [loadQueueData]);

    // Real-time subscription to queue changes
    useEffect(() => {
        if (!doctorId) return;

        const supabase = createClient();

        const channel = supabase
            .channel(`queue-${doctorId}`)
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'queue',
                    filter: `doctor_id=eq.${doctorId}`,
                },
                (payload) => {
                    console.log('Queue change detected:', payload);
                    loadQueueData();
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [doctorId, loadQueueData]);

    const formatTime = (isoString: string) => {
        const date = new Date(isoString);
        return date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (!doctorId) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Navbar />
                <div className="container mx-auto p-6">
                    <div className="text-center py-12">
                        <h1 className="text-2xl font-bold text-gray-700">No Doctor Selected</h1>
                        <p className="text-gray-500 mt-2">Please select a doctor to view the queue.</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="container mx-auto p-6">
                <div className="max-w-3xl mx-auto">
                    {/* Header */}
                    {doctor && (
                        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg p-6 mb-6 shadow-lg">
                            <h1 className="text-3xl font-bold">Dr. {doctor.name}</h1>
                            <p className="text-blue-100 text-lg">{doctor.speciality}</p>
                            <div className="mt-4 flex gap-4 text-sm">
                                <span className="bg-white/20 px-3 py-1 rounded-full">
                                    Room {doctor.room}
                                </span>
                                <span className="bg-white/20 px-3 py-1 rounded-full">
                                    {queue.length} patients in queue
                                </span>
                            </div>
                        </div>
                    )}

                    {/* Auto-refresh indicator */}
                    <div className="text-center text-sm text-gray-500 mb-4">
                        🔄 Live updates with Supabase real-time
                    </div>

                    {/* Queue Display */}
                    <div className="bg-white shadow-md rounded-lg p-6">
                        <h2 className="text-2xl font-bold mb-4 text-center">Current Queue</h2>

                        {loading ? (
                            <div className="text-center py-8">
                                <p className="text-gray-500">Loading queue...</p>
                            </div>
                        ) : queue.length === 0 ? (
                            <div className="text-center py-12">
                                <div className="text-6xl mb-4">🎉</div>
                                <p className="text-gray-500 text-lg">No patients in queue</p>
                                <p className="text-gray-400 text-sm mt-2">The doctor is available!</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {queue.map((patient, index) => (
                                    <div
                                        key={patient.id}
                                        className={`border rounded-lg p-4 transition-all ${patient.status === 'in-progress'
                                            ? 'border-green-500 bg-green-50 shadow-md scale-105'
                                            : 'border-gray-300 bg-white'
                                            }`}
                                    >
                                        <div className="flex items-center gap-4">
                                            <div
                                                className={`text-3xl font-bold px-4 py-2 rounded-lg ${patient.status === 'in-progress'
                                                    ? 'bg-green-600 text-white'
                                                    : 'bg-gray-200 text-gray-700'
                                                    }`}
                                            >
                                                #{patient.queue_position}
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <h3 className="text-lg font-semibold">
                                                        {patient.patient_name}
                                                    </h3>
                                                    {patient.status === 'in-progress' && (
                                                        <span className="bg-green-600 text-white text-xs px-2 py-1 rounded-full font-semibold animate-pulse">
                                                            NOW CONSULTING
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex gap-3 text-sm text-gray-600">
                                                    <span>Check-in: {formatTime(patient.check_in_time)}</span>
                                                    {patient.status === 'waiting' && (
                                                        <>
                                                            <span>•</span>
                                                            <span className="text-orange-600 font-semibold">
                                                                Est. Wait: ~{patient.estimated_wait_time} min
                                                            </span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                            {index === 0 && patient.status === 'waiting' && (
                                                <div className="text-yellow-600 font-semibold text-sm">
                                                    Next in line
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Info Card */}
                    <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <h3 className="font-semibold text-blue-900 mb-2">📌 Queue Information</h3>
                        <ul className="text-sm text-blue-800 space-y-1">
                            <li>• The queue updates in real-time across all devices</li>
                            <li>• Powered by Supabase real-time subscriptions</li>
                            <li>• Current patient is marked with green highlight</li>
                            <li>• Estimated wait times are approximate</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}
