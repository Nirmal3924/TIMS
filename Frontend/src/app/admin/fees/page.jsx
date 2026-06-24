"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BadgeAlert,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  DollarSign,
  Filter,
  FileText,
  Landmark,
  ListFilter,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Wallet,
  X,
  Clock3,
} from "lucide-react";
import useFeeStore from "@/store/feeStore";
import AnalyticsCard from "@/components/dashboard/AnalyticsCard";

const demoFees = [
  {
    id: "fee_001",
    studentId: "STU-1001",
    studentName: "Rahul Sharma",
    feeType: "Tuition Fee",
    amount: 45000,
    paidAmount: 30000,
    remainingAmount: 15000,
    dueDate: "2026-06-12",
    status: "PARTIAL",
    paymentMethod: "UPI",
    receiptNumber: "RCP-45001",
    transactionId: "TXN-91A71",
    batch: "FS-24-A",
    remarks: "June installment",
  },
  {
    id: "fee_002",
    studentId: "STU-1002",
    studentName: "Priya Patel",
    feeType: "Registration Fee",
    amount: 10000,
    paidAmount: 10000,
    remainingAmount: 0,
    dueDate: "2026-05-18",
    status: "PAID",
    paymentMethod: "Card",
    receiptNumber: "RCP-45002",
    transactionId: "TXN-11B90",
    batch: "DS-24-B",
    remarks: "Initial enrollment payment",
  },
  {
    id: "fee_003",
    studentId: "STU-1003",
    studentName: "Amit Kumar",
    feeType: "Exam Fee",
    amount: 5000,
    paidAmount: 0,
    remainingAmount: 5000,
    dueDate: "2026-06-04",
    status: "OVERDUE",
    paymentMethod: "",
    receiptNumber: "",
    transactionId: "",
    batch: "UI-24-A",
    remarks: "Exam fee pending",
  },
  {
    id: "fee_004",
    studentId: "STU-1004",
    studentName: "Sneha Reddy",
    feeType: "Tuition Fee",
    amount: 42000,
    paidAmount: 0,
    remainingAmount: 42000,
    dueDate: "2026-06-28",
    status: "PENDING",
    paymentMethod: "",
    receiptNumber: "",
    transactionId: "",
    batch: "FS-24-B",
    remarks: "Quarterly tuition pending",
  },
  {
    id: "fee_005",
    studentId: "STU-1005",
    studentName: "Vikram Singh",
    feeType: "Lab Fee",
    amount: 8000,
    paidAmount: 8000,
    remainingAmount: 0,
    dueDate: "2026-05-22",
    status: "PAID",
    paymentMethod: "Cash",
    receiptNumber: "RCP-45005",
    transactionId: "TXN-73C21",
    batch: "MOBILE-24-A",
    remarks: "Lab fee cleared",
  },
  {
    id: "fee_006",
    studentId: "STU-1006",
    studentName: "Ananya Iyer",
    feeType: "Certification Fee",
    amount: 6000,
    paidAmount: 1500,
    remainingAmount: 4500,
    dueDate: "2026-06-08",
    status: "PARTIAL",
    paymentMethod: "Bank Transfer",
    receiptNumber: "RCP-45006",
    transactionId: "TXN-14D31",
    batch: "CLOUD-24-A",
    remarks: "Partial certification payment",
  },
];

const statusConfig = {
  All: {
    label: "All Records",
    icon: FileText,
    tone: "bg-slate-900 text-white",
  },
  PENDING: { label: "Pending", icon: Clock3, tone: "bg-amber-500 text-white" },
  PARTIAL: {
    label: "Partial",
    icon: BadgeAlert,
    tone: "bg-cyan-500 text-white",
  },
  PAID: {
    label: "Paid",
    icon: CheckCircle2,
    tone: "bg-emerald-600 text-white",
  },
  OVERDUE: {
    label: "Overdue",
    icon: AlertTriangle,
    tone: "bg-rose-600 text-white",
  },
};

