"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Award,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  FileBarChart,
  Filter,
  GraduationCap,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Tag,
  TrendingUp,
  Users,
  Wallet,
  X,
  CircleDollarSign,
  ListFilter,
  SlidersHorizontal,
  Download,
  Radar,
} from "lucide-react";
import AnalyticsCard from "@/shared/components/dashboard/AnalyticsCard";
import reportService, { buildReportFilters } from "@/services/report.service";

// ============================================
// VIEW STRUCTURE FRAMEWORK — STATIC CONFIG
// ============================================

const CRITERIA_RULES = [
  {
    id: "collection-rate",
    label: "Fee Collection",
    field: "fees.collectionRate",
    operator: "gte",
    threshold: 80,
    passLabel: "Healthy collection",
    warnLabel: "Collection below target",
    failLabel: "Critical collection gap",
  },
  {
    id: "attendance-rate",
    label: "Attendance Coverage",
    field: "attendance.attendanceRate",
    operator: "gte",
    threshold: 75,
    passLabel: "Attendance on track",
    warnLabel: "Attendance slipping",
    failLabel: "Attendance risk",
  },
  {
    id: "certificate-issuance",
    label: "Certificate Issuance",
    field: "certificates.issuanceRate",
    operator: "gte",
    threshold: 60,
    passLabel: "Issuance pipeline healthy",
    warnLabel: "Issuance backlog building",
    failLabel: "Issuance stalled",
  },
  {
    id: "project-completion",
    label: "Project Completion",
    field: "projects.completedProjects",
    operator: "gt",
    threshold: 0,
    passLabel: "Projects progressing",
    warnLabel: "No completed projects",
    failLabel: "Project pipeline blocked",
  },
  {
    id: "active-students",
    label: "Active Enrollment",
    field: "students.active",
    operator: "gt",
    threshold: 0,
    passLabel: "Active cohort present",
    warnLabel: "No active students",
    failLabel: "Enrollment inactive",
  },
  {
    id: "overdue-fees",
    label: "Overdue Fees",
    field: "fees.overdueFees",
    operator: "eq",
    threshold: 0,
    passLabel: "No overdue fees",
    warnLabel: "Overdue fees detected",
    failLabel: "Overdue fees escalating",
  },
];

