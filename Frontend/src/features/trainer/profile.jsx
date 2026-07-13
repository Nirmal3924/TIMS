"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  User,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Sparkles,
  GraduationCap,
  Shield,
  FileText,
  CheckCircle2,
  AlertCircle,
  Camera,
  Edit2,
  X,
  Save,
} from "lucide-react";
import api, { getBackendUrl } from "@/services/api";
import useAuthStore from "@/store/authStore";

export default function TrainerProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Local form state
  const [formData, setFormData] = useState({
    phone: "",
    dateOfBirth: "",
    gender: "",
    address: "",
    city: "",
    state: "",
    country: "",
    pincode: "",
    emergencyContact: "",
    bloodGroup: "",
    bio: "",
  });

  // Photo upload state
  const [selectedFile, setSelectedFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const fileInputRef = useRef(null);

  // Toast notification state
  const [toast, setToast] = useState({ message: "", type: "success" });

  const triggerToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: "", type: "success" }), 4000);
  };

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/trainers/profile");
      if (response.data?.success && response.data?.data) {
        const data = response.data.data;
        setProfile(data);
        // Format dateOfBirth to YYYY-MM-DD for input type="date"
        let dobString = "";
        if (data.dateOfBirth) {
          dobString = new Date(data.dateOfBirth).toISOString().split("T")[0];
        }
        setFormData({
          phone: data.phone || "",
          dateOfBirth: dobString,
          gender: data.gender || "",
          address: data.address || "",
          city: data.city || "",
          state: data.state || "",
          country: data.country || "",
          pincode: data.pincode || "",
          emergencyContact: data.emergencyContact || "",
          bloodGroup: data.bloodGroup || "",
          bio: data.bio || "",
        });
        setPhotoPreview(data.photo || "");
      } else {
        setError("Failed to load profile data.");
      }
    } catch (err) {
      console.error("Failed to load trainer profile:", err);
      setError(err.response?.data?.message || "Failed to load profile. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        triggerToast("Image size must be less than 2MB", "error");
        return;
      }
      setSelectedFile(file);
      const previewUrl = URL.createObjectURL(file);
      setPhotoPreview(previewUrl);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setSelectedFile(null);
    if (profile) {
      let dobString = "";
      if (profile.dateOfBirth) {
        dobString = new Date(profile.dateOfBirth).toISOString().split("T")[0];
      }
      setFormData({
        phone: profile.phone || "",
        dateOfBirth: dobString,
        gender: profile.gender || "",
        address: profile.address || "",
        city: profile.city || "",
        state: profile.state || "",
        country: profile.country || "",
        pincode: profile.pincode || "",
        emergencyContact: profile.emergencyContact || "",
        bloodGroup: profile.bloodGroup || "",
        bio: profile.bio || "",
      });
      setPhotoPreview(profile.photo || "");
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      let updatedPhotoUrl = profile.photo;

      // 1. Upload photo if updated
      if (selectedFile) {
        const photoFormData = new FormData();
        photoFormData.append("photo", selectedFile);
        const photoResponse = await api.post("/trainers/profile/photo", photoFormData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });
        if (photoResponse.data?.success && photoResponse.data?.data?.photo) {
          updatedPhotoUrl = photoResponse.data.data.photo;
        }
      }

      // 2. Save profile fields
      const profileResponse = await api.put("/trainers/profile", {
        ...formData,
        photo: updatedPhotoUrl,
      });

      if (profileResponse.data?.success) {
        if (updatedPhotoUrl) {
          useAuthStore.getState().updateUserAvatar(updatedPhotoUrl);
        }
        triggerToast("Profile updated successfully! 🎉", "success");
        setIsEditing(false);
        setSelectedFile(null);
        fetchProfile();
      } else {
        triggerToast(profileResponse.data?.message || "Failed to update profile", "error");
      }
    } catch (err) {
      console.error("Failed to save profile:", err);
      triggerToast(err.response?.data?.message || "Failed to update profile", "error");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-650"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto mt-8 p-6 bg-red-50 border border-red-100 rounded-2xl text-red-800 text-center font-semibold animate-fade-in">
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

  // View Mode fields config
  const fields = [
    { label: "Trainer ID", value: profile.trainerId, icon: Shield, editable: false },
    { label: "Full Name", value: profile.fullName, icon: User, editable: false },
    { label: "Email Address", value: profile.email, icon: Mail, editable: false },
    { label: "Phone Number", value: profile.phone, icon: Phone, editable: true },
    { label: "Gender", value: profile.gender, icon: User, editable: true },
    {
      label: "Date of Birth",
      value: profile.dateOfBirth ? new Date(profile.dateOfBirth).toLocaleDateString("en-IN") : "",
      icon: Calendar,
      editable: true
    },
    { label: "Specialization", value: profile.specialization, icon: GraduationCap, editable: false },
    { label: "Qualification", value: profile.qualification, icon: GraduationCap, editable: false },
    { label: "Experience (Years)", value: profile.experience, icon: Shield, editable: false },
    { label: "Department", value: profile.department, icon: GraduationCap, editable: false },
    { label: "Designation", value: profile.designation, icon: Shield, editable: false },
    { label: "Blood Group", value: profile.bloodGroup, icon: Shield, editable: true },
    { label: "Address", value: profile.address, icon: MapPin, editable: true },
    { label: "City", value: profile.city, icon: MapPin, editable: true },
    { label: "State", value: profile.state, icon: MapPin, editable: true },
    { label: "Country", value: profile.country, icon: MapPin, editable: true },
    { label: "Pincode", value: profile.pincode, icon: MapPin, editable: true },
    { label: "Emergency Contact", value: profile.emergencyContact, icon: Phone, editable: true },
    { label: "Status", value: profile.status, icon: Shield, editable: false },
    {
      label: "Joining Date",
      value: profile.joiningDate ? new Date(profile.joiningDate).toLocaleDateString("en-IN") : "",
      icon: Calendar,
      editable: false
    }
  ];

  const getPhotoUrl = (path) => {
    if (!path) return null;
    if (path.startsWith("http://") || path.startsWith("https://")) return path;
    return getBackendUrl(path);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12 text-gray-800 antialiased text-left relative">
      
      {/* Toast Notification */}
      {toast.message && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-white/95 backdrop-blur-md border border-gray-100 shadow-xl px-5 py-3.5 rounded-2xl animate-in slide-in-from-bottom duration-200">
          <div className={`p-1.5 rounded-full ${toast.type === 'success' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-655'}`}>
            {toast.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          </div>
          <p className="text-xs font-bold text-gray-850">{toast.message}</p>
        </div>
      )}

      {/* Header */}
      <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/40 rounded-full blur-3xl -z-10" />
        
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="relative group">
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-indigo-500 to-pink-500 p-1 shadow-lg shadow-indigo-500/10">
              <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden relative">
                {photoPreview ? (
                  <img src={getPhotoUrl(photoPreview)} alt={profile.fullName} className="w-full h-full object-cover" />
                ) : (
                  <User size={38} className="text-indigo-600" />
                )}
                
                {isEditing && (
                  <button 
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute inset-0 bg-black/40 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition duration-200"
                  >
                    <Camera size={20} />
                  </button>
                )}
              </div>
            </div>
            
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              className="hidden" 
              accept="image/jpeg,image/jpg,image/png,image/webp"
            />
          </div>

          <div className="text-center md:text-left">
            <div className="flex items-center gap-2 justify-center md:justify-start">
              <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-md uppercase tracking-wider">
                Trainer Profile
              </span>
            </div>
            <h1 className="text-2xl font-black text-gray-900 mt-2">{profile.fullName}</h1>
            <p className="text-gray-500 text-xs font-semibold">{profile.trainerId}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/10 hover:bg-indigo-700 transition"
            >
              <Edit2 size={14} />
              Edit Profile
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={handleCancel}
                disabled={isSaving}
                className="flex items-center gap-1.5 px-4 py-2.5 bg-gray-100 text-gray-655 rounded-xl text-xs font-bold hover:bg-gray-200 transition"
              >
                <X size={14} />
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="flex items-center gap-1.5 px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/10 hover:bg-indigo-700 transition disabled:opacity-50"
              >
                {isSaving ? (
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <Save size={14} />
                )}
                Save
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Details Form */}
      <form onSubmit={handleSave} className="space-y-8">
        
        <div className="bg-white rounded-3xl border border-gray-100 p-6 md:p-8 shadow-sm space-y-6">
          <div className="border-b border-gray-100 pb-4">
            <h2 className="text-base font-extrabold text-gray-900 flex items-center gap-2">
              <FileText size={18} className="text-indigo-600" />
              <span>Personal & Work Information</span>
            </h2>
            <p className="text-[10px] text-gray-400 mt-0.5">Your professional registry profile</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {isEditing ? (
              <>
                {/* 1. Read-only fields in Edit Mode */}
                <div className="space-y-1.5 p-3.5 bg-gray-50/30 rounded-2xl border border-gray-100/50 opacity-60">
                  <span className="block text-[10px] font-black text-gray-400 uppercase tracking-wider flex items-center gap-1">
                    <Shield size={12} className="text-gray-400" />
                    Trainer ID
                  </span>
                  <span className="block text-xs font-bold text-gray-750 leading-tight">
                    {profile.trainerId}
                  </span>
                </div>

                <div className="space-y-1.5 p-3.5 bg-gray-50/30 rounded-2xl border border-gray-100/50 opacity-60">
                  <span className="block text-[10px] font-black text-gray-400 uppercase tracking-wider flex items-center gap-1">
                    <User size={12} className="text-gray-400" />
                    Full Name
                  </span>
                  <span className="block text-xs font-bold text-gray-750 leading-tight">
                    {profile.fullName}
                  </span>
                </div>

                <div className="space-y-1.5 p-3.5 bg-gray-50/30 rounded-2xl border border-gray-100/50 opacity-60">
                  <span className="block text-[10px] font-black text-gray-400 uppercase tracking-wider flex items-center gap-1">
                    <Mail size={12} className="text-gray-400" />
                    Email Address
                  </span>
                  <span className="block text-xs font-bold text-gray-750 leading-tight">
                    {profile.email}
                  </span>
                </div>

                {/* 2. Editable fields */}
                <div className="space-y-1.5 p-3.5 bg-white rounded-2xl border border-gray-200 focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500/40 transition">
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider flex items-center gap-1">
                    <Phone size={12} className="text-gray-400" />
                    Phone Number
                  </label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full text-xs font-bold text-gray-800 bg-transparent outline-none p-0 border-0"
                    placeholder="Enter phone number"
                  />
                </div>

                <div className="space-y-1.5 p-3.5 bg-white rounded-2xl border border-gray-200 focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500/40 transition">
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider flex items-center gap-1">
                    <User size={12} className="text-gray-400" />
                    Gender
                  </label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    className="w-full text-xs font-bold text-gray-800 bg-transparent outline-none p-0 border-0 cursor-pointer"
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="space-y-1.5 p-3.5 bg-white rounded-2xl border border-gray-200 focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500/40 transition">
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider flex items-center gap-1">
                    <Calendar size={12} className="text-gray-400" />
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    name="dateOfBirth"
                    value={formData.dateOfBirth}
                    onChange={handleInputChange}
                    className="w-full text-xs font-bold text-gray-800 bg-transparent outline-none p-0 border-0 cursor-pointer"
                  />
                </div>

                {/* Read-only Qualification, Experience, Specialization */}
                <div className="space-y-1.5 p-3.5 bg-gray-50/30 rounded-2xl border border-gray-100/50 opacity-60">
                  <span className="block text-[10px] font-black text-gray-400 uppercase tracking-wider flex items-center gap-1">
                    <GraduationCap size={12} className="text-gray-400" />
                    Specialization
                  </span>
                  <span className="block text-xs font-bold text-gray-750 leading-tight">
                    {profile.specialization}
                  </span>
                </div>

                <div className="space-y-1.5 p-3.5 bg-gray-50/30 rounded-2xl border border-gray-100/50 opacity-60">
                  <span className="block text-[10px] font-black text-gray-400 uppercase tracking-wider flex items-center gap-1">
                    <GraduationCap size={12} className="text-gray-400" />
                    Qualification
                  </span>
                  <span className="block text-xs font-bold text-gray-750 leading-tight">
                    {profile.qualification || "Not Provided"}
                  </span>
                </div>

                <div className="space-y-1.5 p-3.5 bg-gray-50/30 rounded-2xl border border-gray-100/50 opacity-60">
                  <span className="block text-[10px] font-black text-gray-400 uppercase tracking-wider flex items-center gap-1">
                    <Shield size={12} className="text-gray-400" />
                    Experience (Years)
                  </span>
                  <span className="block text-xs font-bold text-gray-750 leading-tight">
                    {profile.experience} Years
                  </span>
                </div>

                {/* Read-only Department / Designation */}
                <div className="space-y-1.5 p-3.5 bg-gray-50/30 rounded-2xl border border-gray-100/50 opacity-60">
                  <span className="block text-[10px] font-black text-gray-400 uppercase tracking-wider flex items-center gap-1">
                    <GraduationCap size={12} className="text-gray-400" />
                    Department
                  </span>
                  <span className="block text-xs font-bold text-gray-750 leading-tight">
                    {profile.department || "N/A"}
                  </span>
                </div>

                <div className="space-y-1.5 p-3.5 bg-gray-50/30 rounded-2xl border border-gray-100/50 opacity-60">
                  <span className="block text-[10px] font-black text-gray-400 uppercase tracking-wider flex items-center gap-1">
                    <Shield size={12} className="text-gray-400" />
                    Designation
                  </span>
                  <span className="block text-xs font-bold text-gray-750 leading-tight">
                    {profile.designation || "N/A"}
                  </span>
                </div>

                <div className="space-y-1.5 p-3.5 bg-white rounded-2xl border border-gray-200 focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500/40 transition">
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider flex items-center gap-1">
                    <Shield size={12} className="text-gray-400" />
                    Blood Group
                  </label>
                  <select
                    name="bloodGroup"
                    value={formData.bloodGroup}
                    onChange={handleInputChange}
                    className="w-full text-xs font-bold text-gray-800 bg-transparent outline-none p-0 border-0 cursor-pointer"
                  >
                    <option value="">Select Blood Group</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>

                <div className="space-y-1.5 p-3.5 bg-white rounded-2xl border border-gray-200 focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500/40 transition">
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider flex items-center gap-1">
                    <MapPin size={12} className="text-gray-400" />
                    Address
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    className="w-full text-xs font-bold text-gray-800 bg-transparent outline-none p-0 border-0"
                    placeholder="Street Address"
                  />
                </div>

                <div className="space-y-1.5 p-3.5 bg-white rounded-2xl border border-gray-200 focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500/40 transition">
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider flex items-center gap-1">
                    <MapPin size={12} className="text-gray-400" />
                    City
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    className="w-full text-xs font-bold text-gray-800 bg-transparent outline-none p-0 border-0"
                    placeholder="City"
                  />
                </div>

                <div className="space-y-1.5 p-3.5 bg-white rounded-2xl border border-gray-200 focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500/40 transition">
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider flex items-center gap-1">
                    <MapPin size={12} className="text-gray-400" />
                    State
                  </label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    className="w-full text-xs font-bold text-gray-800 bg-transparent outline-none p-0 border-0"
                    placeholder="State"
                  />
                </div>

                <div className="space-y-1.5 p-3.5 bg-white rounded-2xl border border-gray-200 focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500/40 transition">
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider flex items-center gap-1">
                    <MapPin size={12} className="text-gray-400" />
                    Country
                  </label>
                  <input
                    type="text"
                    name="country"
                    value={formData.country}
                    onChange={handleInputChange}
                    className="w-full text-xs font-bold text-gray-800 bg-transparent outline-none p-0 border-0"
                    placeholder="Country"
                  />
                </div>

                <div className="space-y-1.5 p-3.5 bg-white rounded-2xl border border-gray-200 focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500/40 transition">
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider flex items-center gap-1">
                    <MapPin size={12} className="text-gray-400" />
                    Pincode
                  </label>
                  <input
                    type="text"
                    name="pincode"
                    value={formData.pincode}
                    onChange={handleInputChange}
                    className="w-full text-xs font-bold text-gray-800 bg-transparent outline-none p-0 border-0"
                    placeholder="Pincode"
                  />
                </div>

                <div className="space-y-1.5 p-3.5 bg-white rounded-2xl border border-gray-200 focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500/40 transition">
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider flex items-center gap-1">
                    <Phone size={12} className="text-gray-400" />
                    Emergency Contact
                  </label>
                  <input
                    type="text"
                    name="emergencyContact"
                    value={formData.emergencyContact}
                    onChange={handleInputChange}
                    className="w-full text-xs font-bold text-gray-800 bg-transparent outline-none p-0 border-0"
                    placeholder="Emergency Contact"
                  />
                </div>

                {/* Read-only Status / Joining Date */}
                <div className="space-y-1.5 p-3.5 bg-gray-50/30 rounded-2xl border border-gray-100/50 opacity-60">
                  <span className="block text-[10px] font-black text-gray-400 uppercase tracking-wider flex items-center gap-1">
                    <Shield size={12} className="text-gray-400" />
                    Status
                  </span>
                  <span className="block text-xs font-bold text-gray-750 leading-tight">
                    {profile.status}
                  </span>
                </div>

                <div className="space-y-1.5 p-3.5 bg-gray-50/30 rounded-2xl border border-gray-100/50 opacity-60">
                  <span className="block text-[10px] font-black text-gray-400 uppercase tracking-wider flex items-center gap-1">
                    <Calendar size={12} className="text-gray-400" />
                    Joining Date
                  </span>
                  <span className="block text-xs font-bold text-gray-750 leading-tight">
                    {profile.joiningDate ? new Date(profile.joiningDate).toLocaleDateString("en-IN") : ""}
                  </span>
                </div>
              </>
            ) : (
              // View Mode mapping
              fields.map((field, idx) => {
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
              })
            )}
          </div>
        </div>

        {/* Bio / About Me */}
        <div className="bg-white rounded-3xl border border-gray-100 p-6 md:p-8 shadow-sm space-y-6">
          <div>
            <h2 className="text-base font-extrabold text-gray-900 flex items-center gap-2">
              <Sparkles size={18} className="text-indigo-600" />
              <span>About Me & Bio</span>
            </h2>
            <p className="text-[10px] text-gray-400 mt-0.5">Brief description about your background and specialized training skills</p>
          </div>

          <div className="w-full">
            {isEditing ? (
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleInputChange}
                className="w-full min-h-[120px] p-4 bg-white border border-gray-200 rounded-2xl text-xs font-bold text-gray-800 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/40 transition resize-y"
                placeholder="Write something about yourself..."
              />
            ) : (
              <div className="p-4 bg-gray-50/50 border border-gray-100 rounded-2xl min-h-[80px]">
                <p className="text-xs font-bold text-gray-700 leading-relaxed whitespace-pre-line">
                  {profile.bio || <span className="text-gray-300 italic font-semibold">No bio provided. Click Edit Profile to add one!</span>}
                </p>
              </div>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