const allocationTags = [
  { id: "allocate", label: "Allocate Funds", icon: Landmark },
  { id: "mark-paid", label: "Mark Paid", icon: CheckCircle2 },
  { id: "mark-partial", label: "Mark Partial", icon: BadgeAlert },
  { id: "mark-overdue", label: "Mark Overdue", icon: AlertTriangle },
];

const currency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "N/A";

const getRemainingAmount = (fee) =>
  Number(fee.remainingAmount ?? fee.amount - fee.paidAmount);

function StatPill({ label, value }) {
  return (
    <div className="rounded-2xl border border-white/70 bg-white/80 px-4 py-3 shadow-sm backdrop-blur">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
        {label}
      </p>
      <p className="mt-1 text-lg font-bold text-slate-900">{value}</p>
    </div>
  );
}

function ModalShell({ title, subtitle, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 py-6 backdrop-blur-sm">
      <div className="w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h3 className="text-xl font-bold text-slate-900">{title}</h3>
            <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-slate-200 p-2 text-slate-500 transition hover:border-slate-300 hover:text-slate-900"
          >
            <X size={18} />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

function FeeRow({
  fee,
  isSelected,
  onSelect,
  onView,
  onAllocate,
  onEdit,
  onDelete,
}) {
  const meta = statusConfig[fee.status] || statusConfig.PENDING;
  const StatusIcon = meta.icon;
  const remainingAmount = getRemainingAmount(fee);

  return (
    <tr className={isSelected ? "bg-slate-50/80" : "hover:bg-slate-50/80"}>
      <td className="px-4 py-4 align-top">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => onSelect(fee.id)}
          className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-500"
        />
      </td>
      <td className="px-4 py-4 align-top">
        <div>
          <p className="font-semibold text-slate-900">{fee.studentName}</p>
          <p className="text-sm text-slate-500">
            {fee.studentId} • {fee.batch}
          </p>
          <p className="text-xs text-slate-400">
            Receipt: {fee.receiptNumber || "N/A"}
          </p>
        </div>
      </td>
      <td className="px-4 py-4 align-top text-sm text-slate-600">
        <p className="font-medium text-slate-900">{fee.feeType}</p>
        <p>{fee.transactionId || "No transaction"}</p>
      </td>
      <td className="px-4 py-4 align-top text-sm text-slate-700">
        {currency(fee.amount)}
      </td>
      <td className="px-4 py-4 align-top text-sm text-slate-700">
        {currency(fee.paidAmount)}
      </td>
      <td className="px-4 py-4 align-top text-sm text-slate-700">
        {currency(remainingAmount)}
      </td>
      <td className="px-4 py-4 align-top text-sm text-slate-700">
        {formatDate(fee.dueDate)}
      </td>
      <td className="px-4 py-4 align-top">
        <span
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${meta.tone}`}
        >
          <StatusIcon size={13} />
          {meta.label}
        </span>
      </td>
      <td className="px-4 py-4 align-top">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onView(fee)}
            className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            View
          </button>
          <button
            type="button"
            onClick={() => onAllocate(fee)}
            className="rounded-xl border border-cyan-200 bg-cyan-50 px-3 py-1.5 text-xs font-medium text-cyan-700 hover:bg-cyan-100"
          >
            Pay
          </button>
          <button
            type="button"
            onClick={() => onEdit(fee)}
            className="rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
          >
            Tag
          </button>
          <button
            type="button"
            onClick={() => onDelete(fee)}
            className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
          >
            Remove
          </button>
        </div>
      </td>
    </tr>
  );
}

export default function FeesPage() {
  const store = useFeeStore();
  
  // Safe mapping of store properties and actions to prevent undefined errors during build
  const fees = store.studentFees && store.studentFees.length > 0 ? store.studentFees : demoFees;
  const stats = store.stats || {};
  const pagination = store.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 };
  const filters = store.filters || { search: "", status: "All" };
  const selectedFee = store.selectedFee || null;
  const selectedFees = store.selectedFees || [];
  const isSelectAll = store.isSelectAll || false;
  const isLoading = store.isLoading || false;
  const error = store.error || null;
  const submitError = store.submitError || null;
  const isAddModalOpen = store.isAddModalOpen || false;
  const isEditModalOpen = store.isEditModalOpen || false;
  const isViewModalOpen = store.isViewModalOpen || false;
  const isDeleteModalOpen = store.isDeleteModalOpen || false;
  const isPaymentModalOpen = store.isPaymentModalOpen || false;
  const paymentDraft = store.paymentDraft || {};
  
  const fetchFees = store.fetchStudentFees || (() => {});
  const fetchStats = store.fetchStats || (() => {});
  const recordPayment = store.recordPayment || (() => {});
  
  const createFee = store.createStudentFee || (() => {});
  const deleteFee = store.deleteFee || (() => {});
  const updateFee = store.updateFee || (() => {});
  const setFees = store.setFees || (() => {});
  const setFilters = store.setFilters || (() => {});
  const setSelectedFee = store.setSelectedFee || (() => {});
  const setViewingFee = store.setViewingFee || (() => {});
  const toggleFeeSelection = store.toggleFeeSelection || (() => {});
  const selectAllFees = store.selectAllFees || (() => {});
  const clearSelectedFees = store.clearSelectedFees || (() => {});
  const openAddModal = store.openAddModal || (() => {});
  const closeAddModal = store.closeAddModal || (() => {});
  const openEditModal = store.openEditModal || (() => {});
  const closeEditModal = store.closeEditModal || (() => {});
  const openViewModal = store.openViewModal || (() => {});
  const closeViewModal = store.closeViewModal || (() => {});
  const openDeleteModal = store.openDeleteModal || (() => {});
  const closeDeleteModal = store.closeDeleteModal || (() => {});
  const openPaymentModal = store.openPaymentModal || (() => {});
  const closePaymentModal = store.closePaymentModal || (() => {});
  const setPaymentDraft = store.setPaymentDraft || (() => {});
  const resetPaymentDraft = store.resetPaymentDraft || (() => {});
  const recordPaymentInStore = store.recordPaymentInStore || (() => {});
  const applyPaymentToSelection = store.applyPaymentToSelection || (() => {});
  const removeFeeFromStore = store.removeFeeFromStore || (() => {});
  const setLoading = store.setLoading || (() => {});
  const setSubmitting = store.setSubmitting || (() => {});
  const setDeleting = store.setDeleting || (() => {});
  const clearError = store.clearError || (() => {});

  const [activeStatus, setActiveStatus] = useState("All");
  const [queryPreset, setQueryPreset] = useState("feeType");
  const [paymentAmount, setPaymentAmount] = useState("");

  useEffect(() => {
    fetchFees(1);
    fetchStats();
  }, [fetchFees, fetchStats]);

  const filteredFees = useMemo(() => {
    const search = (filters.search || "").trim().toLowerCase();

    return fees.filter((fee) => {
      const queryMatch =
        !search ||
        [
          fee.studentName,
          fee.studentId,
          fee.feeType,
          fee.batch,
          fee.receiptNumber,
          fee.transactionId,
          fee.remarks,
        ]
          .filter(Boolean)
          .some((field) => String(field).toLowerCase().includes(search));

      const statusMatch = activeStatus === "All" || fee.status === activeStatus;
      const studentMatch =
        !filters.studentId ||
        String(fee.studentId)
          .toLowerCase()
          .includes(String(filters.studentId).toLowerCase());
      const feeTypeMatch =
        !filters.feeType ||
        String(fee.feeType)
          .toLowerCase()
          .includes(String(filters.feeType).toLowerCase());
      const dueFromMatch =
        !filters.dueFrom || new Date(fee.dueDate) >= new Date(filters.dueFrom);
      const dueToMatch =
        !filters.dueTo || new Date(fee.dueDate) <= new Date(filters.dueTo);

      return (
        queryMatch &&
        statusMatch &&
        studentMatch &&
        feeTypeMatch &&
        dueFromMatch &&
        dueToMatch
      );
    });
  }, [fees, filters, activeStatus]);

  const totals = useMemo(() => {
    const totalAmount = filteredFees.reduce(
      (sum, fee) => sum + Number(fee.amount || 0),
      0,
    );
    const totalPaid = filteredFees.reduce(
      (sum, fee) => sum + Number(fee.paidAmount || 0),
      0,
    );
    const totalRemaining = filteredFees.reduce(
      (sum, fee) => sum + getRemainingAmount(fee),
      0,
    );
    return { totalAmount, totalPaid, totalRemaining };
  }, [filteredFees]);

  const selectedFeePreview = useMemo(() => {
    if (!selectedFee) {
      return null;
    }

    return {
      ...selectedFee,
      remainingAmount: getRemainingAmount(selectedFee),
      collectionRate: selectedFee.amount
        ? Math.round(
            (Number(selectedFee.paidAmount || 0) / Number(selectedFee.amount)) *
              100,
          )
        : 0,
    };
  }, [selectedFee]);

  const metrics = [
    {
      title: "Total Due",
      value: currency(totals.totalAmount),
      trend: "up",
      trendValue: `${filteredFees.length} records`,
      icon: <DollarSign size={28} />,
      color: "blue",
    },
    {
      title: "Collected",
      value: currency(totals.totalPaid),
      trend: "up",
      trendValue: `${stats.collectionRate || 0}% collection`,
      icon: <CircleDollarSign size={28} />,
      color: "green",
    },
    {
      title: "Outstanding",
      value: currency(totals.totalRemaining),
      trend: "down",
      trendValue: `${stats.totalOverdueFees || 0} overdue`,
      icon: <Wallet size={28} />,
      color: "orange",
    },
    {
      title: "Recovery Rate",
      value: `${stats.collectionRate || 0}%`,
      trend: "up",
      trendValue: `${stats.totalPaidFees || 0} paid`,
      icon: <Sparkles size={28} />,
      color: "purple",
    },
  ];

  const statusMetrics = useMemo(
    () => [
      {
        key: "All",
        count: filteredFees.length,
        icon: FileText,
        tone: "bg-slate-900 text-white",
      },
      {
        key: "PENDING",
        count: filteredFees.filter((fee) => fee.status === "PENDING").length,
        icon: Clock3,
        tone: "bg-amber-500 text-white",
      },
      {
        key: "PARTIAL",
        count: filteredFees.filter((fee) => fee.status === "PARTIAL").length,
        icon: BadgeAlert,
        tone: "bg-cyan-500 text-white",
      },
      {
        key: "PAID",
        count: filteredFees.filter((fee) => fee.status === "PAID").length,
        icon: CheckCircle2,
        tone: "bg-emerald-600 text-white",
      },
      {
        key: "OVERDUE",
        count: filteredFees.filter((fee) => fee.status === "OVERDUE").length,
        icon: AlertTriangle,
        tone: "bg-rose-600 text-white",
      },
    ],
    [filteredFees],
  );

  const openPaymentForFee = (fee) => {
    const remaining = getRemainingAmount(fee);
    setSelectedFee(fee);
    setPaymentAmount(String(remaining > 0 ? remaining : fee.amount || 0));
    setPaymentDraft({
      amount: remaining > 0 ? remaining : fee.amount || 0,
      paymentMethod: fee.paymentMethod || "UPI",
      transactionId: fee.transactionId || "",
      receiptNumber: fee.receiptNumber || "",
      remarks: fee.remarks || "",
      paidAt: new Date().toISOString().slice(0, 10),
    });
    openPaymentModal(fee);
  };

  const handlePaymentSubmit = async () => {
    const amount = Number(paymentAmount || 0);
    if (!amount) {
      return;
    }

    try {
      if (selectedFees.length > 1) {
        // Multi payment apply
        applyPaymentToSelection(amount);
      } else if (selectedFeePreview) {
        await recordPayment(selectedFeePreview.id, {
          amount,
          paymentMethod: paymentDraft.paymentMethod || "UPI",
          transactionId: paymentDraft.transactionId || "",
          receiptNumber: paymentDraft.receiptNumber || "",
          remarks: paymentDraft.remarks || "",
          paidAt: paymentDraft.paidAt || new Date().toISOString()
        });
      }

      closePaymentModal();
      setPaymentAmount("");
      resetPaymentDraft();
      clearSelectedFees();
      fetchStats();
    } catch (err) {
      console.error("Payment submission failure:", err);
    }
  };

  const activeStatusLabel = statusConfig[activeStatus]?.label || "All Records";

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 p-6 text-white shadow-xl">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(56,189,248,0.22),transparent_40%),radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.18),transparent_35%)]" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.24em] text-slate-200">
              <Sparkles size={14} />
              Fee Ledger Workspace
            </span>
            <div>
              <h1 className="text-3xl font-bold sm:text-4xl">
                Accounts Ledger Grid
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
                Track fee allocations, search student accounts, and keep payment
                controls in one operational dashboard.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatPill
                label="Collection Rate"
                value={`${stats.collectionRate || 0}%`}
              />
              <StatPill label="Paid" value={stats.totalPaidFees || 0} />
              <StatPill label="Pending" value={stats.totalPendingFees || 0} />
              <StatPill label="Partial" value={stats.totalPartialFees || 0} />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:w-[28rem]">
            <button
              type="button"
              onClick={() => {
                fetchFees(1);
                fetchStats();
              }}
              className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:shadow-sm"
            >
              <RefreshCw
                size={16}
                className={isLoading ? "animate-spin" : ""}
              />
              Refresh Grid
            </button>
            <button
              type="button"
              onClick={openAddModal}
              className="flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              <Plus size={16} />
              New Allocation
            </button>
          </div>
        </div>
      </section>

      {(error || submitError) && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-700 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm font-medium">{error || submitError}</p>
            <button
              type="button"
              onClick={clearError}
              className="rounded-full p-1 hover:bg-rose-100"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <AnalyticsCard
            key={metric.title}
            title={metric.title}
            value={metric.value}
            icon={metric.icon}
            trend={metric.trend}
            trendValue={metric.trendValue}
            color={metric.color}
          />
        ))}
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 lg:grid-cols-[1.4fr_0.8fr_0.8fr]">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={filters.search}
              onChange={(e) => setFilters({ search: e.target.value })}
              placeholder="Search student, receipt, transaction, or fee type"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/80 py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition focus:border-slate-400"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setQueryPreset("all")}
              className={`inline-flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition ${queryPreset === "all" ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-700 hover:border-slate-300"}`}
            >
              <ListFilter size={16} />
              Query
            </button>
            <button
              type="button"
              onClick={() => setQueryPreset("status")}
              className={`inline-flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition ${queryPreset === "status" ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-700 hover:border-slate-300"}`}
            >
              <Filter size={16} />
              Status
            </button>
            <button
              type="button"
              onClick={() => setFilters({ search: "" })}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300"
            >
              <SlidersHorizontal size={16} />
              Reset
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <select
              value={activeStatus}
              onChange={(e) => setActiveStatus(e.target.value)}
              className="min-w-[10rem] rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-slate-400"
            >
              {Object.keys(statusConfig).map((status) => (
                <option key={status} value={status}>
                  {statusConfig[status].label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() =>
                setFilters({ dueFrom: "2026-06-01", dueTo: "2026-06-30" })
              }
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300"
            >
              <CalendarDays size={16} />
              This Month
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {statusMetrics.map((item) => {
            const Icon = item.icon;
            const isActive = activeStatus === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveStatus(item.key)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-all ${isActive ? item.tone : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"}`}
              >
                <Icon size={14} />
                {item.key === "All" ? "All Records" : item.key}
                <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs">
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              Ledger Actions
            </h2>
            <p className="text-sm text-slate-500">
              Selected fees can be paid or bulk adjusted from here.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={selectAllFees}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
            >
              Select All
            </button>
            <button
              type="button"
              onClick={clearSelectedFees}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
            >
              Clear Selection
            </button>
            <button
              type="button"
              onClick={() =>
                setSelectedFee(
                  selectedFees[0]
                    ? fees.find((fee) => fee.id === selectedFees[0]) || null
                    : null,
                )
              }
              className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              {selectedFees.length > 1
                ? `Bulk Pay (${selectedFees.length})`
                : "Allocate Selected"}
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Object.entries(statusConfig)
            .filter(([key]) => key !== "All")
            .map(([key, meta]) => {
              const count = filteredFees.filter(
                (fee) => fee.status === key,
              ).length;
              const amount = filteredFees
                .filter((fee) => fee.status === key)
                .reduce((sum, fee) => sum + Number(fee.amount || 0), 0);
              const Icon = meta.icon;

              return (
                <div
                  key={key}
                  className={`rounded-2xl border p-4 ${meta.tone}`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] opacity-70">
                        {meta.label}
                      </p>
                      <p className="mt-2 text-3xl font-bold">{count}</p>
                      <p className="mt-1 text-sm opacity-80">
                        {currency(amount)}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white/20 p-3">
                      <Icon size={20} />
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      </section>

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              Ledger Grid
            </h2>
            <p className="text-sm text-slate-500">
              Workspace mapping for payment movement and allocation review.
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span className="rounded-full bg-slate-100 px-3 py-1">
              {activeStatusLabel}
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1">
              {pagination.totalPages} pages
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-left">
            <thead className="bg-slate-50 text-xs uppercase tracking-[0.18em] text-slate-500">
              <tr>
                <th className="px-4 py-4 font-bold">
                  <input
                    type="checkbox"
                    checked={isSelectAll && selectedFees.length > 0}
                    onChange={(e) =>
                      e.target.checked ? selectAllFees() : clearSelectedFees()
                    }
                    className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-500"
                  />
                </th>
                <th className="px-4 py-4 font-bold">Student</th>
                <th className="px-4 py-4 font-bold">Ledger Query</th>
                <th className="px-4 py-4 font-bold">Amount</th>
                <th className="px-4 py-4 font-bold">Paid</th>
                <th className="px-4 py-4 font-bold">Balance</th>
                <th className="px-4 py-4 font-bold">Due Date</th>
                <th className="px-4 py-4 font-bold">Status</th>
                <th className="px-4 py-4 font-bold">Controls</th>
              </tr>
            </thead>
            <tbody>
              {filteredFees.map((fee) => (
                <FeeRow
                  key={fee.id}
                  fee={fee}
                  isSelected={selectedFees.includes(fee.id)}
                  onSelect={toggleFeeSelection}
                  onView={(item) => {
                    setViewingFee(item);
                    openViewModal(item);
                  }}
                  onAllocate={openPaymentForFee}
                  onEdit={(item) => {
                    setSelectedFee(item);
                    openEditModal(item);
                  }}
                  onDelete={(item) => {
                    setSelectedFee(item);
                    openDeleteModal(item);
                  }}
                />
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {isAddModalOpen && (
        <ModalShell
          title="New Allocation"
          subtitle="Prepare a fresh fee allocation in the ledger."
          onClose={closeAddModal}
        >
          <div className="space-y-3 text-sm text-slate-600">
            <p>
              This workspace is wired for future create flows. Use the control
              buttons below to continue the flow.
            </p>
            <div className="flex flex-wrap gap-2">
              {allocationTags.map((tag) => {
                const Icon = tag.icon;
                return (
                  <button
                    key={tag.id}
                    type="button"
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-2 font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Icon size={14} />
                    {tag.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={closeAddModal}
              className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Close
            </button>
          </div>
        </ModalShell>
      )}

      {isEditModalOpen && selectedFee && (
        <ModalShell
          title="Edit Control Tag"
          subtitle={`${selectedFee.studentName} • ${selectedFee.feeType}`}
          onClose={closeEditModal}
        >
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Current Status
                </p>
                <p className="mt-1 text-lg font-semibold text-slate-900">
                  {selectedFee.status}
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Balance
                </p>
                <p className="mt-1 text-lg font-semibold text-slate-900">
                  {currency(getRemainingAmount(selectedFee))}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {allocationTags.map((tag) => {
                const Icon = tag.icon;
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() =>
                      setSelectedFee({
                        ...selectedFee,
                        status:
                          tag.id === "mark-paid"
                            ? "PAID"
                            : tag.id === "mark-partial"
                              ? "PARTIAL"
                              : tag.id === "mark-overdue"
                                ? "OVERDUE"
                                : selectedFee.status,
                      })
                    }
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Icon size={14} />
                    {tag.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={closeEditModal}
              className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={closeEditModal}
              className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Save
            </button>
          </div>
        </ModalShell>
      )}

      {isViewModalOpen && selectedFeePreview && (
        <ModalShell
          title="Ledger Account Details"
          subtitle={`${selectedFeePreview.studentName} • ${selectedFeePreview.feeType}`}
          onClose={closeViewModal}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <StatPill
              label="Total"
              value={currency(selectedFeePreview.amount)}
            />
            <StatPill
              label="Paid"
              value={currency(selectedFeePreview.paidAmount)}
            />
            <StatPill
              label="Remaining"
              value={currency(selectedFeePreview.remainingAmount)}
            />
            <StatPill label="Status" value={selectedFeePreview.status} />
          </div>
          <div className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
            Receipt {selectedFeePreview.receiptNumber || "N/A"} • Due{" "}
            {formatDate(selectedFeePreview.dueDate)} • Method{" "}
            {selectedFeePreview.paymentMethod || "N/A"}
          </div>
          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={closeViewModal}
              className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Close
            </button>
          </div>
        </ModalShell>
      )}

      {isDeleteModalOpen && selectedFee && (
        <ModalShell
          title="Remove Allocation"
          subtitle="Confirm deletion of the selected ledger entry."
          onClose={closeDeleteModal}
        >
          <p className="text-sm text-slate-600">
            This action will permanently remove the fee allocation from the
            workspace grid.
          </p>
          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={closeDeleteModal}
              className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={async () => {
                try {
                  await deleteFee(selectedFee.id);
                  closeDeleteModal();
                  fetchStats();
                } catch (err) {
                  console.error("Delete failure:", err);
                }
              }}
              className="rounded-2xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
            >
              Delete
            </button>
          </div>
        </ModalShell>
      )}

      {isPaymentModalOpen && (
        <ModalShell
          title="Record Payment"
          subtitle="Apply a payment to the selected fee or selected rows."
          onClose={closePaymentModal}
        >
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Payment Amount
                </label>
                <input
                  type="number"
                  min="0"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-slate-400"
                />
              </div>
              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Method
                </label>
                <input
                  type="text"
                  value={paymentDraft.paymentMethod || "UPI"}
                  readOnly
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none"
                />
              </div>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
              <p>Receipt: {paymentDraft.receiptNumber || "N/A"}</p>
              <p className="mt-1">
                Transaction: {paymentDraft.transactionId || "N/A"}
              </p>
              <p className="mt-1">Paid At: {paymentDraft.paidAt || "N/A"}</p>
            </div>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={closePaymentModal}
              className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handlePaymentSubmit}
              className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Save Payment
            </button>
          </div>
        </ModalShell>
      )}
    </div>
  );
}
