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

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import batchService from "@/services/batch.service";

export default function TrainerBatchesPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [batches, setBatches] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchBatches();
  }, []);

  const fetchBatches = async () => {
    setIsLoading(true);
    try {
      const response = await batchService.getAllBatches(1, 100);
      if (response && response.success) {
        // response.data can be an array of batches directly, or wrapped as response.data.batches
        const batchesData = Array.isArray(response.data)
          ? response.data
          : response.data?.batches || [];
        setBatches(batchesData);
      }
    } catch (err) {
      setError("Failed to fetch batches from server");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredBatches = batches.filter((batch) => {
    const matchesSearch =
      (batch.course?.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (batch.batchCode || "").toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      filterStatus === "All" || batch.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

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
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg flex items-center justify-between">
          <span>{error}</span>
        </div>
      )}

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
              placeholder="Search by course name or batch code..."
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
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredBatches.map((batch) => (
            <div
              key={batch.id}
              onClick={() => router.push(`/trainer/batches/${batch.id}`)}
              className="card hover:shadow-lg transition-all duration-200 cursor-pointer border border-gray-200 bg-white p-5 rounded-lg"
            >
              {/* Batch Header */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {batch.course?.name || "No Course"}
                    </h3>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(batch.status)}`}
                    >
                      {batch.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1 font-mono">{batch.batchCode}</p>
                </div>
              </div>

              {/* Instructor */}
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                  <Award size={16} className="text-indigo-600" />
                </div>
                <span className="text-sm text-gray-700">{batch.trainer?.fullName || "Unassigned"}</span>
              </div>

              {/* Schedule */}
              <div className="flex items-center gap-2 mb-4 text-sm text-gray-605">
                <Calendar size={16} />
                <span>{batch.daysOfWeek} - {batch.timing || "N/A"}</span>
              </div>

              {/* Student Count */}
              <div className="flex items-center gap-2 mb-4">
                <Users size={16} className="text-gray-500" />
                <span className="text-sm font-medium text-gray-700">
                  {batch._count?.enrollments || 0} Students Enrolled
                </span>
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
      )}

      {/* Empty State */}
      {!isLoading && filteredBatches.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
            <Users size={32} className="text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No batches found
          </h3>
          <p className="text-gray-600 mb-6">
            Try adjusting your search or filters
          </p>
        </div>
      )}
    </div>
  );
}
