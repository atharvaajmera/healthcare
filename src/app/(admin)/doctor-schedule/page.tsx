"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/admin/navbar";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface DoctorFormData {
  name: string;
  speciality: string;
  room: string;
  start_time: string;
  end_time: string;
}

export default function DoctorSchedulePage() {
  const [formData, setFormData] = useState<DoctorFormData>({
    name: "",
    speciality: "",
    room: "",
    start_time: "",
    end_time: "",
  });
  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [supabase] = useState(() => createClient());

  useEffect(() => {
    checkUserRole();
  }, []);

  const checkUserRole = async () => {
    setCheckingAuth(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      console.log("Session:", session);
      
      if (!session?.user) {
        console.log("No session found");
        setUserRole(null);
        setCheckingAuth(false);
        return;
      }

      const { data: profile, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', session.user.id)
        .single();
      
      console.log("Profile data:", profile);
      console.log("Profile error:", error);
      
      if (error) {
        console.error("Error fetching profile:", error);
        setUserRole(null);
      } else {
        console.log("User role fetched:", profile?.role);
        setUserRole(profile?.role || null);
      }
    } catch (error) {
      console.error("Error checking user role:", error);
      setUserRole(null);
    } finally {
      setCheckingAuth(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      if (!formData.name || !formData.speciality || !formData.room || !formData.start_time || !formData.end_time) {
        setMessage({ type: 'error', text: 'Please fill in all fields' });
        setLoading(false);
        return;
      }

      const { error } = await supabase
        .from("doctors")
        .insert([
          {
            name: formData.name,
            speciality: formData.speciality,
            room: formData.room,
            start_timing: formData.start_time,
            end_timing: formData.end_time,
            created_at: new Date().toISOString(),
          },
        ]);

      if (error) {
        console.error("Error adding doctor:", error);
        setMessage({ type: 'error', text: error.message || 'Failed to add doctor' });
        return;
      }

      setMessage({ type: 'success', text: 'Doctor added successfully!' });

      setFormData({
        name: "",
        speciality: "",
        room: "",
        start_time: "",
        end_time: "",
      });

      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      console.error("Exception:", err);
      setMessage({ type: 'error', text: 'An unexpected error occurred' });
    } finally {
      setLoading(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="">
        <Navbar />
        <div className="flex justify-center items-center min-h-[400px]">
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (userRole !== 'admin') {
    return (
      <div className="">
        <Navbar />
        <div className="flex justify-center items-center min-h-[400px]">
          <div className="bg-red-100 text-red-800 border border-red-200 p-6 rounded-lg">
            <p className="font-semibold">Access Denied</p>
            <p>You do not have permission to access this page.</p>
            <p className="text-sm mt-2">Current role: {userRole || 'none'}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="">
      <Navbar />
      <div className="flex justify-center mt-10">
        <h1 className="text-2xl font-bold mt-0">Doctor Schedule Management</h1>
      </div>

      {message && (
        <div className={`max-w-md mx-auto mt-4 p-4 rounded-lg ${
          message.type === 'success' 
            ? 'bg-green-100 text-green-800 border border-green-200' 
            : 'bg-red-100 text-red-800 border border-red-200'
        }`}>
          {message.text}
        </div>
      )}

      <div className="bg-white shadow-md rounded-lg p-6 w-full max-w-md flex flex-col items-start mt-6 mx-auto">
        <form className="w-full" onSubmit={handleSubmit}>
          <div className="mb-4">
            <Label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="name">
              Doctor Name
            </Label>
            <Input
              id="name"
              name="name"
              type="text"
              placeholder="Enter doctor's name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-4">
            <Label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="speciality">
              Specialization
            </Label>
            <Input
              id="speciality"
              name="speciality"
              type="text"
              placeholder="Enter specialization"
              value={formData.speciality}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-4">
            <Label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="room">
              Room Number
            </Label>
            <Input
              id="room"
              name="room"
              type="text"
              placeholder="e.g., Room 101"
              value={formData.room}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-4">
            <Label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="start_time">
              Start Time
            </Label>
            <Input
              id="start_time"
              name="start_time"
              type="time"
              value={formData.start_time}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-4">
            <Label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="end_time">
              End Time
            </Label>
            <Input
              id="end_time"
              name="end_time"
              type="time"
              value={formData.end_time}
              onChange={handleChange}
              required
            />
          </div>

          <Button
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 mt-6 w-full"
            type="submit"
            disabled={loading}
          >
            {loading ? "Saving..." : "Save Doctor"}
          </Button>
        </form>
      </div>
    </div>
  );
}