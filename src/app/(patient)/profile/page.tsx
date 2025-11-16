"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

interface ProfileData {
    id: string;
    name: string;
    email: string;
    role: string;
    created_at: string;
}

export default function ProfilePage() {
    const [profile, setProfile] = useState<ProfileData | null>(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [name, setName] = useState("");
    const [saving, setSaving] = useState(false);
    const router = useRouter();
    const supabase = createClient();

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                router.push("/");
                return;
            }

            const { data, error } = await supabase
                .from("profiles")
                .select("*")
                .eq("id", user.id)
                .single();

            if (error) throw error;

            setProfile({
                ...data,
                email: user.email || data.email,
            });
            setName(data.name || "");
        } catch (error) {
            console.error("Error fetching profile:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!profile) return;

        setSaving(true);
        try {
            const { error } = await supabase
                .from("profiles")
                .update({ name })
                .eq("id", profile.id);

            if (error) throw error;

            setProfile({ ...profile, name });
            setEditing(false);
            alert("Profile updated successfully!");
        } catch (error) {
            console.error("Error updating profile:", error);
            alert("Failed to update profile");
        } finally {
            setSaving(false);
        }
    };

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        router.push("/");
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading profile...</p>
                </div>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <p className="text-red-600">Failed to load profile</p>
                    <button
                        onClick={() => router.push("/ambulance-map")}
                        className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg"
                    >
                        Go Back
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4">
            <div className="max-w-3xl mx-auto">
                {/* Header */}
                <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-6">
                    <div className="bg-gradient-to-r from-blue-600 to-blue-800 px-8 py-12">
                        <div className="flex items-center gap-4">
                            <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center text-3xl font-bold text-blue-600">
                                {profile.name?.charAt(0).toUpperCase() || "?"}
                            </div>
                            <div className="text-white">
                                <h1 className="text-3xl font-bold">{profile.name || "User"}</h1>
                                <p className="text-blue-100 capitalize">{profile.role}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Profile Information */}
                <div className="bg-white rounded-2xl shadow-lg p-8 mb-6">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-gray-800">Profile Information</h2>
                        {!editing && (
                            <button
                                onClick={() => setEditing(true)}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                            >
                                ✏️ Edit
                            </button>
                        )}
                    </div>

                    <div className="space-y-6">
                        {/* Name */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Full Name
                            </label>
                            {editing ? (
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-600 focus:outline-none"
                                    placeholder="Enter your full name"
                                />
                            ) : (
                                <p className="px-4 py-3 bg-gray-50 rounded-xl text-gray-800">
                                    {profile.name || "Not set"}
                                </p>
                            )}
                        </div>

                        {/* Email */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Email Address
                            </label>
                            <p className="px-4 py-3 bg-gray-50 rounded-xl text-gray-600">
                                {profile.email}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                                Email cannot be changed
                            </p>
                        </div>

                        {/* Role */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Account Type
                            </label>
                            <p className="px-4 py-3 bg-gray-50 rounded-xl text-gray-800 capitalize">
                                {profile.role}
                            </p>
                        </div>

                        {/* Member Since */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Member Since
                            </label>
                            <p className="px-4 py-3 bg-gray-50 rounded-xl text-gray-800">
                                {new Date(profile.created_at).toLocaleDateString("en-US", {
                                    year: "numeric",
                                    month: "long",
                                    day: "numeric",
                                })}
                            </p>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    {editing && (
                        <div className="flex gap-4 mt-8">
                            <button
                                onClick={handleSave}
                                disabled={saving}
                                className="flex-1 px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition disabled:bg-gray-400 font-semibold"
                            >
                                {saving ? "Saving..." : "💾 Save Changes"}
                            </button>
                            <button
                                onClick={() => {
                                    setEditing(false);
                                    setName(profile.name || "");
                                }}
                                className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 rounded-xl hover:bg-gray-300 transition font-semibold"
                            >
                                ❌ Cancel
                            </button>
                        </div>
                    )}
                </div>

                {/* Actions */}
                <div className="bg-white rounded-2xl shadow-lg p-8">
                    <h3 className="text-xl font-bold text-gray-800 mb-4">Account Actions</h3>
                    <div className="space-y-3">
                        <button
                            onClick={() => router.push("/ambulance-map")}
                            className="w-full px-6 py-3 bg-blue-100 text-blue-700 rounded-xl hover:bg-blue-200 transition text-left font-semibold"
                        >
                            🚑 Go to Ambulance Map
                        </button>
                        <button
                            onClick={handleSignOut}
                            className="w-full px-6 py-3 bg-red-100 text-red-700 rounded-xl hover:bg-red-200 transition text-left font-semibold"
                        >
                            🚪 Sign Out
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}