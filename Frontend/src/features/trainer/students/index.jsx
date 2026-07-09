"use client";

import React, { useState, useEffect } from "react";
import {
  Users,
  Search,
  BookOpen,
  Mail,
  Phone,
  Calendar,
  Sparkles,
  ChevronRight,
  TrendingUp,
  UserCheck
} from "lucide-react";
import useAuthStore from "@/store/authStore";
import useBatchStore from "@/store/batchStore";
import batchService from "@/services/batch.service";

export default function TrainerStudentsPage() {
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBatchId, setSelectedBatchId] = useState("");
  const [batchesList, setBatchesList] = useState([]);
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const { user } = useAuthStore();
  const { fetchBatchesByTrainer } = useBatchStore();

  useEffect(() => {
    setMounted(true);
    const loadBatches = async () => {
      try {
        const trainerId = user?.trainerProfileId || user?.id;
        let list = [];
        if (trainerId) {
          list = await fetchBatchesByTrainer(trainerId);
        }
        
        // Fallback to all system batches if trainer-specific is empty
        if (!list || list.length === 0) {
          const res = await batchService.getAllBatches(1, 50);
          list = res.data || [];
        }

        setBatchesList(list);
        if (list && list.length > 0) {
          setSelectedBatchId(list[0].id);
        }
      } catch (err) {
        console.error("Failed to load batches", err);
      }
    };
    loadBatches();
  }, [user]);

  useEffect(() => {
    if (!selectedBatchId) {
      setStudents([]);
      return;
    }
    const loadStudentsData = async () => {
      setIsLoading(true);
      try {
        const res = await batchService.getBatchById(selectedBatchId);
        console.log("TrainerStudentsPage: getBatchById raw res =", res);
        
        // Resolve the actual batch object (details)
        // If res has a nested data property, inspect it
        const details = res?.data || res;
        console.log("TrainerStudentsPage: resolved details =", details);
        console.log("TrainerStudentsPage: details.enrollments =", details?.enrollments);

        if (details && details.enrollments) {
          const batchStudents = details.enrollments.map(e => ({
            ...e.student,
            batchName: details.name,
            batchId: details.id,
            enrollmentDate: e.enrollmentDate
          })).filter(Boolean);
          console.log("TrainerStudentsPage: batchStudents =", batchStudents);
          setStudents(batchStudents);
        } else {
          // If details has another nested data (e.g. details.data.enrollments)
          const nestedDetails = details?.data;
          console.log("TrainerStudentsPage: trying nestedDetails =", nestedDetails);
          if (nestedDetails && nestedDetails.enrollments) {
            const batchStudents = nestedDetails.enrollments.map(e => ({
              ...e.student,
              batchName: nestedDetails.name,
              batchId: nestedDetails.id,
              enrollmentDate: e.enrollmentDate
            })).filter(Boolean);
            console.log("TrainerStudentsPage: batchStudents (nested) =", batchStudents);
            setStudents(batchStudents);
          } else {
            setStudents([]);
          }
        }
      } catch (err) {
        console.error("Failed to load students for batch", err);
        setStudents([]);
      } finally {
        setIsLoading(false);
      }
    };
    loadStudentsData();
  }, [selectedBatchId]);

  if (!mounted) return null;

  const filteredStudents = students.filter(s => {
    const matchesSearch = s.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.studentId?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="space-y-8 pb-12 bg-gray-55/50 min-h-screen text-gray-800 antialiased">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-100/60 via-purple-100/40 to-pink-100/50 p-6 md:p-8 border border-white/60 shadow-sm backdrop-blur-md">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 text-[10px] font-bold text-indigo-600 border border-indigo-100/40 shadow-sm uppercase tracking-wider mb-3.5">
              <Users size={11} className="animate-pulse" />
              My Students Roster
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight leading-tight">
              Class Cohorts & Students
            </h1>
            <p className="mt-2 text-xs md:text-sm font-semibold text-gray-600 leading-relaxed">
              Monitor, filter, and view details of all students enrolled in your allocated training batches.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            {/* Batch Filter Dropdown */}
            <select
              value={selectedBatchId}
              onChange={(e) => setSelectedBatchId(e.target.value)}
              className="px-4 py-2.5 text-xs font-semibold rounded-2xl bg-white/80 border border-white/80 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-sm transition bg-white"
            >
              <option value="" disabled>Select Batch</option>
              {batchesList.map(b => (
                <option key={b.id} value={b.id}>{b.name || b.batchCode}</option>
              ))}
            </select>

            {/* Quick Search */}
            <div className="relative w-full sm:w-64">
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-450" />
              <input
                type="text"
                placeholder="Search name, email, ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 text-xs font-semibold rounded-2xl bg-white/80 border border-white/80 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-sm focus:bg-white transition"
              />
            </div>
          </div>
        </div>

        {/* Abstract decoration blobs */}
        <div className="absolute right-0 top-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-purple-200/20 blur-3xl" />
      </div>

      {/* Main Content Grid */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs font-bold text-gray-500">Loading student cohorts...</p>
        </div>
      ) : (
        <div className="bg-white/80 backdrop-blur-md border border-gray-150 rounded-3xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-sm font-extrabold text-gray-900">Enrolled Students List</h3>
              <p className="text-[10px] text-gray-400 font-semibold mt-1">
                Showing {filteredStudents.length} of {students.length} total students.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 text-[10px] text-gray-400 font-black uppercase tracking-wider">
                  <th className="pb-3 pl-2">Student ID</th>
                  <th className="pb-3">Full Name</th>
                  <th className="pb-3">Batch Info</th>
                  <th className="pb-3">Contact Details</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 pr-2 text-right">Joining Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredStudents.length > 0 ? (
                  filteredStudents.map((st) => (
                    <tr key={st.id} className="hover:bg-gray-55/40 transition duration-200">
                      <td className="py-4 pl-2 text-xs font-black text-indigo-600">{st.studentId}</td>
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-xs font-black text-indigo-600 border border-indigo-100">
                            {st.fullName?.charAt(0) || "S"}
                          </div>
                          <div>
                            <span className="text-xs font-bold text-gray-900 block">{st.fullName}</span>
                            <span className="text-[10px] text-gray-400 font-semibold block">{st.college || "No College Info"}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4">
                        <span className="px-2 py-0.5 rounded bg-purple-50 text-[9px] font-black text-purple-600 border border-purple-100">
                          {st.batchName || "N/A"}
                        </span>
                      </td>
                      <td className="py-4">
                        <div className="space-y-1">
                          <span className="text-xs font-semibold text-gray-650 flex items-center gap-1.5">
                            <Mail size={12} className="text-gray-400" />
                            {st.email}
                          </span>
                          <span className="text-[10px] text-gray-450 flex items-center gap-1.5">
                            <Phone size={12} className="text-gray-400" />
                            {st.phone || "N/A"}
                          </span>
                        </div>
                      </td>
                      <td className="py-4">
                        <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border ${
                          st.status === "Active" 
                            ? "bg-emerald-50 border-emerald-100 text-emerald-600"
                            : "bg-amber-50 border-amber-100 text-amber-600"
                        }`}>
                          {st.status || "Active"}
                        </span>
                      </td>
                      <td className="py-4 pr-2 text-right text-xs font-semibold text-gray-500">
                        {st.joiningDate ? new Date(st.joiningDate).toLocaleDateString() : "N/A"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="py-12 text-center text-xs text-gray-400 font-semibold">
                      No students found matching filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
