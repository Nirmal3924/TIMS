"use client";

import { useState, useEffect } from "react";
import {
  User,
  Mail,
  Phone,
  Shield,
  Clock,
  Save,
  Lock,
  Camera,
  CheckCircle2,
  AlertCircle,
  Key,
  BookOpen,
  Briefcase,
  Award,
  Info
} from "lucide-react";
import useAuthStore from "@/store/authStore";

export default function TrainerProfilePage() {
  const { user, role, updateProfile, changePassword, error, lastMessage, clearError } = useAuthStore();

  // Profile fields state (Editable)
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [avatar, setAvatar] = useState("");

  // Trainer profile fields (Read-only / Managed by HR/Admin)
  const [trainerId, setTrainerId] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [experience, setExperience] = useState(0);
  const [qualification, setQualification] = useState("");
  const [bio, setBio] = useState("");
  const [status, setStatus] = useState("");

  // Password fields state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Status flags
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [failureMsg, setFailureMsg] = useState("");

  // Hydrate form values when user changes/loads
  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
      setPhone(user.phone || "");
      setAvatar(user.avatar || "");

      // Handle trainer relation fields
      setTrainerId(user.trainerId || "TR-PENDING");
      setSpecialization(user.trainer?.specialization || "Technical Trainer");
      setExperience(user.trainer?.experience || 0);
      setQualification(user.trainer?.qualification || "N/A");
      setBio(user.trainer?.bio || "No professional bio provided yet.");
      setStatus(user.trainer?.status || "Active");
    }
  }, [user]);

  // Handle profile update submit
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setIsUpdatingProfile(true);
    setSuccessMsg("");
    setFailureMsg("");
    clearError();

    try {
      await updateProfile({
        name,
        phone,
        avatar: avatar || null
      });
      setSuccessMsg("Profile updated successfully!");
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (err) {
      setFailureMsg(err?.message || "Failed to update profile. Please try again.");
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  // Handle password change submit
  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setFailureMsg("Passwords do not match!");
      return;
    }

    setIsUpdatingPassword(true);
    setSuccessMsg("");
    setFailureMsg("");
    clearError();

    try {
      await changePassword({
        currentPassword,
        newPassword,
        confirmPassword
      });
      setSuccessMsg("Password changed successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (err) {
      setFailureMsg(err?.message || "Failed to change password. Ensure current password is correct.");
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  return (
    <div className="space-y-8 bg-slate-50 min-h-screen p-4 sm:p-6">
      {/* Top Welcome Card */}
      <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full blur-3xl -z-10" />
        <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
          {/* Avatar frame */}
          <div className="relative group">
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 p-1 shadow-lg shadow-indigo-500/20">
              <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden">
                {avatar ? (
                  <img src={avatar} alt={name} className="w-full h-full object-cover" />
                ) : (
                  <User size={38} className="text-indigo-600" />
                )}
              </div>
            </div>
            <label className="absolute bottom-0 right-0 p-2 bg-indigo-600 text-white rounded-full cursor-pointer hover:bg-indigo-700 transition shadow-md group-hover:scale-105 active:scale-95">
              <Camera size={14} />
              <input 
                type="text" 
                placeholder="Enter URL" 
                className="hidden" 
                onChange={(e) => {
                  const url = prompt("Enter image URL for your profile picture:");
                  if (url) setAvatar(url);
                }}
              />
            </label>
          </div>

          <div>
            <div className="flex items-center gap-2 justify-center sm:justify-start">
              <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-md uppercase tracking-wider">
                {role} Account
              </span>
              <span className="text-xs text-gray-400 font-medium flex items-center gap-1">
                <Clock size={12} /> Last login: {user?.lastLogin ? new Date(user.lastLogin).toLocaleDateString("en-IN") : "Today"}
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-gray-900 mt-2">{name || "Trainer"}</h1>
            <p className="text-gray-500 text-sm">{email || "trainer@tims.company"}</p>
          </div>
        </div>

        <div className="text-center md:text-right bg-slate-50 border border-gray-100 p-4 rounded-2xl min-w-[200px]">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Trainer ID</p>
          <p className="text-lg font-bold text-emerald-600 mt-1 flex items-center justify-center md:justify-end gap-1">
            <Award size={16} /> {trainerId}
          </p>
          <p className="text-[10px] text-gray-400 mt-0.5">Status: <span className="font-bold text-indigo-600">{status}</span></p>
        </div>
      </div>

      {/* Messages */}
      {(successMsg || lastMessage) && (
        <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 px-5 py-4 rounded-2xl flex items-center gap-3">
          <CheckCircle2 size={20} className="text-emerald-600" />
          <span className="text-sm font-semibold">{successMsg || lastMessage}</span>
        </div>
      )}

      {(failureMsg || error) && (
        <div className="bg-rose-50 border border-rose-100 text-rose-800 px-5 py-4 rounded-2xl flex items-center gap-3">
          <AlertCircle size={20} className="text-rose-600" />
          <span className="text-sm font-semibold">{failureMsg || error}</span>
        </div>
      )}

      {/* Profile Details & Security Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 p-6 shadow-sm space-y-6">
          <div className="border-b border-gray-100 pb-4">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <User size={20} className="text-indigo-600" />
              <span>Personal Information</span>
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">Edit trainer profile fields</p>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <User size={18} className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    required
                    placeholder="Enter full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Email Address (Read-only)
                </label>
                <div className="relative">
                  <Mail size={18} className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    disabled
                    value={email}
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-100 bg-gray-50 text-gray-400 rounded-xl outline-none cursor-not-allowed"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone size={18} className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="tel"
                    placeholder="Enter phone number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Avatar Image URL
                </label>
                <div className="relative">
                  <Camera size={18} className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="https://example.com/avatar.jpg"
                    value={avatar}
                    onChange={(e) => setAvatar(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-gray-50">
              <button
                type="submit"
                disabled={isUpdatingProfile}
                className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-2xl shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/20 transition-all duration-300 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed text-sm"
              >
                <Save size={18} />
                <span>{isUpdatingProfile ? "Saving..." : "Save Changes"}</span>
              </button>
            </div>
          </form>

          {/* Trainer Profile Read-Only Info */}
          <div className="border-t border-gray-100 pt-6 space-y-4">
            <h3 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
              <Info size={16} className="text-indigo-600" /> Professional Details (Managed by HR/Admin)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 border border-gray-100 rounded-2xl space-y-1">
                <span className="text-[10px] text-gray-400 font-bold block uppercase">Specialization</span>
                <span className="text-xs font-extrabold text-gray-800 flex items-center gap-1.5">
                  <BookOpen size={14} className="text-indigo-500" /> {specialization}
                </span>
              </div>
              <div className="p-4 bg-slate-50 border border-gray-100 rounded-2xl space-y-1">
                <span className="text-[10px] text-gray-400 font-bold block uppercase">Experience</span>
                <span className="text-xs font-extrabold text-gray-800 flex items-center gap-1.5">
                  <Briefcase size={14} className="text-indigo-500" /> {experience} Years
                </span>
              </div>
              <div className="p-4 bg-slate-50 border border-gray-100 rounded-2xl space-y-1 md:col-span-2">
                <span className="text-[10px] text-gray-400 font-bold block uppercase">Qualification</span>
                <span className="text-xs font-semibold text-gray-800">
                  {qualification}
                </span>
              </div>
              <div className="p-4 bg-slate-50 border border-gray-100 rounded-2xl space-y-1 md:col-span-2">
                <span className="text-[10px] text-gray-400 font-bold block uppercase">Professional Bio</span>
                <p className="text-xs text-gray-600 leading-relaxed font-medium">
                  {bio}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Security / Password Card */}
        <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm space-y-6">
          <div className="border-b border-gray-100 pb-4">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Lock size={20} className="text-indigo-600" />
              <span>Security Settings</span>
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">Manage password credentials</p>
          </div>

          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Current Password
              </label>
              <div className="relative">
                <Key size={18} className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                New Password
              </label>
              <div className="relative">
                <Lock size={18} className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="password"
                  required
                  minLength={8}
                  placeholder="Minimum 8 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock size={18} className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="password"
                  required
                  minLength={8}
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isUpdatingPassword}
              className="w-full py-2.5 bg-gradient-to-r from-slate-800 to-slate-900 hover:from-slate-900 hover:to-black text-white font-semibold rounded-2xl shadow-lg transition duration-300 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed text-sm flex items-center justify-center gap-2"
            >
              <Key size={16} />
              <span>{isUpdatingPassword ? "Updating..." : "Change Password"}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
