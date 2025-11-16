"use client";

import { useState } from "react";
import Navbar from "@/components/admin/navbar";
import { initializeSampleQueue, clearAllQueue, clearCompletedPatients } from "@/actions/queue-init";

export default function QueueUtilitiesPage() {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

    const handleInitialize = async () => {
        setLoading(true);
        setMessage(null);
        try {
            const result = await initializeSampleQueue();
            setMessage({
                type: "success",
                text: `✅ Successfully initialized ${result.count} sample queue entries!`,
            });
        } catch (error) {
            setMessage({
                type: "error",
                text: `❌ Error: ${error instanceof Error ? error.message : "Failed to initialize"}`,
            });
        } finally {
            setLoading(false);
        }
    };

    const handleClearAll = async () => {
        if (!confirm("⚠️ Are you sure you want to DELETE ALL queue entries? This cannot be undone!")) {
            return;
        }

        setLoading(true);
        setMessage(null);
        try {
            await clearAllQueue();
            setMessage({
                type: "success",
                text: "✅ Successfully cleared all queue entries!",
            });
        } catch (error) {
            setMessage({
                type: "error",
                text: `❌ Error: ${error instanceof Error ? error.message : "Failed to clear"}`,
            });
        } finally {
            setLoading(false);
        }
    };

    const handleClearCompleted = async () => {
        setLoading(true);
        setMessage(null);
        try {
            await clearCompletedPatients();
            setMessage({
                type: "success",
                text: "✅ Successfully cleared completed patients!",
            });
        } catch (error) {
            setMessage({
                type: "error",
                text: `❌ Error: ${error instanceof Error ? error.message : "Failed to clear completed"}`,
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="container mx-auto p-6">
                <div className="max-w-2xl mx-auto">
                    <h1 className="text-3xl font-bold mb-2 text-center">Queue Utilities</h1>
                    <p className="text-gray-600 text-center mb-8">Development and testing tools</p>

                    {/* Message Display */}
                    {message && (
                        <div
                            className={`mb-6 p-4 rounded-lg ${message.type === "success"
                                    ? "bg-green-50 border border-green-200 text-green-800"
                                    : "bg-red-50 border border-red-200 text-red-800"
                                }`}
                        >
                            {message.text}
                        </div>
                    )}

                    {/* Utilities Cards */}
                    <div className="space-y-4">
                        {/* Initialize Sample Data */}
                        <div className="bg-white shadow-md rounded-lg p-6">
                            <h2 className="text-xl font-semibold mb-2">Initialize Sample Queue</h2>
                            <p className="text-gray-600 mb-4 text-sm">
                                Add 5 sample patients to the queue for testing. Uses the first two doctors in your system.
                            </p>
                            <button
                                onClick={handleInitialize}
                                disabled={loading}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition disabled:bg-gray-400 disabled:cursor-not-allowed"
                            >
                                {loading ? "Initializing..." : "🚀 Initialize Sample Queue"}
                            </button>
                        </div>

                        {/* Clear Completed */}
                        <div className="bg-white shadow-md rounded-lg p-6">
                            <h2 className="text-xl font-semibold mb-2">Clear Completed Patients</h2>
                            <p className="text-gray-600 mb-4 text-sm">
                                Remove all patients with &quot;completed&quot; status from the queue. This helps keep the database clean.
                            </p>
                            <button
                                onClick={handleClearCompleted}
                                disabled={loading}
                                className="w-full bg-yellow-600 hover:bg-yellow-700 text-white font-semibold py-3 px-6 rounded-lg transition disabled:bg-gray-400 disabled:cursor-not-allowed"
                            >
                                {loading ? "Clearing..." : "🧹 Clear Completed Patients"}
                            </button>
                        </div>

                        {/* Clear All - Danger Zone */}
                        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                            <h2 className="text-xl font-semibold mb-2 text-red-800">⚠️ Danger Zone</h2>
                            <p className="text-red-700 mb-4 text-sm font-semibold">
                                WARNING: This will permanently delete ALL queue entries. This action cannot be undone!
                            </p>
                            <button
                                onClick={handleClearAll}
                                disabled={loading}
                                className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg transition disabled:bg-gray-400 disabled:cursor-not-allowed"
                            >
                                {loading ? "Clearing..." : "🗑️ Clear All Queue Data"}
                            </button>
                        </div>
                    </div>

                    {/* Info Box */}
                    <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <h3 className="font-semibold text-blue-900 mb-2">ℹ️ Usage Tips</h3>
                        <ul className="text-sm text-blue-800 space-y-1">
                            <li>• Use &quot;Initialize Sample Queue&quot; to quickly populate test data</li>
                            <li>• Use &quot;Clear Completed&quot; regularly to maintain database performance</li>
                            <li>• Only use &quot;Clear All&quot; for development/testing purposes</li>
                            <li>• Changes will sync in real-time across all connected clients</li>
                        </ul>
                    </div>

                    {/* Quick Links */}
                    <div className="mt-6 flex gap-4 justify-center">
                        <a
                            href="/admin/queue-management"
                            className="text-blue-600 hover:text-blue-800 font-medium text-sm underline"
                        >
                            → Go to Queue Management
                        </a>
                        <a
                            href="/queue-view?doctorId="
                            className="text-blue-600 hover:text-blue-800 font-medium text-sm underline"
                        >
                            → Go to Patient View
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}
