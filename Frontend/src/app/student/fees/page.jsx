"use client";

import React, { useState, useEffect } from "react";
import {
  DollarSign,
  Calendar,
  AlertCircle,
  FileText,
  Download,
  CreditCard,
  RefreshCw,
  Award,
  CheckCircle,
} from "lucide-react";
import useAuthStore from "@/store/authStore";
import feeService from "@/services/fee.service";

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

const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  return new Date(dateString).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function StudentFeesPage() {
  const { user } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [feeRecords, setFeeRecords] = useState([]);
  const [payments, setPayments] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setMounted(true);
    if (user) {
      loadStudentFeeData();
    }
  }, [user]);

  const loadStudentFeeData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const studentId = user.studentProfileId || user.id;
      // Fetch fee invoices
      const feesRes = await feeService.getStudentFees({ studentId });
      if (feesRes.success) {
        setFeeRecords(feesRes.data || []);
      }
      // Fetch payments history
      const paymentsRes = await feeService.getPaymentsByStudentId(studentId);
      if (paymentsRes.success) {
        setPayments(paymentsRes.data || []);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load fee information");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadReceipt = async (paymentId) => {
    try {
      const blob = await feeService.downloadReceipt(paymentId);
      feeService.downloadBlob(blob, `receipt-${paymentId}.pdf`);
    } catch (err) {
      alert("Failed to download receipt PDF.");
    }
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50 text-gray-800">
      {/* Header */}
      <div className="px-6 py-8 bg-white/70 backdrop-blur-md border-b border-indigo-100">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-extrabold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              My Financials
            </h1>
            <p className="text-sm font-semibold text-gray-600 mt-2">
              Track course fee summary, payment history, outstanding balance, and download receipts
            </p>
          </div>
          <button
            onClick={loadStudentFeeData}
            className="p-3 rounded-2xl bg-white border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition shadow-sm"
            disabled={isLoading}
          >
            <RefreshCw size={18} className={isLoading ? "animate-spin text-indigo-600" : "text-gray-600"} />
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8 space-y-8">
        {error && (
          <div className="bg-rose-50 border border-rose-100 text-rose-800 p-4 rounded-2xl flex items-center gap-2 text-sm font-medium">
            <AlertCircle size={18} className="text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {isLoading ? (
          <div className="py-20 text-center text-gray-500 font-medium">Loading details...</div>
        ) : (
          <>
            {/* Overview cards */}
            {feeRecords.map((fee) => (
              <div
                key={fee.id}
                className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all duration-300 space-y-6"
              >
                <div className="flex justify-between items-start flex-wrap gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{fee.course?.name}</h3>
                    <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">{fee.course?.code}</p>
                  </div>
                  <span className={`inline-flex px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(fee.status)}`}>
                    {fee.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 bg-slate-50/50 p-5 rounded-2xl border border-slate-100">
                  <div>
                    <span className="text-[10px] text-gray-400 font-bold block uppercase">Total Cost</span>
                    <span className="font-extrabold text-gray-900 text-base">{formatCurrency(fee.totalFee)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 font-bold block uppercase">Scholarship / Disc</span>
                    <span className="font-extrabold text-emerald-600 text-base">
                      {formatCurrency(fee.discountAmount + fee.scholarshipAmount)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 font-bold block uppercase">Amount Paid</span>
                    <span className="font-extrabold text-indigo-600 text-base">{formatCurrency(fee.paidAmount)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 font-bold block uppercase">Outstanding Dues</span>
                    <span className={`font-extrabold text-base ${fee.pendingAmount > 0 ? "text-rose-600 animate-pulse" : "text-gray-900"}`}>
                      {formatCurrency(fee.pendingAmount)}
                    </span>
                  </div>
                </div>
              </div>
            ))}

            {/* Payments History */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-slate-800">Transactions History</h3>
              <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                {payments.length === 0 ? (
                  <div className="py-12 text-center text-gray-500 font-medium">No payment transactions recorded.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-gray-100 bg-slate-50/50">
                          <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Receipt No</th>
                          <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Amount</th>
                          <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Method</th>
                          <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Date</th>
                          <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                          <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Invoice</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 text-sm">
                        {payments.map((p) => (
                          <tr key={p.id} className="hover:bg-slate-50/20 transition">
                            <td className="px-6 py-4">
                              <p className="font-semibold text-gray-900">{p.receiptNumber}</p>
                              {p.transactionId && <p className="text-[10px] text-gray-400 font-bold">{p.transactionId}</p>}
                            </td>
                            <td className="px-6 py-4 font-bold text-gray-900">{formatCurrency(p.amount)}</td>
                            <td className="px-6 py-4 font-semibold text-slate-700">{p.paymentMethod}</td>
                            <td className="px-6 py-4 text-gray-600 font-medium">{formatDate(p.paymentDate)}</td>
                            <td className="px-6 py-4">
                              <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-bold border ${
                                p.status === "SUCCESS" ? "text-emerald-700 bg-emerald-50 border-emerald-200" : "text-purple-700 bg-purple-50 border-purple-200"
                              }`}>
                                {p.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <button
                                onClick={() => handleDownloadReceipt(p.id)}
                                className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition"
                                title="Download PDF Receipt"
                              >
                                <Download size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
