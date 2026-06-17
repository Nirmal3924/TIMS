"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle,
  Clock,
  AlertCircle,
  RefreshCw,
  Search,
  Filter,
  X,
  Eye,
  TrendingUp,
  IndianRupee,
  Calendar,
} from "lucide-react";
import useFeeStore from "@/store/feeStore";
import AnalyticsCard from "@/components/dashboard/AnalyticsCard";

// Mock data for demo
const mockFees = [
  {
    id: "1",
    studentId: "1",
    feeType: "Tuition Fee",
    amount: 15000,
    paidAmount: 15000,
    remainingAmount: 0,
    dueDate: "2024-06-01",
    paidDate: "2024-05-28",
    status: "PAID",
    description: "Q2 2024 Tuition Fee",
  },
  {
    id: "2",
    studentId: "1",
    feeType: "Lab Fee",
    amount: 5000,
    paidAmount: 2500,
    remainingAmount: 2500,
    dueDate: "2024-06-15",
    status: "PARTIAL",
    description: "Computer Lab Fee",
  },
  {
    id: "3",
    studentId: "1",
    feeType: "Exam Fee",
    amount: 3000,
    paidAmount: 0,
    remainingAmount: 3000,
    dueDate: "2024-07-01",
    status: "PENDING",
    description: "Mid Semester Exam Fee",
  },
  {
    id: "4",
    studentId: "1",
    feeType: "Library Fee",
    amount: 1000,
    paidAmount: 0,
    remainingAmount: 1000,
    dueDate: "2024-05-15",
    status: "OVERDUE",
    description: "Annual Library Fee",
  },
];

