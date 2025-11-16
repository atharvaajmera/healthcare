"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/admin/navbar";

interface Hospital {
    id: string;
    name: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    phone: string;
    email: string;
    specialties: string[];
    type: "government" | "private" | "charitable";
    emergencyAvailable: boolean;
    beds: number;
    ambulanceService: boolean;
    website?: string;
    notes?: string;
}

export default function ReferralPage() {
    const [hospitals, setHospitals] = useState<Hospital[]>([]);
    const [isAddingNew, setIsAddingNew] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState("");

    const [formData, setFormData] = useState<Partial<Hospital>>({
        name: "",
        address: "",
        city: "",
        state: "",
        pincode: "",
        phone: "",
        email: "",
        specialties: [],
        type: "government",
        emergencyAvailable: false,
        beds: 0,
        ambulanceService: false,
        website: "",
        notes: "",
    });

    // Load hospitals from localStorage on mount
    useEffect(() => {
        const stored = localStorage.getItem("referral_hospitals");
        if (stored) {
            try {
                setHospitals(JSON.parse(stored));
            } catch (error) {
                console.error("Error loading hospitals:", error);
            }
        }
    }, []);

    // Save to localStorage whenever hospitals change
    useEffect(() => {
        if (hospitals.length > 0) {
            localStorage.setItem("referral_hospitals", JSON.stringify(hospitals));
        }
    }, [hospitals]);

    const handleInputChange = (field: keyof Hospital, value: string | boolean | number | string[]) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSpecialtiesChange = (value: string) => {
        const specialties = value.split(",").map(s => s.trim()).filter(s => s);
        setFormData(prev => ({ ...prev, specialties }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.name || !formData.phone) {
            alert("Please fill in required fields (Name and Phone)");
            return;
        }

        if (editingId) {
            // Update existing hospital
            setHospitals(prev =>
                prev.map(h => h.id === editingId ? { ...formData, id: editingId } as Hospital : h)
            );
            setEditingId(null);
        } else {
            // Add new hospital
            const newHospital: Hospital = {
                ...formData,
                id: Date.now().toString(),
            } as Hospital;
            setHospitals(prev => [...prev, newHospital]);
        }

        // Reset form
        setFormData({
            name: "",
            address: "",
            city: "",
            state: "",
            pincode: "",
            phone: "",
            email: "",
            specialties: [],
            type: "government",
            emergencyAvailable: false,
            beds: 0,
            ambulanceService: false,
            website: "",
            notes: "",
        });
        setIsAddingNew(false);
    };

    const handleEdit = (hospital: Hospital) => {
        setFormData(hospital);
        setEditingId(hospital.id);
        setIsAddingNew(true);
    };

    const handleDelete = (id: string) => {
        if (confirm("Are you sure you want to delete this hospital?")) {
            setHospitals(prev => prev.filter(h => h.id !== id));
        }
    };

    const handleCancel = () => {
        setIsAddingNew(false);
        setEditingId(null);
        setFormData({
            name: "",
            address: "",
            city: "",
            state: "",
            pincode: "",
            phone: "",
            email: "",
            specialties: [],
            type: "government",
            emergencyAvailable: false,
            beds: 0,
            ambulanceService: false,
            website: "",
            notes: "",
        });
    };

    const filteredHospitals = hospitals.filter(h =>
        h.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        h.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
        h.specialties.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="container mx-auto p-6">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold mb-2">Hospital Referral Network</h1>
                    <p className="text-gray-600">Manage external hospitals for patient referrals</p>
                </div>

                {/* Search and Add Button */}
                <div className="bg-white shadow-md rounded-lg p-4 mb-6 flex gap-4 items-center">
                    <input
                        type="text"
                        placeholder="🔍 Search hospitals by name, city, or specialty..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                        onClick={() => setIsAddingNew(true)}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition whitespace-nowrap"
                    >
                        + Add Hospital
                    </button>
                </div>

                {/* Add/Edit Form */}
                {isAddingNew && (
                    <div className="bg-white shadow-lg rounded-lg p-6 mb-6 border-2 border-blue-500">
                        <h2 className="text-2xl font-bold mb-4">
                            {editingId ? "Edit Hospital" : "Add New Hospital"}
                        </h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Basic Information */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                                        Hospital Name <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => handleInputChange("name", e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                                        Phone <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="tel"
                                        value={formData.phone}
                                        onChange={(e) => handleInputChange("phone", e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => handleInputChange("email", e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Type</label>
                                    <select
                                        value={formData.type}
                                        onChange={(e) => handleInputChange("type", e.target.value as Hospital["type"])}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="government">Government</option>
                                        <option value="private">Private</option>
                                        <option value="charitable">Charitable</option>
                                    </select>
                                </div>
                            </div>

                            {/* Address */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Address</label>
                                <input
                                    type="text"
                                    value={formData.address}
                                    onChange={(e) => handleInputChange("address", e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">City</label>
                                    <input
                                        type="text"
                                        value={formData.city}
                                        onChange={(e) => handleInputChange("city", e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">State</label>
                                    <input
                                        type="text"
                                        value={formData.state}
                                        onChange={(e) => handleInputChange("state", e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Pincode</label>
                                    <input
                                        type="text"
                                        value={formData.pincode}
                                        onChange={(e) => handleInputChange("pincode", e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>

                            {/* Specialties */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">
                                    Specialties (comma-separated)
                                </label>
                                <input
                                    type="text"
                                    value={formData.specialties?.join(", ")}
                                    onChange={(e) => handleSpecialtiesChange(e.target.value)}
                                    placeholder="e.g., Cardiology, Neurology, Orthopedics"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            {/* Facilities */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                                        Number of Beds
                                    </label>
                                    <input
                                        type="number"
                                        value={formData.beds}
                                        onChange={(e) => handleInputChange("beds", parseInt(e.target.value) || 0)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Website</label>
                                    <input
                                        type="url"
                                        value={formData.website}
                                        onChange={(e) => handleInputChange("website", e.target.value)}
                                        placeholder="https://"
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>

                            {/* Checkboxes */}
                            <div className="flex gap-6">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={formData.emergencyAvailable}
                                        onChange={(e) => handleInputChange("emergencyAvailable", e.target.checked)}
                                        className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                                    />
                                    <span className="text-sm font-medium text-gray-700">24/7 Emergency Services</span>
                                </label>

                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={formData.ambulanceService}
                                        onChange={(e) => handleInputChange("ambulanceService", e.target.checked)}
                                        className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                                    />
                                    <span className="text-sm font-medium text-gray-700">Ambulance Service</span>
                                </label>
                            </div>

                            {/* Notes */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Notes</label>
                                <textarea
                                    value={formData.notes}
                                    onChange={(e) => handleInputChange("notes", e.target.value)}
                                    placeholder="Additional information, referral procedures, contact persons, etc."
                                    rows={3}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            {/* Buttons */}
                            <div className="flex gap-4 pt-4">
                                <button
                                    type="submit"
                                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-8 rounded-lg transition"
                                >
                                    {editingId ? "Update Hospital" : "Add Hospital"}
                                </button>
                                <button
                                    type="button"
                                    onClick={handleCancel}
                                    className="bg-gray-300 hover:bg-gray-400 text-gray-700 font-semibold py-2 px-8 rounded-lg transition"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Hospitals List */}
                <div className="space-y-4">
                    {filteredHospitals.length === 0 ? (
                        <div className="bg-white shadow-md rounded-lg p-12 text-center">
                            <div className="text-6xl mb-4">🏥</div>
                            <h3 className="text-xl font-semibold text-gray-700 mb-2">No Hospitals Added Yet</h3>
                            <p className="text-gray-500 mb-4">
                                Start building your referral network by adding external hospitals
                            </p>
                            <button
                                onClick={() => setIsAddingNew(true)}
                                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition"
                            >
                                Add Your First Hospital
                            </button>
                        </div>
                    ) : (
                        filteredHospitals.map((hospital) => (
                            <div key={hospital.id} className="bg-white shadow-md rounded-lg p-6 hover:shadow-lg transition">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-800">{hospital.name}</h3>
                                        <p className="text-sm text-gray-600">
                                            {hospital.city && hospital.state
                                                ? `${hospital.city}, ${hospital.state}`
                                                : hospital.city || hospital.state || "Location not specified"}
                                        </p>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleEdit(hospital)}
                                            className="bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-1 px-4 rounded transition text-sm"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(hospital.id)}
                                            className="bg-red-500 hover:bg-red-600 text-white font-semibold py-1 px-4 rounded transition text-sm"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                    <div>
                                        <p className="text-sm text-gray-600">
                                            <span className="font-semibold">📞 Phone:</span> {hospital.phone}
                                        </p>
                                        {hospital.email && (
                                            <p className="text-sm text-gray-600">
                                                <span className="font-semibold">✉️ Email:</span> {hospital.email}
                                            </p>
                                        )}
                                        {hospital.address && (
                                            <p className="text-sm text-gray-600">
                                                <span className="font-semibold">📍 Address:</span> {hospital.address}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <p className="text-sm text-gray-600">
                                            <span className="font-semibold">Type:</span>{" "}
                                            <span className={`px-2 py-1 rounded text-xs ${hospital.type === "government" ? "bg-blue-100 text-blue-800" :
                                                    hospital.type === "private" ? "bg-purple-100 text-purple-800" :
                                                        "bg-green-100 text-green-800"
                                                }`}>
                                                {hospital.type.charAt(0).toUpperCase() + hospital.type.slice(1)}
                                            </span>
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            <span className="font-semibold">🛏️ Beds:</span> {hospital.beds}
                                        </p>
                                        <div className="flex gap-3 mt-2">
                                            {hospital.emergencyAvailable && (
                                                <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">
                                                    🚨 Emergency
                                                </span>
                                            )}
                                            {hospital.ambulanceService && (
                                                <span className="text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded">
                                                    🚑 Ambulance
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {hospital.specialties && hospital.specialties.length > 0 && (
                                    <div className="mb-3">
                                        <p className="text-sm font-semibold text-gray-700 mb-2">Specialties:</p>
                                        <div className="flex flex-wrap gap-2">
                                            {hospital.specialties.map((specialty, idx) => (
                                                <span
                                                    key={idx}
                                                    className="bg-blue-50 text-blue-700 text-xs px-3 py-1 rounded-full"
                                                >
                                                    {specialty}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {hospital.website && (
                                    <p className="text-sm text-gray-600 mb-2">
                                        <span className="font-semibold">🌐 Website:</span>{" "}
                                        <a
                                            href={hospital.website}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-blue-600 hover:underline"
                                        >
                                            {hospital.website}
                                        </a>
                                    </p>
                                )}

                                {hospital.notes && (
                                    <div className="mt-3 p-3 bg-gray-50 rounded">
                                        <p className="text-sm font-semibold text-gray-700 mb-1">Notes:</p>
                                        <p className="text-sm text-gray-600">{hospital.notes}</p>
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>

                {/* Summary Stats */}
                {hospitals.length > 0 && (
                    <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <h3 className="font-semibold text-blue-900 mb-2">📊 Network Summary</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-blue-800">
                            <div>
                                <span className="font-bold">{hospitals.length}</span> Total Hospitals
                            </div>
                            <div>
                                <span className="font-bold">
                                    {hospitals.filter(h => h.emergencyAvailable).length}
                                </span>{" "}
                                With Emergency
                            </div>
                            <div>
                                <span className="font-bold">
                                    {hospitals.filter(h => h.ambulanceService).length}
                                </span>{" "}
                                With Ambulance
                            </div>
                            <div>
                                <span className="font-bold">
                                    {hospitals.reduce((sum, h) => sum + h.beds, 0)}
                                </span>{" "}
                                Total Beds
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
