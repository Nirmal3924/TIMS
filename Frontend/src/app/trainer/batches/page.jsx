"use client";

import { useState } from "react";
import {
  Search,
  Filter,
  Plus,
  MoreHorizontal,
  Users,
  Calendar,
  Clock,
  Award,
  CheckCircle2,
  XCircle,
} from "lucide-react";

// Mock data for batches
const mockBatches = [
  {
    id: 1,
    batchCode: "FSWD-2024-B01",
    course: "Full Stack Web Development",
    totalStudents: 32,
    presentToday: 28,
    absentToday: 3,
    lateToday: 1,
    startDate: "2024-01-15",
    endDate: "2024-07-15",
    status: "Active",
    instructor: "Rajesh Kumar",
    schedule: "Mon, Wed, Fri - 10:00 AM to 12:00 PM",
  },
  {
    id: 2,
    batchCode: "DSA-2024-B02",
    course: "Data Structures & Algorithms",
    totalStudents: 25,
    presentToday: 22,
    absentToday: 2,
    lateToday: 1,
    startDate: "2024-02-01",
    endDate: "2024-08-01",
    status: "Active",
    instructor: "Priya Sharma",
    schedule: "Tue, Thu - 2:00 PM to 4:00 PM",
  },
  {
    id: 3,
    batchCode: "UIUX-2023-B03",
    course: "UI/UX Design",
    totalStudents: 18,
    presentToday: 16,
    absentToday: 2,
    lateToday: 0,
    startDate: "2023-11-10",
    endDate: "2024-05-10",
    status: "Completed",
    instructor: "Anita Desai",
    schedule: "Mon, Wed, Fri - 6:00 PM to 8:00 PM",
  },
  {
    id: 4,
    batchCode: "ML-2024-B04",
    course: "Machine Learning",
    totalStudents: 20,
    presentToday: 19,
    absentToday: 1,
    lateToday: 0,
    startDate: "2024-03-01",
    endDate: "2024-09-01",
    status: "Active",
    instructor: "Vikram Singh",
    schedule: "Mon, Tue, Wed - 11:00 AM to 1:00 PM",
  },
];

export default function TrainerBatchesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [batches, setBatches] = useState(mockBatches);

  const filteredBatches = batches.filter((batch) => {
    const matchesSearch =
      batch.course.toLowerCase().includes(searchQuery.toLowerCase()) ||
      batch.batchCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      batch.instructor.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      filterStatus === "All" || batch.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const getAttendancePercentage = (batch) => {
    if (batch.totalStudents === 0) return 0;
    return Math.round((batch.presentToday / batch.totalStudents) * 100);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Active":
        return "bg-emerald-100 text-emerald-800 border-emerald-300";
      case "Completed":
        return "bg-blue-100 text-blue-800 border-blue-300";
      case "Paused":
        return "bg-amber-100 text-amber-800 border-amber-300";
      default:
        return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Batches</h1>
          <p className="text-gray-600 mt-1">Manage and monitor your batches</p>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <Plus size={20} />
          Create Batch
        </button>
      </div>

      {/* Search & Filter */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search
              size={20}
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              placeholder="Search by course, batch code or instructor..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field pl-10"
            />

            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 transform -translate-y-1/2"
              >
                <XCircle
                  size={18}
                  className="text-gray-400 hover:text-gray-600"
                />
              </button>
            )}
          </div>

          {/* Filter */}
          <div className="flex items-center gap-2">
            <Filter size={20} className="text-gray-500" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="input-field"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Completed">Completed</option>
              <option value="Paused">Paused</option>
            </select>
          </div>
        </div>
      </div>

      {/* Batches Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredBatches.map((batch) => (
          <div
            key={batch.id}
            className="card hover:shadow-lg transition-all duration-200"
          >
            {/* Batch Header */}
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {batch.course}
                  </h3>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(batch.status)}`}
                  >
                    {batch.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mt-1">{batch.batchCode}</p>
              </div>
              <button className="p-1 hover:bg-gray-100 rounded-lg">
                <MoreHorizontal size={20} className="text-gray-500" />
              </button>
            </div>

            {/* Instructor */}
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                <Award size={16} className="text-indigo-600" />
              </div>
              <span className="text-sm text-gray-700">{batch.instructor}</span>
            </div>

            {/* Schedule */}
            <div className="flex items-center gap-2 mb-4 text-sm text-gray-600">
              <Calendar size={16} />
              <span>{batch.schedule}</span>
            </div>

            {/* Attendance Summary */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Users size={16} className="text-gray-500" />
                  <span className="text-sm font-medium text-gray-700">
                    {batch.presentToday} / {batch.totalStudents} Present Today
                  </span>
                </div>
                <span className="text-sm font-semibold text-emerald-600">
                  {getAttendancePercentage(batch)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-emerald-400 to-emerald-600 h-2 rounded-full"
                  style={{ width: `${getAttendancePercentage(batch)}%` }}
                />
              </div>
              <div className="flex items-center gap-4 mt-2 text-xs text-gray-600">
                <div className="flex items-center gap-1">
                  <CheckCircle2 size={14} className="text-emerald-600" />
                  <span>{batch.presentToday} Present</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock size={14} className="text-amber-600" />
                  <span>{batch.lateToday} Late</span>
                </div>
                <div className="flex items-center gap-1">
                  <XCircle size={14} className="text-red-600" />
                  <span>{batch.absentToday} Absent</span>
                </div>
              </div>
            </div>

            {/* Duration */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <div className="text-sm text-gray-600">
                {new Date(batch.startDate).toLocaleDateString("en-IN")} -{" "}
                {new Date(batch.endDate).toLocaleDateString("en-IN")}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredBatches.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
            <Users size={32} className="text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No batches found
          </h3>
          <p className="text-gray-600 mb-6">
            {searchQuery || filterStatus !== "All"
              ? "Try adjusting your search or filters"
              : "Get started by creating your first batch"}
          </p>
          {!searchQuery && filterStatus === "All" && (
            <button className="btn-primary inline-flex items-center gap-2">
              <Plus size={20} />
              Create Batch
            </button>
          )}
        </div>
      )}
    </div>
  );
}
