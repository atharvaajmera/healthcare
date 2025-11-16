"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface DebugResult {
    connection: string;
    queueCount: number;
    queueData: Array<{
        id: string;
        patient_name: string;
        doctor_id: string;
        queue_position: number;
        status: string;
    }> | null;
    queueError?: string;
    doctors: Array<{ id: string; name: string }> | null;
    doctorError?: string;
    envCheck: {
        url: string;
        key: string;
    };
    error?: string;
}

export default function DebugPage() {
    const [result, setResult] = useState<DebugResult | null>(null);
    const [loading, setLoading] = useState(false);
    const [fixResult, setFixResult] = useState<string | null>(null);

    const fixDoctorIds = async () => {
        setLoading(true);
        setFixResult("Fixing doctor IDs...");
        try {
            const supabase = createClient();

            // Get doctors
            const { data: doctors } = await supabase
                .from("doctors_list")
                .select("id, name")
                .limit(10);

            if (!doctors || doctors.length === 0) {
                setFixResult("❌ No doctors found!");
                setLoading(false);
                return;
            }

            const { data: queueEntries } = await supabase
                .from("queue")
                .select("*");

            if (!queueEntries || queueEntries.length === 0) {
                setFixResult("❌ No queue entries found!");
                setLoading(false);
                return;
            }

            // Update each entry
            let updated = 0;
            for (const entry of queueEntries) {
                let newDoctorId = entry.doctor_id;

                if (entry.doctor_id === "doctor-id-1" && doctors[0]) {
                    newDoctorId = doctors[0].id;
                } else if (entry.doctor_id === "doctor-id-2" && doctors[1]) {
                    newDoctorId = doctors[1].id;
                } else if (entry.doctor_id === "doctor-id-3" && doctors[2]) {
                    newDoctorId = doctors[2].id;
                }

                if (newDoctorId !== entry.doctor_id) {
                    await supabase
                        .from("queue")
                        .update({ doctor_id: newDoctorId })
                        .eq("id", entry.id);
                    updated++;
                }
            }

            setFixResult(`✅ Fixed ${updated} queue entries! Refresh to see changes.`);

            // Re-run diagnostics
            setTimeout(() => {
                checkConnection();
            }, 1000);
        } catch (error) {
            setFixResult("❌ Error: " + (error instanceof Error ? error.message : "Unknown error"));
        }
        setLoading(false);
    };

    const checkConnection = async () => {
        setLoading(true);
        try {
            const supabase = createClient();

            // Test 1: Check connection
            const { error: connError } = await supabase
                .from("queue")
                .select("count");

            // Test 2: Get all queue data
            const { data: allQueue, error: queueError } = await supabase
                .from("queue")
                .select("*");

            // Test 3: Get doctors
            const { data: doctors, error: doctorError } = await supabase
                .from("doctors_list")
                .select("id, name");

            setResult({
                connection: connError ? "❌ Error: " + connError.message : "✅ Connected",
                queueCount: allQueue?.length || 0,
                queueData: allQueue,
                queueError: queueError?.message,
                doctors: doctors,
                doctorError: doctorError?.message,
                envCheck: {
                    url: process.env.NEXT_PUBLIC_SUPABASE_URL ? "✅ Set" : "❌ Missing",
                    key: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? "✅ Set" : "❌ Missing",
                }
            });
        } catch (error) {
            setResult({
                connection: "❌ Error",
                queueCount: 0,
                queueData: null,
                doctors: null,
                envCheck: { url: "❌", key: "❌" },
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold mb-6">🔍 Queue System Debug</h1>

                <div className="flex gap-4 mb-6">
                    <button
                        onClick={checkConnection}
                        disabled={loading}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg disabled:bg-gray-400"
                    >
                        {loading ? "Checking..." : "🔍 Run Diagnostics"}
                    </button>

                    <button
                        onClick={fixDoctorIds}
                        disabled={loading}
                        className="bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg disabled:bg-gray-400"
                    >
                        {loading ? "Fixing..." : "🔧 Fix Doctor IDs"}
                    </button>
                </div>

                {fixResult && (
                    <div className={`p-4 rounded-lg mb-6 ${fixResult.includes("✅") ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"
                        }`}>
                        {fixResult}
                    </div>
                )}

                {result && (
                    <div className="space-y-4">
                        {/* Environment Check */}
                        <div className="bg-white rounded-lg shadow p-6">
                            <h2 className="text-xl font-semibold mb-3">Environment Variables</h2>
                            <div className="space-y-2 font-mono text-sm">
                                <div>SUPABASE_URL: {result.envCheck.url}</div>
                                <div>SUPABASE_ANON_KEY: {result.envCheck.key}</div>
                            </div>
                        </div>

                        {/* Connection Check */}
                        <div className="bg-white rounded-lg shadow p-6">
                            <h2 className="text-xl font-semibold mb-3">Connection Status</h2>
                            <div className="text-lg">{result.connection}</div>
                        </div>

                        {/* Queue Data */}
                        <div className="bg-white rounded-lg shadow p-6">
                            <h2 className="text-xl font-semibold mb-3">Queue Table</h2>
                            <div className="mb-2">
                                <strong>Total Entries:</strong> {result.queueCount}
                            </div>
                            {result.queueError && (
                                <div className="bg-red-50 text-red-600 p-3 rounded mb-3">
                                    ❌ Error: {result.queueError}
                                </div>
                            )}
                            {result.queueData && result.queueData.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full text-sm">
                                        <thead className="bg-gray-100">
                                            <tr>
                                                <th className="p-2 text-left">Patient Name</th>
                                                <th className="p-2 text-left">Doctor ID</th>
                                                <th className="p-2 text-left">Position</th>
                                                <th className="p-2 text-left">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {result.queueData.map((q) => (
                                                <tr key={q.id} className="border-t">
                                                    <td className="p-2">{q.patient_name}</td>
                                                    <td className="p-2 font-mono text-xs">{q.doctor_id}</td>
                                                    <td className="p-2">{q.queue_position}</td>
                                                    <td className="p-2">
                                                        <span className={`px-2 py-1 rounded text-xs ${q.status === 'in-progress' ? 'bg-green-100 text-green-800' :
                                                            q.status === 'waiting' ? 'bg-yellow-100 text-yellow-800' :
                                                                'bg-gray-100 text-gray-800'
                                                            }`}>
                                                            {q.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="bg-yellow-50 text-yellow-800 p-3 rounded">
                                    ⚠️ No queue entries found. You need to add data!
                                </div>
                            )}
                        </div>

                        {/* Doctors Check */}
                        <div className="bg-white rounded-lg shadow p-6">
                            <h2 className="text-xl font-semibold mb-3">Doctors Table</h2>
                            {result.doctorError && (
                                <div className="bg-red-50 text-red-600 p-3 rounded mb-3">
                                    ❌ Error: {result.doctorError}
                                </div>
                            )}
                            {result.doctors && result.doctors.length > 0 ? (
                                <div>
                                    <div className="mb-2">
                                        <strong>Total Doctors:</strong> {result.doctors.length}
                                    </div>
                                    <ul className="space-y-1">
                                        {result.doctors.map((d) => (
                                            <li key={d.id} className="font-mono text-sm bg-gray-50 p-2 rounded">
                                                {d.name} - <span className="text-xs text-gray-600">{d.id}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ) : (
                                <div className="text-gray-600">No doctors found</div>
                            )}
                        </div>

                        {/* Actions */}
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                            <h3 className="font-semibold text-blue-900 mb-3">🔧 Next Steps</h3>
                            {result.queueCount === 0 ? (
                                <div className="space-y-2 text-sm text-blue-800">
                                    <p className="font-semibold">Your queue table is empty. To add data:</p>
                                    <ol className="list-decimal list-inside space-y-1 ml-2">
                                        <li>Visit <code className="bg-white px-2 py-1 rounded">/admin/queue-utilities</code></li>
                                        <li>Click &quot;Initialize Sample Queue&quot; button</li>
                                        <li>Or add data manually in Supabase dashboard</li>
                                    </ol>
                                </div>
                            ) : (
                                <div className="text-sm text-blue-800">
                                    <p>✅ Queue data exists! If you still don&apos;t see it:</p>
                                    <ul className="list-disc list-inside mt-2 ml-2 space-y-1">
                                        <li>Check if doctor IDs match between queue and doctors table</li>
                                        <li>Verify the queue status is not &quot;completed&quot;</li>
                                        <li>Try refreshing the page</li>
                                        <li>Check browser console for errors</li>
                                    </ul>
                                </div>
                            )}
                        </div>

                        {/* Raw Data */}
                        <div className="bg-white rounded-lg shadow p-6">
                            <h2 className="text-xl font-semibold mb-3">Raw Response</h2>
                            <pre className="bg-gray-100 p-4 rounded overflow-x-auto text-xs">
                                {JSON.stringify(result, null, 2)}
                            </pre>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