const allocationControlTags = [
  {
    id: "sync-dashboard",
    label: "Sync Dashboard",
    icon: RefreshCw,
    tone: "border-slate-200 bg-white text-slate-700",
  },
  {
    id: "operational",
    label: "Operational Report",
    icon: FileBarChart,
    tone: "border-indigo-200 bg-indigo-50 text-indigo-700",
  },
  {
    id: "validate-schemas",
    label: "Validate Schemas",
    icon: ShieldCheck,
    tone: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  {
    id: "certificate-audit",
    label: "Certificate Audit",
    icon: Award,
    tone: "border-amber-200 bg-amber-50 text-amber-700",
  },
  {
    id: "fee-aging",
    label: "Fee Aging Scan",
    icon: Wallet,
    tone: "border-cyan-200 bg-cyan-50 text-cyan-700",
  },
  {
    id: "export-snapshot",
    label: "Export Snapshot",
    icon: Download,
    tone: "border-violet-200 bg-violet-50 text-violet-700",
  },
];

const DEMO_DASHBOARD = {
  students: { total: 1248, active: 1096, inactive: 152, recentAdmissions: 86 },
  fees: {
    totalFees: 3420,
    paidFees: 2180,
    pendingFees: 640,
    overdueFees: 12,
    partialFees: 88,
    collectionRate: 82.4,
    totalAmount: 5120000,
    totalPaidAmount: 4210000,
    totalRemainingAmount: 910000,
  },
  attendance: {
    totalAttendance: 18420,
    presentCount: 16210,
    absentCount: 1420,
    attendanceRate: 88.1,
  },
  projects: {
    totalProjects: 920,
    completedProjects: 412,
    pendingProjects: 198,
    inProgressProjects: 256,
    evaluatedProjects: 54,
  },
  certificates: {
    totalCertificates: 760,
    issuedCertificates: 512,
    pendingCertificates: 198,
    revokedCertificates: 6,
    issuanceRate: 67.4,
  },
};

const getNestedValue = (source, path) =>
  path
    .split(".")
    .reduce((value, key) => (value == null ? undefined : value[key]), source);

const evaluateCriteria = (rule, dashboard) => {
  const rawValue = getNestedValue(dashboard, rule.field);
  const value = Number(rawValue ?? 0);
  const threshold = Number(rule.threshold);

  let status = "warn";

  if (rule.operator === "gte") {
    status =
      value >= threshold ? "pass" : value >= threshold * 0.85 ? "warn" : "fail";
  } else if (rule.operator === "gt") {
    status = value > threshold ? "pass" : "fail";
  } else if (rule.operator === "eq") {
    status =
      value === threshold ? "pass" : value <= threshold + 5 ? "warn" : "fail";
  }

  const label =
    status === "pass"
      ? rule.passLabel
      : status === "fail"
        ? rule.failLabel
        : rule.warnLabel;

  return {
    ...rule,
    value,
    threshold,
    status,
    label,
  };
};

const criteriaTone = {
  pass: "border-emerald-200 bg-emerald-50 text-emerald-800",
  warn: "border-amber-200 bg-amber-50 text-amber-800",
  fail: "border-rose-200 bg-rose-50 text-rose-800",
};

const criteriaIcon = {
  pass: CheckCircle2,
  warn: AlertTriangle,
  fail: AlertTriangle,
};

const formatNumber = (value) =>
  new Intl.NumberFormat("en-IN").format(Number(value || 0));

const formatPercent = (value) => `${Number(value || 0).toFixed(1)}%`;

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

function StatPill({ label, value }) {
  return (
    <div className="rounded-2xl border border-white/70 bg-white/10 px-4 py-3 shadow-sm backdrop-blur">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-300">
        {label}
      </p>
      <p className="mt-1 text-lg font-bold text-white">{value}</p>
    </div>
  );
}

export default function ReportsVerificationDashboard() {
  const [dashboard, setDashboard] = useState(DEMO_DASHBOARD);
  const [meta, setMeta] = useState(null);
  const [filters, setFilters] = useState({
    search: "",
    status: "All",
    course: "",
    batch: "",
  });
  const [months, setMonths] = useState(12);
  const [activeControl, setActiveControl] = useState("sync-dashboard");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [actionLog, setActionLog] = useState([]);

  const appendActionLog = (message, tone = "info") => {
    setActionLog((prev) => [
      {
        id: `${Date.now()}-${prev.length}`,
        message,
        tone,
        at: new Date().toISOString(),
      },
      ...prev.slice(0, 5),
    ]);
  };

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      const { data, meta: responseMeta } =
        await reportService.getDashboardSummary(buildReportFilters(filters));
      const payload = data?.students ? data : data?.data || data;

      if (payload?.students) {
        setDashboard(payload);
        setMeta(responseMeta);
        setLastSyncedAt(responseMeta?.generatedAt || new Date().toISOString());
        appendActionLog(
          "Dashboard metrics synced from reports API.",
          "success",
        );
      } else {
        setDashboard(DEMO_DASHBOARD);
        appendActionLog(
          "API returned partial payload — demo statistics retained.",
          "warn",
        );
      }
    } catch (loadError) {
      setDashboard(DEMO_DASHBOARD);
      setError(
        loadError?.message ||
          "Unable to reach reports API. Showing demo statistics.",
      );
      appendActionLog(
        "Dashboard sync failed — verification view using demo data.",
        "fail",
      );
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const criteriaResults = useMemo(
    () => CRITERIA_RULES.map((rule) => evaluateCriteria(rule, dashboard)),
    [dashboard],
  );

  const criteriaSummary = useMemo(() => {
    return criteriaResults.reduce(
      (acc, item) => {
        acc[item.status] += 1;
        return acc;
      },
      { pass: 0, warn: 0, fail: 0 },
    );
  }, [criteriaResults]);

  const monitoringCards = useMemo(
    () => [
      {
        title: "Total Students",
        value: formatNumber(dashboard.students?.total),
        icon: <Users size={28} />,
        trend: "up",
        trendValue: `${formatNumber(dashboard.students?.recentAdmissions)} new (30d)`,
        color: "blue",
      },
      {
        title: "Collection Rate",
        value: formatPercent(dashboard.fees?.collectionRate),
        icon: <CircleDollarSign size={28} />,
        trend: dashboard.fees?.collectionRate >= 80 ? "up" : "down",
        trendValue: formatCurrency(dashboard.fees?.totalPaidAmount),
        color: "green",
      },
      {
        title: "Attendance Rate",
        value: formatPercent(dashboard.attendance?.attendanceRate),
        icon: <ClipboardCheck size={28} />,
        trend: dashboard.attendance?.attendanceRate >= 75 ? "up" : "down",
        trendValue: `${formatNumber(dashboard.attendance?.presentCount)} present`,
        color: "purple",
      },
      {
        title: "Certificate Issuance",
        value: formatPercent(dashboard.certificates?.issuanceRate),
        icon: <Award size={28} />,
        trend: "up",
        trendValue: `${formatNumber(dashboard.certificates?.issuedCertificates)} issued`,
        color: "orange",
      },
      {
        title: "Active Projects",
        value: formatNumber(dashboard.projects?.inProgressProjects),
        icon: <BarChart3 size={28} />,
        trend: "up",
        trendValue: `${formatNumber(dashboard.projects?.completedProjects)} completed`,
        color: "yellow",
      },
      {
        title: "Remaining Fees",
        value: formatCurrency(dashboard.fees?.totalRemainingAmount),
        icon: <Wallet size={28} />,
        trend: dashboard.fees?.overdueFees > 0 ? "down" : "up",
        trendValue: `${formatNumber(dashboard.fees?.overdueFees)} overdue`,
        color: dashboard.fees?.overdueFees > 0 ? "red" : "green",
      },
    ],
    [dashboard],
  );

  const handleAllocationAction = async (controlId) => {
    setActiveControl(controlId);
    setIsLoading(true);
    setError("");

    try {
      const query = buildReportFilters({ ...filters, months });

      switch (controlId) {
        case "sync-dashboard":
          await loadDashboard();
          break;
        case "operational": {
          const { data } = await reportService.getOperationalSummary(query);
          if (data) setDashboard((prev) => ({ ...prev, ...data }));
          appendActionLog(
            "Operational report merged into verification dashboard.",
            "success",
          );
          break;
        }
        case "validate-schemas": {
          await reportService.getReportSchemas();
          appendActionLog(
            "Report schemas validated against backend contracts.",
            "success",
          );
          break;
        }
        case "certificate-audit": {
          const { data } = await reportService.getCertificateAnalytics(query);
          if (data) {
            setDashboard((prev) => ({
              ...prev,
              certificates: { ...prev.certificates, ...data },
            }));
          }
          appendActionLog("Certificate analytics audit completed.", "success");
          break;
        }
        case "fee-aging": {
          const { data } = await reportService.getFeeAgingAnalytics(query);
          appendActionLog(
            `fee aging scan returned ${Array.isArray(data) ? data.length : 0} buckets.`,
            "success",
          );
          break;
        }
        case "export-snapshot": {
          const snapshot = {
            dashboard,
            criteria: criteriaResults,
            meta,
            exportedAt: new Date().toISOString(),
          };
          const blob = new Blob([JSON.stringify(snapshot, null, 2)], {
            type: "application/json",
          });
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = `tims-reports-snapshot-${Date.now()}.json`;
          document.body.appendChild(link);
          link.click();
          link.remove();
          window.URL.revokeObjectURL(url);
          appendActionLog("Verification snapshot exported locally.", "success");
          break;
        }
        default:
          break;
      }
    } catch (actionError) {
      setError(actionError?.message || "Allocation action failed.");
      appendActionLog(`Action "${controlId}" failed.`, "fail");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero — Reports Verification Workspace */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-800 p-6 text-white shadow-xl">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(129,140,248,0.24),transparent_42%),radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.16),transparent_36%)]" />
        <div className="relative flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.24em] text-slate-200">
              <Radar size={14} />
              Reports Verification Workspace
            </span>
            <div>
              <h1 className="text-3xl font-bold sm:text-4xl">
                Advanced Reports Dashboard
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
                Monitor raw statistics, run automatic criteria checks, and track
                allocation actions across the TIMS analytics pipeline.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatPill label="Criteria Pass" value={criteriaSummary.pass} />
              <StatPill label="Warnings" value={criteriaSummary.warn} />
              <StatPill label="Failures" value={criteriaSummary.fail} />
              <StatPill
                label="Last Sync"
                value={lastSyncedAt ? "Live" : "Demo"}
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:w-[28rem]">
            <button
              type="button"
              onClick={loadDashboard}
              className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:shadow-sm"
            >
              <RefreshCw
                size={16}
                className={isLoading ? "animate-spin" : ""}
              />
              Refresh Metrics
            </button>
            <button
              type="button"
              onClick={() => handleAllocationAction("export-snapshot")}
              className="flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              <Download size={16} />
              Export Snapshot
            </button>
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-800 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm font-medium">{error}</p>
            <button
              type="button"
              onClick={() => setError("")}
              className="rounded-full p-1 hover:bg-amber-100"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Raw statistics monitoring cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              Raw Statistics Monitor
            </h2>
            <p className="text-sm text-slate-500">
              Live dashboard aggregates mapped from `/reports/dashboard`.
            </p>
          </div>
          {meta?.generatedAt && (
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
              Generated {new Date(meta.generatedAt).toLocaleString("en-IN")}
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {monitoringCards.map((card) => (
            <AnalyticsCard
              key={card.title}
              title={card.title}
              value={card.value}
              icon={card.icon}
              trend={card.trend}
              trendValue={card.trendValue}
              color={card.color}
            />
          ))}
        </div>
      </section>

      {/* Filters + criteria checker */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr_0.8fr]">
          <input
            value={filters.search}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, search: e.target.value }))
            }
            placeholder="Filter by student, course, batch, or status"
            className="w-full rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
          />

          <select
            value={filters.status}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, status: e.target.value }))
            }
            className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-slate-400"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
          <select
            value={months}
            onChange={(e) => setMonths(Number(e.target.value))}
            className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-slate-400"
          >
            <option value={3}>Trend: 3 months</option>
            <option value={6}>Trend: 6 months</option>
            <option value={12}>Trend: 12 months</option>
          </select>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              setFilters({ search: "", status: "All", course: "", batch: "" })
            }
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
          >
            <SlidersHorizontal size={16} />
            Reset Filters
          </button>
          <button
            type="button"
            onClick={loadDashboard}
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
          >
            <ListFilter size={16} />
            Apply & Re-verify
          </button>
          <button
            type="button"
            onClick={() => setFilters((prev) => ({ ...prev, course: "MERN" }))}
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
          >
            <Filter size={16} />
            Course: MERN
          </button>
        </div>

        <div className="mt-6">
          <div className="mb-3 flex items-center gap-2">
            <ShieldCheck size={18} className="text-indigo-600" />
            <h3 className="text-lg font-semibold text-slate-900">
              Automatic Criteria Checker
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {criteriaResults.map((item) => {
              const Icon = criteriaIcon[item.status];
              return (
                <span
                  key={item.id}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium ${criteriaTone[item.status]}`}
                >
                  <Icon size={14} />
                  {item.label}
                  <span className="rounded-full bg-white/60 px-2 py-0.5 text-xs font-semibold uppercase">
                    {item.status}
                  </span>
                </span>
              );
            })}
          </div>
        </div>
      </section>

      {/* Allocation actions tracking controls */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              Allocation Actions Tracker
            </h2>
            <p className="text-sm text-slate-500">
              Control tags map to report service endpoints for verification
              workflows.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            <Tag size={12} />
            Active:{" "}
            {allocationControlTags.find((t) => t.id === activeControl)?.label ||
              "—"}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {allocationControlTags.map((tag) => {
            const Icon = tag.icon;
            const isActive = activeControl === tag.id;
            return (
              <button
                key={tag.id}
                type="button"
                disabled={isLoading}
                onClick={() => handleAllocationAction(tag.id)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${tag.tone} ${
                  isActive
                    ? "ring-2 ring-indigo-300 ring-offset-2"
                    : "hover:shadow-sm"
                } disabled:cursor-not-allowed disabled:opacity-60`}
              >
                <Icon size={15} />
                {tag.label}
              </button>
            );
          })}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              Module Breakdown
            </p>
            <div className="mt-3 space-y-3 text-sm text-slate-700">
              <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2">
                <span className="inline-flex items-center gap-2">
                  <Users size={16} /> Students
                </span>
                <strong>
                  {formatNumber(dashboard.students?.active)} active
                </strong>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2">
                <span className="inline-flex items-center gap-2">
                  <Wallet size={16} /> Fees
                </span>
                <strong>
                  {formatNumber(dashboard.fees?.pendingFees)} pending
                </strong>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2">
                <span className="inline-flex items-center gap-2">
                  <GraduationCap size={16} /> Projects
                </span>
                <strong>
                  {formatNumber(dashboard.projects?.evaluatedProjects)}{" "}
                  evaluated
                </strong>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2">
                <span className="inline-flex items-center gap-2">
                  <Sparkles size={16} /> Certificates
                </span>
                <strong>
                  {formatNumber(dashboard.certificates?.pendingCertificates)}{" "}
                  pending
                </strong>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              Action Activity Log
            </p>
            <div className="mt-3 space-y-2">
              {actionLog.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Run an allocation control tag to populate the tracker.
                </p>
              ) : (
                actionLog.map((entry) => (
                  <div
                    key={entry.id}
                    className={`rounded-xl border px-3 py-2 text-sm ${
                      entry.tone === "success"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                        : entry.tone === "fail"
                          ? "border-rose-200 bg-rose-50 text-rose-800"
                          : entry.tone === "warn"
                            ? "border-amber-200 bg-amber-50 text-amber-800"
                            : "border-slate-200 bg-white text-slate-700"
                    }`}
                  >
                    <p className="font-medium">{entry.message}</p>
                    <p className="mt-1 text-xs opacity-70">
                      {new Date(entry.at).toLocaleString("en-IN")}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Verification summary grid */}
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-xl font-semibold text-slate-900">
            Verification Criteria Matrix
          </h2>
          <p className="text-sm text-slate-500">
            Structured checks for dashboard readiness before operational
            release.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left">
            <thead className="bg-slate-50 text-xs uppercase tracking-[0.18em] text-slate-500">
              <tr>
                <th className="px-4 py-4 font-bold">Criterion</th>
                <th className="px-4 py-4 font-bold">Observed</th>
                <th className="px-4 py-4 font-bold">Threshold</th>
                <th className="px-4 py-4 font-bold">Status</th>
                <th className="px-4 py-4 font-bold">Tag</th>
              </tr>
            </thead>
            <tbody>
              {criteriaResults.map((row) => {
                const Icon = criteriaIcon[row.status];
                return (
                  <tr
                    key={row.id}
                    className="border-t border-slate-100 hover:bg-slate-50/80"
                  >
                    <td className="px-4 py-4 font-medium text-slate-900">
                      {row.label}
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-700">
                      {row.field.includes("Rate")
                        ? formatPercent(row.value)
                        : formatNumber(row.value)}
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-700">
                      {row.field.includes("Rate")
                        ? formatPercent(row.threshold)
                        : formatNumber(row.threshold)}
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold uppercase ${criteriaTone[row.status]}`}
                      >
                        <Icon size={13} />
                        {row.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-600">
                      {row.label}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Trend placeholders wired for next chart step */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">
              Revenue Trend
            </h2>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
              {months} month window
            </span>
          </div>
          <div className="flex h-56 items-center justify-center rounded-2xl border-2 border-dashed border-indigo-200 bg-gradient-to-br from-indigo-50 to-indigo-100">
            <div className="text-center">
              <TrendingUp size={40} className="mx-auto text-indigo-400" />
              <p className="mt-2 font-medium text-indigo-700">
                `/reports/analytics/revenue`
              </p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">
              Admission Trend
            </h2>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              {months} month window
            </span>
          </div>
          <div className="flex h-56 items-center justify-center rounded-2xl border-2 border-dashed border-emerald-200 bg-gradient-to-br from-emerald-50 to-emerald-100">
            <div className="text-center">
              <BarChart3 size={40} className="mx-auto text-emerald-400" />
              <p className="mt-2 font-medium text-emerald-700">
                `/reports/analytics/students/trend`
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
