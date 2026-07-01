"use client";

import React, { useState, useEffect } from "react";
import {
  User,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Sparkles,
  GraduationCap,
  Shield,
  FileText
} from "lucide-react";
import api from "@/services/api";

export default function StudentProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await api.get("/students/profile");
        if (response.data?.success && response.data?.data) {
          setProfile(response.data.data);
        } else {
          setError("Failed to load profile data.");
        }
      } catch (err) {
        console.error("Failed to load student profile:", err);
        setError(err.response?.data?.message || "Failed to load profile. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-650"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto mt-8 p-6 bg-red-50 border border-red-100 rounded-2xl text-red-800 text-center font-semibold">
        {error}
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-4xl mx-auto mt-8 p-6 bg-gray-50 border border-gray-200 rounded-2xl text-gray-500 text-center font-semibold">
        No profile information found.
      </div>
    );
  }

  const fields = [
    { label: "Student ID", value: profile.studentId, icon: Shield },
    { label: "Full Name", value: profile.fullName, icon: User },
    { label: "Email Address", value: profile.email, icon: Mail },
    { label: "Phone Number", value: profile.phone, icon: Phone },
    { label: "Gender", value: profile.gender, icon: User },
    { label: "Date of Birth", value: profile.dateOfBirth ? new Date(profile.dateOfBirth).toLocaleDateString("en-IN") : "", icon: Calendar },
    { label: "Address", value: profile.address, icon: MapPin },
    { label: "Batch Name", value: profile.batchName, icon: GraduationCap },
    { label: "Admission Date", value: profile.admissionDate ? new Date(profile.admissionDate).toLocaleDateString("en-IN") : "", icon: Calendar }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12 text-gray-800 antialiased text-left">
      
      {/* Welcome & Profile Header */}
      <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm flex flex-col md:flex-row items-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full blur-3xl -z-10" />
        
        {/* Profile Image Frame */}
        <div className="relative">
          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-indigo-500 to-pink-500 p-1 shadow-lg shadow-indigo-500/10">
            <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden">
              {profile.profileImage ? (
                <img src={profile.profileImage} alt={profile.fullName} className="w-full h-full object-cover" />
              ) : (
                <User size={38} className="text-indigo-600" />
              )}
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2 justify-center md:justify-start">
            <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-md uppercase tracking-wider">
              Student Profile
            </span>
          </div>
          <h1 className="text-2xl font-black text-gray-900 mt-2">{profile.fullName}</h1>
          <p className="text-gray-505 text-xs font-semibold">{profile.studentId}</p>
        </div>
      </div>

      {/* Profile Details Card */}
      <div className="bg-white rounded-3xl border border-gray-100 p-6 md:p-8 shadow-sm space-y-6">
        <div className="border-b border-gray-100 pb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-extrabold text-gray-900 flex items-center gap-2">
              <FileText size={18} className="text-indigo-600" />
              <span>Personal & Batch Information</span>
            </h2>
            <p className="text-[10px] text-gray-400 mt-0.5">Your official registration details</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {fields.map((field, idx) => {
            const IconComponent = field.icon;
            return (
              <div key={idx} className="space-y-1.5 p-3.5 bg-gray-50/50 rounded-2xl border border-gray-100/50">
                <span className="block text-[10px] font-black text-gray-400 uppercase tracking-wider flex items-center gap-1">
                  <IconComponent size={12} className="text-gray-400" />
                  {field.label}
                </span>
                <span className="block text-xs font-bold text-gray-800 leading-tight">
                  {field.value || <span className="text-gray-300 italic">Not Available</span>}
                </span>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
