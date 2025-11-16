"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Navbar from "@/components/admin/navbar";
import { Users, Stethoscope, Calendar, Activity } from "lucide-react";

interface DashboardStats {
  totalPatients: number;
  totalDoctors: number;
  todayAppointments: number;
  activeAmbulances: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalPatients: 0,
    totalDoctors: 0,
    todayAppointments: 0,
    activeAmbulances: 0,
  });
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [supabase] = useState(() => createClient());
  const router = useRouter();

  useEffect(() => {
    checkAuthAndFetchStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const checkAuthAndFetchStats = async () => {
    setLoading(true);
    try {
      // Check if user is logged in
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        router.push('/login');
        return;
      }

      // Get user role
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', session.user.id)
        .single();

      if (!profile) {
        router.push('/login');
        return;
      }

      setUserRole(profile.role);

      // Fetch stats based on role
      await fetchDashboardStats(profile.role);
    } catch (error) {
      console.error("Error checking auth:", error);
      router.push('/login');
    }
  };

  const fetchDashboardStats = async (role: string) => {
    try {
      let patientsCount = 0;
      let doctorsCount = 0;
      let ambulancesCount = 0;

      if (role === 'admin') {
        // Admin sees all counts
        const [patients, doctors, ambulances] = await Promise.all([
          supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "patient"),
          supabase.from("doctors_list").select("*", { count: "exact", head: true }),
          supabase.from("driver_details").select("*", { count: "exact", head: true })
        ]);

        patientsCount = patients.count || 0;
        doctorsCount = doctors.count || 0;
        ambulancesCount = ambulances.count || 0;
      } else if (role === 'driver') {
        // Driver only sees ambulance count (or their own specific data)
        const { data: { session } } = await supabase.auth.getSession();

        if (session) {
          const { count } = await supabase
            .from("driver_details")
            .select("*", { count: "exact", head: true })
            .eq("user_id", session.user.id);

          ambulancesCount = count || 0;
        }
      }

      setStats({
        totalPatients: patientsCount,
        totalDoctors: doctorsCount,
        todayAppointments: 0,
        activeAmbulances: ambulancesCount,
      });
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({
    title,
    value,
    icon: Icon,
    bgColor,
  }: {
    title: string;
    value: number;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    icon: any;
    bgColor: string;
  }) => (
    <div className={`${bgColor} rounded-lg shadow-md p-6 text-white`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm opacity-90">{title}</p>
          <p className="text-3xl font-bold mt-2">{value}</p>
        </div>
        <Icon className="h-12 w-12 opacity-80" />
      </div>
    </div>
  );

  if (!userRole) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-gray-600">Checking authentication...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            {userRole === 'admin' ? 'Admin Dashboard' : 'Driver Dashboard'}
          </h1>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <p className="text-gray-600">Loading dashboard...</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {userRole === 'admin' && (
                <>
                  <StatCard
                    title="Total Patients"
                    value={stats.totalPatients}
                    icon={Users}
                    bgColor="bg-blue-500"
                  />
                  <StatCard
                    title="Total Doctors"
                    value={stats.totalDoctors}
                    icon={Stethoscope}
                    bgColor="bg-green-500"
                  />
                  <StatCard
                    title="Today's Appointments"
                    value={stats.todayAppointments}
                    icon={Calendar}
                    bgColor="bg-purple-500"
                  />
                </>
              )}
              {(userRole === 'admin' || userRole === 'driver') && (
                <StatCard
                  title={userRole === 'driver' ? 'My Ambulances' : 'Active Ambulances'}
                  value={stats.activeAmbulances}
                  icon={Activity}
                  bgColor="bg-red-500"
                />
              )}
            </div>

            {userRole === 'admin' && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <a
                    href="/doctor-schedule"
                    className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
                  >
                    <Stethoscope className="h-8 w-8 text-blue-500 mb-2" />
                    <h3 className="font-semibold">Manage Doctors</h3>
                    <p className="text-sm text-gray-600">Add or update doctor schedules</p>
                  </a>

                  <a
                    href="/admin/patients"
                    className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
                  >
                    <Users className="h-8 w-8 text-green-500 mb-2" />
                    <h3 className="font-semibold">View Patients</h3>
                    <p className="text-sm text-gray-600">Manage patient records</p>
                  </a>

                  <a
                    href="/admin/ambulances"
                    className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
                  >
                    <Activity className="h-8 w-8 text-red-500 mb-2" />
                    <h3 className="font-semibold">Track Ambulances</h3>
                    <p className="text-sm text-gray-600">Monitor ambulance locations</p>
                  </a>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}