export default function StudentFeesPage() {
  // ============================================
  // LOCAL STATE
  // ============================================

  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState("All");

  // ============================================
  // STORE STATE & ACTIONS
  // ============================================

  const {
    fees,
    stats,
    isLoading,
    error,
    setFees,
    openViewModal,
    closeViewModal,
    viewingFee,
    setViewingFee,
    clearError,
  } = useFeeStore();

  // ============================================
  // LIFECYCLE
  // ============================================

  useEffect(() => {
    // Load mock data for demo
    setFees(mockFees);
  }, [setFees]);

  // ============================================
  // HELPERS
  // ============================================

  const getStatusColor = (status) => {
    const colors = {
      PAID: "bg-emerald-100 text-emerald-800 border-emerald-300",
      PENDING: "bg-gray-100 text-gray-800 border-gray-300",
      OVERDUE: "bg-red-100 text-red-800 border-red-300",
      PARTIAL: "bg-amber-100 text-amber-800 border-amber-300",
    };
    return colors[status] || colors.PENDING;
  };

  const getStatusIcon = (status) => {
    const icons = {
      PAID: <CheckCircle size={16} />,
      PENDING: <Clock size={16} />,
      OVERDUE: <AlertCircle size={16} />,
      PARTIAL: <Clock size={16} />,
    };
    return icons[status] || null;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount);
  };

  // Filter fees based on search and status
  const filteredFees = fees.filter((fee) => {
    const matchesSearch =
      !searchQuery ||
      fee.feeType.toLowerCase().includes(searchQuery.toLowerCase()) ||
      fee.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      selectedFilter === "All" || fee.status === selectedFilter;
    return matchesSearch && matchesStatus;
  });

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Fees</h1>
          <p className="text-gray-600 mt-1">
            Track your fee installments and pending payments
          </p>
        </div>
        <button
          onClick={() => setFees(mockFees)}
          className="btn-secondary flex items-center gap-2"
        >
          <RefreshCw size={18} />
          Refresh
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
          <button
            onClick={clearError}
            className="text-red-600 hover:text-red-800"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <AnalyticsCard
          title="Total Fee"
          value={formatCurrency(stats.totalAmount)}
          icon={<IndianRupee size={28} />}
          color="blue"
        />

        <AnalyticsCard
          title="Total Paid"
          value={formatCurrency(stats.totalPaidAmount)}
          icon={<CheckCircle size={28} />}
          color="green"
        />

        <AnalyticsCard
          title="Outstanding"
          value={formatCurrency(stats.outstandingAmount)}
          icon={<AlertCircle size={28} />}
          color="red"
        />

        <AnalyticsCard
          title="Collection Rate"
          value={`${stats.collectionRate}%`}
          icon={<TrendingUp size={28} />}
          color="purple"
        />
      </div>

      {/* Summary Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
          <p className="text-sm text-emerald-700 mb-1">Paid Installments</p>
          <p className="text-2xl font-bold text-emerald-900">
            {stats.totalPaidFees}
          </p>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <p className="text-sm text-amber-700 mb-1">Partial Payments</p>
          <p className="text-2xl font-bold text-amber-900">
            {stats.totalPartialFees}
          </p>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-sm text-red-700 mb-1">Overdue</p>
          <p className="text-2xl font-bold text-red-900">
            {stats.totalOverdueFees}
          </p>
        </div>
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <p className="text-sm text-gray-700 mb-1">Pending</p>
          <p className="text-2xl font-bold text-gray-900">
            {stats.totalPendingFees}
          </p>
        </div>
      </div>

      {/* Search & Filter Bar */}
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
              placeholder="Search by fee type or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field pl-10"
            />

            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 transform -translate-y-1/2"
              >
                <X size={18} className="text-gray-400 hover:text-gray-600" />
              </button>
            )}
          </div>

          {/* Filter Toggle */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="btn-secondary flex items-center gap-2"
            >
              <Filter size={18} />
              Filter
            </button>
          </div>
        </div>

        {/* Filter Options */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex flex-wrap gap-2">
              {["All", "PAID", "PARTIAL", "PENDING", "OVERDUE"].map(
                (status) => (
                  <button
                    key={status}
                    onClick={() => setSelectedFilter(status)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      selectedFilter === status
                        ? "bg-blue-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {status === "All" ? "All" : status.replace("_", " ")}
                  </button>
                ),
              )}
            </div>
          </div>
        )}
      </div>

      {/* Fees Table */}
      <div className="card">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : filteredFees.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No fee records found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Fee Type
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Description
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">
                    Amount
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">
                    Paid
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">
                    Remaining
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Due Date
                  </th>
                  <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">
                    Status
                  </th>
                  <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredFees.map((fee) => (
                  <tr
                    key={fee.id}
                    className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <p className="font-medium text-gray-900">{fee.feeType}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-sm text-gray-600">{fee.description}</p>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <p className="text-sm font-medium text-gray-900">
                        {formatCurrency(fee.amount)}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <p className="text-sm font-medium text-emerald-700">
                        {formatCurrency(fee.paidAmount)}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <p
                        className={`text-sm font-medium ${
                          fee.remainingAmount > 0
                            ? "text-red-700"
                            : "text-gray-600"
                        }`}
                      >
                        {formatCurrency(fee.remainingAmount)}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-gray-500" />
                        <p className="text-sm text-gray-700">
                          {formatDate(fee.dueDate)}
                        </p>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex justify-center">
                        <span
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(fee.status)}`}
                        >
                          {getStatusIcon(fee.status)}
                          {fee.status.replace("_", " ")}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex justify-center">
                        <button
                          className="p-2 hover:bg-blue-50 rounded-lg transition-colors"
                          onClick={() => {
                            setViewingFee(fee);
                            openViewModal();
                          }}
                          title="View Details"
                        >
                          <Eye size={18} className="text-blue-600" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* View Fee Details Modal */}
      {viewingFee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black bg-opacity-50"
            onClick={closeViewModal}
          />

          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">Fee Details</h2>
              <button
                type="button"
                onClick={closeViewModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={24} className="text-gray-500" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
              {/* Status Badge */}
              <div className="flex justify-start">
                <span
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(viewingFee.status)}`}
                >
                  {getStatusIcon(viewingFee.status)}
                  {viewingFee.status.replace("_", " ")}
                </span>
              </div>

              {/* Fee Type & Description */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {viewingFee.feeType}
                </h3>
                <p className="text-gray-600 mt-1">{viewingFee.description}</p>
              </div>

              {/* Amount Details */}
              <div className="bg-gray-50 rounded-lg p-4 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Total Amount</p>
                  <p className="text-xl font-bold text-gray-900">
                    {formatCurrency(viewingFee.amount)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Paid Amount</p>
                  <p className="text-xl font-bold text-emerald-700">
                    {formatCurrency(viewingFee.paidAmount)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Remaining Amount</p>
                  <p
                    className={`text-xl font-bold ${
                      viewingFee.remainingAmount > 0
                        ? "text-red-700"
                        : "text-gray-600"
                    }`}
                  >
                    {formatCurrency(viewingFee.remainingAmount)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Due Date</p>
                  <p className="text-xl font-bold text-gray-900">
                    {formatDate(viewingFee.dueDate)}
                  </p>
                </div>
              </div>

              {/* Paid Date */}
              {viewingFee.paidDate && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <CheckCircle size={16} className="text-emerald-600" />
                  <span>Paid on {formatDate(viewingFee.paidDate)}</span>
                </div>
              )}

              {/* Progress Bar */}
              {viewingFee.amount > 0 && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Payment Progress</span>
                    <span>
                      {Math.round(
                        (viewingFee.paidAmount / viewingFee.amount) * 100,
                      )}
                      %
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div
                      className="h-full bg-blue-600 transition-all duration-300"
                      style={{
                        width: `${Math.min(100, Math.round((viewingFee.paidAmount / viewingFee.amount) * 100))}%`,
                      }}
                    ></div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-200">
              <button onClick={closeViewModal} className="btn-primary w-full">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
