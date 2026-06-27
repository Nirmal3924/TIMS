"use client";

import React, { useState, useEffect } from "react";
import {
  DollarSign,
  TrendingUp,
  Calendar,
  AlertCircle,
  FileText,
  Search,
  Filter,
  Plus,
  Settings,
  ArrowUpRight,
  Eye,
  CheckCircle,
  XCircle,
  Download,
  Percent,
  Award,
  CreditCard,
  RefreshCw,
  X,
  FileSpreadsheet,
} from "lucide-react";
import useFeeStore from "@/store/feeStore";
import useCourseStore from "@/store/courseStore";
import studentService from "@/services/student.service";
import feeService from "@/services/fee.service";

// Helpers
const getStatusColor = (status) => {
  switch (status) {
    case "PAID":
      return "text-emerald-700 bg-emerald-50 border-emerald-200";
    case "PARTIALLY_PAID":
      return "text-blue-700 bg-blue-50 border-blue-200";
    case "OVERDUE":
      return "text-rose-700 bg-rose-50 border-rose-200";
    case "REFUNDED":
      return "text-purple-700 bg-purple-50 border-purple-200";
    default:
      return "text-slate-600 bg-slate-50 border-slate-200";
  }
};

const formatCurrency = (val) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(val || 0);
};

export default function AdminFeesPage() {
  const {
    structures,
    studentFees,
    payments,
    refundRequests,
    pagination,
    filters,
    stats,
    isLoading,
    isSubmitting,
    error,
    submitError,
    fetchStats,
    fetchStructures,
    fetchStudentFees,
    fetchRefundRequests,
    createStructure,
    updateStructure,
    deleteStructure,
    createStudentFee,
    applyDiscount,
    recordPayment,
    approveRefund,
    rejectRefund,
    createRefundRequest,
    setFilters,
    clearFilters,
    refreshData,
    clearError,
  } = useFeeStore();

  const { courses, fetchCourses } = useCourseStore();

  // Local UI States
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState("records"); // "records" | "structures" | "refunds"
  
  // Modal states
  const [isPayOpen, setIsPayOpen] = useState(false);
  const [isDiscountOpen, setIsDiscountOpen] = useState(false);
  const [isStructureOpen, setIsStructureOpen] = useState(false);
  const [isRefundOpen, setIsRefundOpen] = useState(false);
  const [isRecordAddOpen, setIsRecordAddOpen] = useState(false);

  // Selected Target Records
  const [targetFeeRecord, setTargetFeeRecord] = useState(null);
  const [targetPayment, setTargetPayment] = useState(null);

  // Form States
  const [paymentForm, setPaymentForm] = useState({
    amount: "",
    paymentMethod: "UPI",
    transactionId: "",
    remarks: "",
  });

  const [discountForm, setDiscountForm] = useState({
    discountAmount: 0,
    scholarshipAmount: 0,
  });

  const [structureForm, setStructureForm] = useState({
    courseId: "",
    totalFee: "",
    registrationFee: "",
    installmentAllowed: true,
    numberOfInstallments: 3,
  });

  const [refundForm, setRefundForm] = useState({
    paymentId: "",
    refundAmount: "",
    reason: "",
  });

  const [feeRecordForm, setFeeRecordForm] = useState({
    studentId: "",
    courseId: "",
    discountAmount: 0,
    scholarshipAmount: 0,
  });

  // Students for selection
  const [allStudents, setAllStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(false);

  useEffect(() => {
    setMounted(true);
    refreshData();
    fetchStructures();
    fetchRefundRequests();
    fetchCourses(1);
    loadAllStudents();
  }, []);

  const loadAllStudents = async () => {
    setLoadingStudents(true);
    try {
      const res = await studentService.getAllStudents(1, 100);
      if (res.success) {
        setAllStudents(res.data?.students || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingStudents(false);
    }
  };

  if (!mounted) return null;

  // Handles
  const handleSearchChange = (e) => {
    setFilters({ search: e.target.value });
    fetchStudentFees(1);
  };

  const handleFilterChange = (field, val) => {
    setFilters({ [field]: val });
    fetchStudentFees(1);
  };

  const handleClearFilters = () => {
    clearFilters();
    fetchStudentFees(1);
  };

  // Pay Modal triggers
  const openPayModal = (record) => {
    setTargetFeeRecord(record);
    setPaymentForm({
      amount: record.pendingAmount,
      paymentMethod: "UPI",
      transactionId: "",
      remarks: "",
    });
    setIsPayOpen(true);
  };

  const submitPayment = async (e) => {
    e.preventDefault();
    if (!targetFeeRecord) return;
    try {
      await recordPayment({
        studentId: targetFeeRecord.studentId,
        feeRecordId: targetFeeRecord.id,
        amount: Number(paymentForm.amount),
        paymentMethod: paymentForm.paymentMethod,
        transactionId: paymentForm.transactionId,
        remarks: paymentForm.remarks,
      });
      setIsPayOpen(false);
      alert("Payment recorded successfully!");
    } catch (err) {
      console.error(err);
    }
  };

  // Discount Modal triggers
  const openDiscountModal = (record) => {
    setTargetFeeRecord(record);
    setDiscountForm({
      discountAmount: record.discountAmount,
      scholarshipAmount: record.scholarshipAmount,
    });
    setIsDiscountOpen(true);
  };

  const submitDiscount = async (e) => {
    e.preventDefault();
    if (!targetFeeRecord) return;
    try {
      await applyDiscount(targetFeeRecord.id, {
        discountAmount: Number(discountForm.discountAmount),
        scholarshipAmount: Number(discountForm.scholarshipAmount),
      });
      setIsDiscountOpen(false);
      alert("Dues adjusted successfully!");
    } catch (err) {
      console.error(err);
    }
  };

  // Structure Modal triggers
  const openStructureModal = (struct = null) => {
    if (struct) {
      setStructureForm({
        id: struct.id,
        courseId: struct.courseId,
        totalFee: struct.totalFee,
        registrationFee: struct.registrationFee,
        installmentAllowed: struct.installmentAllowed,
        numberOfInstallments: struct.numberOfInstallments,
      });
    } else {
      setStructureForm({
        courseId: courses[0]?.id || "",
        totalFee: "",
        registrationFee: "",
        installmentAllowed: true,
        numberOfInstallments: 3,
      });
    }
    setIsStructureOpen(true);
  };

  const submitStructure = async (e) => {
    e.preventDefault();
    try {
      if (structureForm.id) {
        await updateStructure(structureForm.id, {
          courseId: structureForm.courseId,
          totalFee: Number(structureForm.totalFee),
          registrationFee: Number(structureForm.registrationFee),
          installmentAllowed: structureForm.installmentAllowed,
          numberOfInstallments: Number(structureForm.numberOfInstallments),
        });
        alert("Fee structure updated!");
      } else {
        await createStructure({
          courseId: structureForm.courseId,
          totalFee: Number(structureForm.totalFee),
          registrationFee: Number(structureForm.registrationFee),
          installmentAllowed: structureForm.installmentAllowed,
          numberOfInstallments: Number(structureForm.numberOfInstallments),
        });
        alert("Fee structure created!");
      }
      setIsStructureOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  // Create record Modal
  const openRecordAddModal = () => {
    setFeeRecordForm({
      studentId: allStudents[0]?.id || "",
      courseId: courses[0]?.id || "",
      discountAmount: 0,
      scholarshipAmount: 0,
    });
    setIsRecordAddOpen(true);
  };

  const submitRecordAdd = async (e) => {
    e.preventDefault();
    // Fetch total fee config for courseId
    const selectedCourseConfig = structures.find(
      (s) => s.courseId === feeRecordForm.courseId
    );
    if (!selectedCourseConfig) {
      alert("Fee structure not defined for the selected course. Please configure it first.");
      return;
    }

    try {
      await createStudentFee({
        studentId: feeRecordForm.studentId,
        courseId: feeRecordForm.courseId,
        totalFee: selectedCourseConfig.totalFee,
        discountAmount: Number(feeRecordForm.discountAmount),
        scholarshipAmount: Number(feeRecordForm.scholarshipAmount),
      });
      setIsRecordAddOpen(false);
      alert("Student invoice record created!");
    } catch (err) {
      console.error(err);
    }
  };

  // Refund Modal triggers
  const openRefundModal = (payment) => {
    setTargetPayment(payment);
    setRefundForm({
      paymentId: payment.id,
      refundAmount: payment.amount,
      reason: "",
    });
    setIsRefundOpen(true);
  };

  const submitRefund = async (e) => {
    e.preventDefault();
    try {
      await createRefundRequest({
        studentId: targetPayment.studentId,
        paymentId: refundForm.paymentId,
        refundAmount: Number(refundForm.refundAmount),
        reason: refundForm.reason,
      });
      setIsRefundOpen(false);
      alert("Refund request submitted to Admin approval!");
    } catch (err) {
      console.error(err);
    }
  };

  const handleDownloadReceipt = async (paymentId) => {
    try {
      const blob = await feeService.downloadReceipt(paymentId);
      feeService.downloadBlob(blob, `receipt-${paymentId}.pdf`);
    } catch (err) {
      alert("Failed to download payment receipt PDF.");
    }
  };

  const handleDownloadReport = async (type) => {
    try {
      const blob = await feeService.downloadReport(type);
      feeService.downloadBlob(blob, `fee-report-${type}-${Date.now()}.csv`);
    } catch (err) {
      alert("Failed to generate report export.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 text-gray-800">
      {/* Header */}
      <div className="px-6 py-8 bg-white/70 backdrop-blur-md border-b border-blue-100">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
              Fee & Payment Center
            </h1>
            <p className="text-sm font-semibold text-gray-600 mt-2">
              Collect fees, structure course rates, assign scholarships, and review refund transactions
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => handleDownloadReport("all")}
              className="px-4 py-2.5 rounded-2xl bg-white border border-gray-200 hover:bg-slate-50 hover:border-slate-300 font-bold text-xs flex items-center gap-1.5 shadow-sm transition"
            >
              <FileSpreadsheet size={16} className="text-emerald-600" /> Export All Payments
            </button>
            <button
              onClick={refreshData}
              className="p-3 rounded-2xl bg-white border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition shadow-sm"
              disabled={isLoading}
            >
              <RefreshCw size={18} className={isLoading ? "animate-spin text-blue-600" : "text-gray-600"} />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-5">
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Collected</span>
            <h3 className="text-xl font-extrabold text-slate-900 mt-2">{formatCurrency(stats.totalCollected)}</h3>
            <span className="text-[10px] text-emerald-500 font-semibold mt-1">Accumulated overall</span>
          </div>
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Today's collection</span>
            <h3 className="text-xl font-extrabold text-slate-900 mt-2">{formatCurrency(stats.todayCollection)}</h3>
            <span className="text-[10px] text-indigo-500 font-semibold mt-1">Recorded today</span>
          </div>
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Monthly collection</span>
            <h3 className="text-xl font-extrabold text-indigo-600 mt-2">{formatCurrency(stats.monthlyCollection)}</h3>
            <span className="text-[10px] text-slate-400 font-semibold mt-1">This calendar month</span>
          </div>
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Outstanding Dues</span>
            <h3 className="text-xl font-extrabold text-rose-600 mt-2">{formatCurrency(stats.pendingFees)}</h3>
            <span className="text-[10px] text-rose-500 font-semibold mt-1">Awaiting payments</span>
          </div>
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Overdue Accounts</span>
            <h3 className="text-xl font-extrabold text-slate-900 mt-2">{stats.overdueFeesCount || 0}</h3>
            <span className="text-[10px] text-red-500 font-semibold mt-1">Passed deadlines</span>
          </div>
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Refund Requests</span>
            <h3 className="text-xl font-extrabold text-slate-900 mt-2">{stats.refundRequestsCount || 0}</h3>
            <span className="text-[10px] text-amber-500 font-semibold mt-1">Pending approval</span>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab("records")}
            className={`py-3 px-6 text-sm font-bold border-b-2 transition ${
              activeTab === "records" ? "border-indigo-600 text-indigo-600" : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            Student Fee Records
          </button>
          <button
            onClick={() => setActiveTab("structures")}
            className={`py-3 px-6 text-sm font-bold border-b-2 transition ${
              activeTab === "structures" ? "border-indigo-600 text-indigo-600" : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            Course Fee Structures
          </button>
          <button
            onClick={() => setActiveTab("refunds")}
            className={`py-3 px-6 text-sm font-bold border-b-2 transition ${
              activeTab === "refunds" ? "border-indigo-600 text-indigo-600" : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            Refund Control Panel
          </button>
        </div>

        {activeTab === "records" && (
          <div className="space-y-6">
            {/* Toolbar */}
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3 flex-1">
                {/* Search */}
                <div className="relative min-w-[240px] flex-1">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="text"
                    placeholder="Search by student name..."
                    value={filters.search}
                    onChange={handleSearchChange}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  />
                </div>

                {/* Course Filter */}
                <select
                  value={filters.courseId}
                  onChange={(e) => handleFilterChange("courseId", e.target.value)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm bg-white"
                >
                  <option value="">All Courses</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>

                {/* Status Filter */}
                <select
                  value={filters.status}
                  onChange={(e) => handleFilterChange("status", e.target.value)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm bg-white"
                >
                  <option value="All">All Statuses</option>
                  <option value="PENDING">Pending</option>
                  <option value="PARTIALLY_PAID">Partially Paid</option>
                  <option value="PAID">Paid</option>
                  <option value="OVERDUE">Overdue</option>
                </select>

                {/* Clear */}
                {(filters.search || filters.courseId || filters.status !== "All") && (
                  <button
                    onClick={handleClearFilters}
                    className="px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-slate-50 text-sm font-semibold transition"
                  >
                    Clear Filters
                  </button>
                )}
              </div>

              <button
                onClick={openRecordAddModal}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-sm transition flex items-center gap-1.5"
              >
                <Plus size={18} /> New Fee Record
              </button>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              {isLoading ? (
                <div className="py-20 text-center text-gray-500">Loading student fees...</div>
              ) : studentFees.length === 0 ? (
                <div className="py-20 text-center text-gray-500">No student fee records found.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-gray-100 bg-slate-50/50">
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Student</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Course</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Total Fee</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Dues Remaining</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {studentFees.map((fee) => (
                        <tr key={fee.id} className="hover:bg-slate-50/30 transition">
                          <td className="px-6 py-4">
                            <p className="font-semibold text-gray-900 text-sm">{fee.student?.fullName}</p>
                            <p className="text-xs text-gray-500 font-medium">ID: {fee.student?.studentId}</p>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-700 font-medium">
                            {fee.course?.name}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900 font-semibold">
                            {formatCurrency(fee.finalFee)}
                            {(fee.discountAmount > 0 || fee.scholarshipAmount > 0) && (
                              <p className="text-[10px] text-emerald-600 font-medium">
                                -{formatCurrency(fee.discountAmount + fee.scholarshipAmount)} Discount
                              </p>
                            )}
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-900 font-semibold">
                            {formatCurrency(fee.pendingAmount)}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-bold border ${getStatusColor(fee.status)}`}>
                              {fee.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex justify-end gap-1.5">
                              {fee.pendingAmount > 0 && (
                                <>
                                  <button
                                    onClick={() => openPayModal(fee)}
                                    className="px-2.5 py-1 text-[11px] font-bold bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition flex items-center gap-0.5"
                                  >
                                    <CreditCard size={12} /> Collect
                                  </button>
                                  <button
                                    onClick={() => openDiscountModal(fee)}
                                    className="px-2.5 py-1 text-[11px] font-bold bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 transition flex items-center gap-0.5"
                                  >
                                    <Percent size={12} /> Adjust
                                  </button>
                                </>
                              )}
                              {fee.payments?.length > 0 && (
                                <button
                                  onClick={() => openRefundModal(fee.payments[0])}
                                  className="px-2.5 py-1 text-[11px] font-bold bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-100 transition flex items-center gap-0.5"
                                >
                                  <XCircle size={12} /> Refund
                                </button>
                              )}
                              {fee.payments?.map((payment) => (
                                <button
                                  key={payment.id}
                                  onClick={() => handleDownloadReceipt(payment.id)}
                                  className="p-1.5 text-gray-500 hover:text-indigo-600 rounded-lg"
                                  title={`Receipt ${payment.receiptNumber}`}
                                >
                                  <Download size={14} />
                                </button>
                              ))}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Paginate */}
              {pagination.totalPages > 1 && (
                <div className="px-6 py-4 border-t border-gray-100 flex justify-between items-center bg-slate-50/50">
                  <span className="text-xs font-bold text-gray-500">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => fetchStudentFees(pagination.page - 1)}
                      disabled={pagination.page === 1}
                      className="px-3 py-1 text-xs font-bold bg-white border border-gray-200 rounded-lg hover:bg-slate-50 disabled:opacity-50"
                    >
                      Prev
                    </button>
                    <button
                      onClick={() => fetchStudentFees(pagination.page + 1)}
                      disabled={pagination.page === pagination.totalPages}
                      className="px-3 py-1 text-xs font-bold bg-white border border-gray-200 rounded-lg hover:bg-slate-50 disabled:opacity-50"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "structures" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-800">Course Pricing Mappings</h3>
              <button
                onClick={() => openStructureModal()}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm transition flex items-center gap-1"
              >
                <Plus size={16} /> Create Structure
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {structures.map((struct) => (
                <div key={struct.id} className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm space-y-4 hover:shadow-md transition">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-extrabold text-gray-900 text-md">{struct.course?.name}</h4>
                      <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">{struct.course?.code}</p>
                    </div>
                    <button
                      onClick={() => openStructureModal(struct)}
                      className="p-1.5 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                    >
                      <Settings size={16} />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-xs font-medium text-gray-600 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                    <div>
                      <span className="text-[10px] text-gray-400 block uppercase">Total Tuition</span>
                      <span className="font-bold text-gray-900 text-sm">{formatCurrency(struct.totalFee)}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-400 block uppercase">Registration</span>
                      <span className="font-bold text-gray-900 text-sm">{formatCurrency(struct.registrationFee)}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-[10px] text-gray-400 block uppercase">Installments Plan</span>
                      <span className="font-bold text-slate-800">
                         {struct.installmentAllowed ? `Allowed • ${struct.numberOfInstallments} payments` : "Not Allowed"}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "refunds" && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-slate-800">Refund Approval Queue</h3>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              {refundRequests.length === 0 ? (
                <div className="py-20 text-center text-gray-500">No refund requests in queue.</div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-100 bg-slate-50/50">
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Student</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Refund Amount</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Reason</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {refundRequests.map((req) => (
                      <tr key={req.id} className="hover:bg-slate-50/30 transition">
                        <td className="px-6 py-4">
                          <p className="font-semibold text-gray-900 text-sm">{req.student?.fullName}</p>
                          <p className="text-xs text-gray-500 font-medium">ID: {req.student?.studentId}</p>
                        </td>
                        <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                          {formatCurrency(req.refundAmount)}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600 max-w-[240px] truncate" title={req.reason}>
                          {req.reason}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                            req.status === "APPROVED" ? "text-emerald-700 bg-emerald-50 border-emerald-200" :
                            req.status === "REJECTED" ? "text-rose-700 bg-rose-50 border-rose-200" : "text-amber-700 bg-amber-50 border-amber-200"
                          }`}>
                            {req.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          {req.status === "PENDING" && (
                            <div className="flex justify-end gap-1.5">
                              <button
                                onClick={async () => {
                                  if (confirm("Approve and record this refund?")) {
                                    await approveRefund(req.id);
                                    alert("Refund approved!");
                                  }
                                }}
                                className="px-2.5 py-1 text-[11px] font-bold bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 transition"
                              >
                                Approve
                              </button>
                              <button
                                onClick={async () => {
                                  if (confirm("Reject this refund request?")) {
                                    await rejectRefund(req.id);
                                    alert("Refund request rejected.");
                                  }
                                }}
                                className="px-2.5 py-1 text-[11px] font-bold bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-100 transition"
                              >
                                Reject
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Collect Payment Modal */}
      {isPayOpen && targetFeeRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <form onSubmit={submitPayment} className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900">Record Fee Collection</h3>
              <button type="button" onClick={() => setIsPayOpen(false)} className="p-1 hover:bg-slate-100 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-xs font-semibold text-gray-600 space-y-1.5">
              <div className="flex justify-between"><span>Student:</span><span className="text-slate-900">{targetFeeRecord.student?.fullName}</span></div>
              <div className="flex justify-between"><span>Course:</span><span className="text-slate-900">{targetFeeRecord.course?.name}</span></div>
              <div className="flex justify-between"><span>Outstanding Balance:</span><span className="text-rose-600 font-bold">{formatCurrency(targetFeeRecord.pendingAmount)}</span></div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase">Payment Amount (INR)</label>
                <input
                  type="number"
                  required
                  value={paymentForm.amount}
                  onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                  className="w-full mt-1 p-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase">Payment Method</label>
                <select
                  value={paymentForm.paymentMethod}
                  onChange={(e) => setPaymentForm({ ...paymentForm, paymentMethod: e.target.value })}
                  className="w-full mt-1 p-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm bg-white"
                >
                  <option value="UPI">UPI</option>
                  <option value="Cash">Cash</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Credit Card">Credit Card</option>
                  <option value="Debit Card">Debit Card</option>
                  <option value="Cheque">Cheque</option>
                  <option value="Online Payment Gateway">Online Payment Gateway</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase">Transaction ID / Reference</label>
                <input
                  type="text"
                  placeholder="e.g. UPI Ref No, Chq No"
                  value={paymentForm.transactionId}
                  onChange={(e) => setPaymentForm({ ...paymentForm, transactionId: e.target.value })}
                  className="w-full mt-1 p-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase">Internal Remarks</label>
                <input
                  type="text"
                  value={paymentForm.remarks}
                  onChange={(e) => setPaymentForm({ ...paymentForm, remarks: e.target.value })}
                  className="w-full mt-1 p-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>
            </div>

            {submitError && <p className="text-xs font-bold text-rose-600">{submitError}</p>}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-sm transition"
            >
              Confirm Collection
            </button>
          </form>
        </div>
      )}

      {/* Adjust Discounts Modal */}
      {isDiscountOpen && targetFeeRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <form onSubmit={submitDiscount} className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900">Adjust Dues</h3>
              <button type="button" onClick={() => setIsDiscountOpen(false)} className="p-1 hover:bg-slate-100 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase block">Discount amount (INR)</label>
                <input
                  type="number"
                  value={discountForm.discountAmount}
                  onChange={(e) => setDiscountForm({ ...discountForm, discountAmount: e.target.value })}
                  className="w-full mt-1 p-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase block">Scholarship amount (INR)</label>
                <input
                  type="number"
                  value={discountForm.scholarshipAmount}
                  onChange={(e) => setDiscountForm({ ...discountForm, scholarshipAmount: e.target.value })}
                  className="w-full mt-1 p-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-sm transition"
            >
              Apply Adjustments
            </button>
          </form>
        </div>
      )}

      {/* Configure Fee Structure Modal */}
      {isStructureOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <form onSubmit={submitStructure} className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900">
                {structureForm.id ? "Update Fee Structure" : "Create Fee Structure"}
              </h3>
              <button type="button" onClick={() => setIsStructureOpen(false)} className="p-1 hover:bg-slate-100 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-3">
              {!structureForm.id && (
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase block">Course</label>
                  <select
                    value={structureForm.courseId}
                    onChange={(e) => setStructureForm({ ...structureForm, courseId: e.target.value })}
                    className="w-full mt-1 p-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm bg-white"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase block">Total Tuition Fee (INR)</label>
                <input
                  type="number"
                  required
                  value={structureForm.totalFee}
                  onChange={(e) => setStructureForm({ ...structureForm, totalFee: e.target.value })}
                  className="w-full mt-1 p-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase block">Registration Fee (INR)</label>
                <input
                  type="number"
                  required
                  value={structureForm.registrationFee}
                  onChange={(e) => setStructureForm({ ...structureForm, registrationFee: e.target.value })}
                  className="w-full mt-1 p-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="installmentAllowed"
                  checked={structureForm.installmentAllowed}
                  onChange={(e) => setStructureForm({ ...structureForm, installmentAllowed: e.target.checked })}
                  className="rounded text-indigo-600 focus:ring-indigo-500"
                />
                <label htmlFor="installmentAllowed" className="text-xs font-bold text-gray-700">
                  Allow Installments Plan
                </label>
              </div>

              {structureForm.installmentAllowed && (
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase block">Number of Installments</label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    value={structureForm.numberOfInstallments}
                    onChange={(e) => setStructureForm({ ...structureForm, numberOfInstallments: e.target.value })}
                    className="w-full mt-1 p-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  />
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-sm transition"
            >
              Save Structure Config
            </button>
          </form>
        </div>
      )}

      {/* Record Add Modal */}
      {isRecordAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <form onSubmit={submitRecordAdd} className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900">Create Fee Invoice</h3>
              <button type="button" onClick={() => setIsRecordAddOpen(false)} className="p-1 hover:bg-slate-100 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase block">Student</label>
                <select
                  value={feeRecordForm.studentId}
                  onChange={(e) => setFeeRecordForm({ ...feeRecordForm, studentId: e.target.value })}
                  className="w-full mt-1 p-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm bg-white"
                >
                  {allStudents.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.fullName} ({s.studentId})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase block">Enrolling Course</label>
                <select
                  value={feeRecordForm.courseId}
                  onChange={(e) => setFeeRecordForm({ ...feeRecordForm, courseId: e.target.value })}
                  className="w-full mt-1 p-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm bg-white"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase block">Discount amount (INR)</label>
                <input
                  type="number"
                  value={feeRecordForm.discountAmount}
                  onChange={(e) => setFeeRecordForm({ ...feeRecordForm, discountAmount: e.target.value })}
                  className="w-full mt-1 p-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase block">Scholarship amount (INR)</label>
                <input
                  type="number"
                  value={feeRecordForm.scholarshipAmount}
                  onChange={(e) => setFeeRecordForm({ ...feeRecordForm, scholarshipAmount: e.target.value })}
                  className="w-full mt-1 p-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-sm transition"
            >
              Generate Student Invoice
            </button>
          </form>
        </div>
      )}

      {/* Request Refund Modal */}
      {isRefundOpen && targetPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <form onSubmit={submitRefund} className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900">Initiate Refund Request</h3>
              <button type="button" onClick={() => setIsRefundOpen(false)} className="p-1 hover:bg-slate-100 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase block">Receipt Reference</label>
                <input
                  type="text"
                  disabled
                  value={targetPayment.receiptNumber}
                  className="w-full mt-1 p-2.5 bg-slate-50 border border-gray-200 rounded-xl text-sm font-semibold text-gray-500"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase block">Refund Amount (INR)</label>
                <input
                  type="number"
                  required
                  max={targetPayment.amount}
                  value={refundForm.refundAmount}
                  onChange={(e) => setRefundForm({ ...refundForm, refundAmount: e.target.value })}
                  className="w-full mt-1 p-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase block">Reason for Refund</label>
                <textarea
                  rows={3}
                  required
                  value={refundForm.reason}
                  onChange={(e) => setRefundForm({ ...refundForm, reason: e.target.value })}
                  className="w-full mt-1 p-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm resize-none"
                  placeholder="Explain why the refund is requested..."
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm shadow-sm transition"
            >
              Submit Refund Request
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
