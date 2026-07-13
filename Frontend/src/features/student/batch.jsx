"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  Calendar,
  Clock,
  MapPin,
  User,
  Mail,
  Phone,
  BookOpen,
  AlertCircle,
  ShieldAlert,
  Users,
  Inbox
} from "lucide-react";
import api from "@/services/api";

export default function StudentBatchPage() {
  const router = useRouter();
  const [batchData, setBatchData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isEmpty, setIsEmpty] = useState(false);

  useEffect(() => {
    const fetchBatchDetails = async () => {
      try {
        setLoading(true);
        setError("");
        setIsEmpty(false);

        const response = await api.get("/students/my-batch");
        if (response.data?.success && response.data?.data) {
          setBatchData(response.data.data);
        } else {
          setIsEmpty(true);
        }
      } catch (err) {
        console.error("Failed to load batch details:", err);
        const status = err.response?.status;
        const errType = err.type;
        
        if (status === 404 || errType === "NOT_FOUND_ERROR") {
          setIsEmpty(true);
        } else if (status === 401 || errType === "AUTH_ERROR") {
          setError("Session expired. Please log in again.");
        } else if (status === 403 || errType === "FORBIDDEN_ERROR") {
          setError("Access denied: You do not have permission to access this batch information.");
        } else if (status === 500 || errType === "SERVER_ERROR") {
          setError("Internal server error on the backend. Please try again later.");
        } else {
          setError(err.message || "Failed to load batch details. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchBatchDetails();
  }, []);

  // Loading State
  if (loading) {
    return (
      <div className="max-w-5xl mx-auto space-y-8 pb-12 text-gray-800 antialiased text-left animate-pulse">
        {/* Header Skeleton */}
        <div className="space-y-2">
          <div className="h-7 w-48 bg-gray-200 rounded-lg"></div>
          <div className="h-4 w-96 bg-gray-200 rounded-lg"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Batch Card Skeleton */}
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white border border-gray-100 rounded-[32px] p-6 h-64"></div>
            <div className="bg-white border border-gray-100 rounded-[32px] p-6 h-40"></div>
          </div>
          {/* Trainer Card Skeleton */}
          <div className="bg-white border border-gray-100 rounded-[32px] p-6 h-96"></div>
        </div>
      </div>
    );
  }

  // Error State
  if (error) {
    const isForbidden = error.includes("403");
    return (
      <div className="max-w-4xl mx-auto mt-12 p-8 bg-white border border-red-100 rounded-[32px] shadow-sm flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-4">
          {isForbidden ? (
            <ShieldAlert size={32} className="stroke-[1.5]" />
          ) : (
            <AlertCircle size={32} className="stroke-[1.5]" />
          )}
        </div>
        <h3 className="text-base font-bold text-gray-900 mb-2">Error Occurred</h3>
        <p className="text-xs text-gray-500 max-w-md leading-relaxed mb-6">
          {error}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-2xl shadow-lg transition duration-200"
        >
          Try Again
        </button>
      </div>
    );
  }

  // Empty State (No batch assigned)
  if (isEmpty || !batchData) {
    return (
      <div className="max-w-5xl mx-auto space-y-8 pb-12 text-gray-800 antialiased text-left">
        <div className="text-left">
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">My Batch Details</h1>
          <p className="text-xs text-gray-500 font-bold mt-1">View your current batch schedule, trainer, and course milestones.</p>
        </div>

        <div className="bg-white border border-gray-100 p-12 rounded-[32px] shadow-sm flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 bg-yellow-50 text-yellow-500 rounded-full flex items-center justify-center mb-4">
            <Inbox size={32} className="stroke-[1.5]" />
          </div>
          <h3 className="text-base font-bold text-gray-900 mb-2">No Batch Assigned</h3>
          <p className="text-xs text-gray-505 max-w-[280px] leading-relaxed mb-6">
            You have not been assigned to a batch yet.
          </p>
        </div>
      </div>
    );
  }

  const { batch, course, trainer } = batchData;

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12 text-gray-800 antialiased text-left">
      
      {/* Header */}
      <div className="text-left">
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">My Batch Details</h1>
        <p className="text-xs text-gray-500 font-bold mt-1">View your current batch schedule, trainer, and course milestones.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Batch & Course Section */}
        <div className="md:col-span-2 space-y-6">
          
          {/* Batch Detail Card */}
          <div className="bg-white border border-gray-100 rounded-[32px] p-6 shadow-sm relative overflow-hidden group">
            {/* Header / Badges */}
            <div className="flex justify-between items-start mb-6">
              <div className="space-y-1">
                <span className="text-[10px] bg-indigo-55/60 text-indigo-650 px-2.5 py-1 rounded-full font-black border border-indigo-100/50 uppercase tracking-wider">
                  {batch.batchCode}
                </span>
                <h2 className="font-extrabold text-lg text-gray-900 mt-2 leading-snug">
                  {batch.name}
                </h2>
                <p className="text-xs text-gray-400 font-bold">{course.name}</p>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-[9px] font-black border uppercase ${
                batch.status === "Active" 
                  ? "bg-emerald-50 text-emerald-600 border-emerald-100" 
                  : "bg-gray-50 text-gray-555 border-gray-200"
              }`}>
                {batch.status}
              </span>
            </div>

            {/* Grid Schedule Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-gray-50 text-left">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400">
                  <Clock size={16} />
                </div>
                <div>
                  <span className="text-[9px] text-gray-400 font-bold block uppercase leading-none">Timing</span>
                  <span className="text-xs font-black text-gray-800 block mt-1.5">{batch.timing || "N/A"}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400">
                  <Calendar size={16} />
                </div>
                <div>
                  <span className="text-[9px] text-gray-400 font-bold block uppercase leading-none">Schedule Days</span>
                  <span className="text-xs font-black text-gray-800 block mt-1.5">{batch.daysOfWeek || "N/A"}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400">
                  <MapPin size={16} />
                </div>
                <div>
                  <span className="text-[9px] text-gray-400 font-bold block uppercase leading-none">Room Location</span>
                  <span className="text-xs font-black text-gray-800 block mt-1.5">{batch.roomNumber || "Online / TBD"}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400">
                  <Users size={16} />
                </div>
                <div>
                  <span className="text-[9px] text-gray-400 font-bold block uppercase leading-none">Batch Strength</span>
                  <span className="text-xs font-black text-gray-800 block mt-1.5">
                    {batch.currentStudents} / {batch.maxStudents} Students
                  </span>
                </div>
              </div>
            </div>

            {/* Dates details */}
            <div className="mt-6 pt-4 border-t border-gray-50 flex gap-6 text-xs text-gray-400 font-bold">
              <span>Start Date: <span className="text-gray-700">{batch.startDate ? new Date(batch.startDate).toLocaleDateString("en-IN") : "TBD"}</span></span>
              <span>End Date: <span className="text-gray-700">{batch.endDate ? new Date(batch.endDate).toLocaleDateString("en-IN") : "TBD"}</span></span>
            </div>
          </div>

          {/* Progress Card */}
          <div className="bg-white border border-gray-100 rounded-[32px] p-6 shadow-sm">
            <h3 className="text-sm font-extrabold text-gray-900 mb-4 flex items-center gap-2">
              <BookOpen size={16} className="text-indigo-500" />
              Course Progress & Status
            </h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center text-xs font-bold text-gray-500">
                <span>Current Progress</span>
                <span className="text-indigo-600">{course.progress}%</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-3">
                <div 
                  className="bg-gradient-to-r from-indigo-500 via-pink-400 to-yellow-400 h-3 rounded-full transition-all duration-500" 
                  style={{ width: `${course.progress}%` }} 
                />
              </div>

              <div className="flex justify-between items-center pt-2 text-xs font-bold text-gray-500">
                <span>Enrollment Status</span>
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-650 border border-indigo-100 text-[10px] uppercase">
                  {course.enrollmentStatus}
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* Trainer Detail Section */}
        <div className="space-y-6">
          {trainer ? (
            <div className="bg-white border border-gray-100 rounded-[32px] p-6 shadow-sm flex flex-col items-center text-center">
              <h3 className="text-sm font-extrabold text-gray-900 mb-6 self-start flex items-center gap-2">
                <User size={16} className="text-pink-500" />
                Your Trainer
              </h3>

              {/* Trainer Profile Photo */}
              <div className="w-24 h-24 rounded-full border-4 border-indigo-50 overflow-hidden mb-4 bg-gray-50 flex items-center justify-center text-indigo-200">
                {trainer.photo ? (
                  <img src={trainer.photo} alt={trainer.fullName} className="w-full h-full object-cover" />
                ) : (
                  <User size={48} className="stroke-[1]" />
                )}
              </div>

              <h4 className="font-extrabold text-base text-gray-900">{trainer.fullName}</h4>
              <p className="text-xs text-indigo-600 font-bold mb-6">{trainer.specialization || "Mentor"}</p>

              {/* Contact Details */}
              <div className="w-full space-y-3 pt-4 border-t border-gray-50 text-left text-xs font-bold text-gray-600">
                <div className="flex items-center gap-3">
                  <Mail size={14} className="text-gray-400" />
                  <span className="truncate">{trainer.email}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone size={14} className="text-gray-400" />
                  <span>{trainer.phone}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-gray-100 rounded-[32px] p-6 shadow-sm flex flex-col items-center justify-center text-center h-48">
              <User size={32} className="text-gray-300 mb-2" />
              <h4 className="font-extrabold text-xs text-gray-600">Trainer Pending Assignment</h4>
              <p className="text-[10px] text-gray-400 mt-1 max-w-[180px]">Your instructor will be assigned to this batch shortly.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
