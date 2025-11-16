"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface DoctorProfile {
    id: string;
    name: string;
    email: string;
}

interface DoctorDetails {
    specialization: string;
    license_number: string;
    department: string;
    consultation_fee: number;
    available: boolean;
}

export default function DoctorLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [profile, setProfile] = useState<DoctorProfile | null>(null);
    const [doctorDetails, setDoctorDetails] = useState<DoctorDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const supabase = createClient();

    useEffect(() => {
        const checkAuth = async () => {
            const {
                data: { session },
            } = await supabase.auth.getSession();

            if (!session) {
                router.push("/login");
                return;
            }

            // Get profile
            const { data: profileData, error: profileError } = await supabase
                .from("profiles")
                .select("*")
                .eq("id", session.user.id)
                .single();

            if (profileError || !profileData || profileData.role !== "doctor") {
                router.push("/login");
                return;
            }

            setProfile(profileData);

            // Get doctor details
            const { data: detailsData } = await supabase
                .from("doctor_details")
                .select("*")
                .eq("user_id", session.user.id)
                .single();

            if (detailsData) {
                setDoctorDetails(detailsData);
            }

            setLoading(false);
        };

        checkAuth();
    }, [router, supabase]);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push("/login");
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p>Loading...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <nav className="bg-[#4361ee] text-white shadow-lg">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center space-x-8">
                            <h1 className="text-xl font-bold">Doctor Portal</h1>
                            <div className="hidden md:flex space-x-4">
                                <Link
                                    href="/doctor-dashboard"
                                    className="hover:bg-[#3730a3] px-3 py-2 rounded-md"
                                >
                                    Dashboard
                                </Link>
                                <Link
                                    href="/doctor-dashboard/prescriptions"
                                    className="hover:bg-[#3730a3] px-3 py-2 rounded-md"
                                >
                                    Prescriptions
                                </Link>
                                <Link
                                    href="/doctor-dashboard/appointments"
                                    className="hover:bg-[#3730a3] px-3 py-2 rounded-md"
                                >
                                    Appointments
                                </Link>
                                <Link
                                    href="/doctor-dashboard/profile"
                                    className="hover:bg-[#3730a3] px-3 py-2 rounded-md"
                                >
                                    Profile
                                </Link>
                            </div>
                        </div>
                        <div className="flex items-center space-x-4">
                            <div className="text-right">
                                <p className="text-sm font-medium">{profile?.name}</p>
                                <p className="text-xs text-blue-200">
                                    {doctorDetails?.specialization || "Doctor"}
                                </p>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-md text-sm font-medium"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                {children}
            </main>
        </div>
    );
}
