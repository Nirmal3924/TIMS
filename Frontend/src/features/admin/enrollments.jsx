"use client";

import { useState, useEffect } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  Award,
  Search,
  Filter,
  X,
  FileCheck,
  ClipboardList,
  Eye,
  RefreshCw,
  Clock,
  Sparkles,
} from "lucide-react";
import hrService from "@/services/hr.service";

// High-fidelity fallback dataset matching Student, Enrollment, and Certificate models
const MOCK_APPROVALS = [
  {
    id: "appr-1",
    studentId: "std-901",
    fullName: "Aarav Mehta",
    email: "aarav.m@gmail.com",
    course: "Full Stack Development",
    batch: "FS-2026-A",
    progress: 100.0,
    grade: "A",
    enrollmentStatus: "Active",
    certificateStatus: "PENDING",
    certificateNo: null,
    issueDate: null,
  },
  {
    id: "appr-2",
    studentId: "std-902",
    fullName: "Ishita Roy",
    email: "ishita.r@gmail.com",
    course: "Data Science & AI",
    batch: "DS-2026-B",
    progress: 94.5,
    grade: "A+",
    enrollmentStatus: "Active",
    certificateStatus: "PENDING",
    certificateNo: null,
    issueDate: null,
  },
  {
    id: "appr-3",
    studentId: "std-903",
    fullName: "Kabir Malhotra",
    email: "kabir.m@gmail.com",
    course: "UI/UX Design",
    batch: "UI-2026-A",
    progress: 100.0,
    grade: "A+",
    enrollmentStatus: "Completed",
    certificateStatus: "ISSUED",
    certificateNo: "CERT-2026-8802",
    issueDate: "2026-06-01T10:00:00.000Z",
  },
  {
    id: "appr-4",
    studentId: "std-904",
    fullName: "Rohan Das",
    email: "rohan.das@gmail.com",
    course: "Full Stack Development",
    batch: "FS-2026-A",
    progress: 100.0,
    grade: "B+",
    enrollmentStatus: "Completed",
    certificateStatus: "PENDING",
    certificateNo: null,
    issueDate: null,
  },
  {
    id: "appr-5",
    studentId: "std-905",
    fullName: "Sneha Patel",
    email: "sneha.p@gmail.com",
    course: "Mobile App Development",
    batch: "MD-2026-A",
    progress: 68.0,
    grade: "C",
    enrollmentStatus: "Active",
    certificateStatus: "PENDING",
    certificateNo: null,
    issueDate: null,
  },
];

export default function AdminEnrollmentsPage() {
  const [approvals, setApprovals] = useState([]);
  const [filteredApprovals, setFilteredApprovals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [progressFilter, setProgressFilter] = useState("All"); // All, Completed (100%), InProgress
  const [statusFilter, setStatusFilter] = useState("All"); // All, PENDING, ISSUED

  // Modal State
  const [selectedAudit, setSelectedAudit] = useState(null);
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);

  const fetchApprovalsData = async () => {
    setLoading(true);
    try {
      // Fetching all student records from HR service
      const res = await hrService.getAllEnrollments();
      if (res?.success && res.data?.length > 0) {
        // Build approval statuses dynamically from database records
        const mapped = res.data.map((enr) => ({
          id: enr.id,
          studentId: enr.student?.studentId || `std-${enr.id}`,
          fullName: enr.student?.fullName || "Unknown",
          email: enr.student?.email || "",
          course: enr.course?.name || "General Training",
          batch: enr.batch?.batchCode || "N/A",
          progress: Number(enr.progress || 0),
          grade: enr.grade || "N/A",
          enrollmentStatus: enr.status,
          certificateStatus: enr.status === "Completed" ? "ISSUED" : "PENDING",
          certificateNo: enr.status === "Completed" ? `CERT-2026-${enr.id}` : null,
          issueDate: enr.completedAt || null,
        }));
        setApprovals(mapped);
      } else {
        setApprovals(MOCK_APPROVALS);
      }
    } catch (error) {
      console.warn("Unable to fetch live students. Using fallback models:", error);
      setApprovals(MOCK_APPROVALS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovalsData();
  }, []);

  // Filter application logic
  useEffect(() => {
    let output = approvals;

    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      output = output.filter(
        (a) =>
          a.fullName.toLowerCase().includes(q) ||
          a.batch.toLowerCase().includes(q) ||
          a.course.toLowerCase().includes(q)
      );
    }

    if (progressFilter === "Completed") {
      output = output.filter((a) => a.progress === 100);
    } else if (progressFilter === "InProgress") {
      output = output.filter((a) => a.progress < 100);
    }

    if (statusFilter !== "All") {
      output = output.filter((a) => a.certificateStatus === statusFilter);
    }

    setFilteredApprovals(output);
  }, [approvals, searchQuery, progressFilter, statusFilter]);

  // Certificate Issuance Engine
  const handleIssueCertificate = async (id, name) => {
    const confirmIssue = confirm(`Confirm certificate issuance authorization for ${name}?`);
    if (!confirmIssue) return;

    try {
      const res = await hrService.updateEnrollmentClearance(id, {
        status: "Completed",
        remarks: "Clearance approved & certificate issued by Admin"
      });
      if (res.success) {
        setSuccessMessage(`Certificate successfully generated and dispatched!`);
        fetchApprovalsData();
        setTimeout(() => setSuccessMessage(null), 4000);
      }
    } catch (err) {
      console.error(err);
      alert(err.message || "Failed to issue certificate");
    }
  };

  // Revert/Hold status
  const handleHoldCertificate = async (id, name) => {
    const confirmHold = confirm(`Place certificate issuance on hold for ${name}?`);
    if (!confirmHold) return;

    try {
      const res = await hrService.updateEnrollmentClearance(id, {
        status: "Active",
        remarks: "Clearance placed on hold by Admin"
      });
      if (res.success) {
        setSuccessMessage(`Issuance hold updated on student registry.`);
        fetchApprovalsData();
        setTimeout(() => setSuccessMessage(null), 4000);
      }
    } catch (err) {
      console.error(err);
      alert(err.message || "Failed to place hold");
    }
  };

  // Metric computations
  const totalPending = approvals.filter((a) => a.certificateStatus === "PENDING" && a.progress === 100).length;
  const totalIssued = approvals.filter((a) => a.certificateStatus === "ISSUED").length;
  const avgProgress = (approvals.reduce((sum, a) => sum + a.progress, 0) / approvals.length || 0).toFixed(1);

  return (
    <div className="space-y-6 p-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 to-indigo-950 p-6 rounded-3xl border border-slate-800 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-2xl border border-indigo-500/20">
            <Sparkles size={24} />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-white">Student Enrollments & Clearance</h1>
            <p className="text-slate-400 text-xs mt-1">
              Audit student performance thresholds, verify course completion metrics and issue digital graduation certificates.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchApprovalsData}
            className="p-3 bg-slate-950/60 hover:bg-slate-900 border border-slate-800 text-slate-350 rounded-2xl transition-all shadow-sm flex items-center justify-center"
            title="Refresh database"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          </button>
          <button
            onClick={fetchApprovalsData}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-indigo-650 hover:from-indigo-600 hover:to-indigo-700 text-white font-extrabold text-xs rounded-2xl shadow-lg transition-all"
          >
            Re-evaluate DB
          </button>
        </div>
      </div>

      {/* KPI Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-rose-50 text-rose-600 rounded-xl border border-rose-100">
            <Clock size={22} />
          </div>
          <div>
            <span className="text-gray-500 text-xs font-semibold uppercase block">Ready for Clearance</span>
            <span className="text-2xl font-black text-gray-900 mt-1 block">
              {totalPending} <span className="text-gray-400 text-sm font-normal">Pending</span>
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-green-50 text-green-600 rounded-xl border border-green-100">
            <Award size={22} />
          </div>
          <div>
            <span className="text-gray-500 text-xs font-semibold uppercase block">Issued Certificates</span>
            <span className="text-2xl font-black text-gray-900 mt-1 block">
              {totalIssued} <span className="text-gray-400 text-sm font-normal">Graduated</span>
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl border border-blue-100">
            <FileCheck size={22} />
          </div>
          <div>
            <span className="text-gray-500 text-xs font-semibold uppercase block">Average Course Progress</span>
            <span className="text-2xl font-black text-gray-900 mt-1 block">{avgProgress}%</span>
          </div>
        </div>
      </div>

      {/* Success Alert */}
      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3.5 rounded-xl flex items-center gap-2.5 text-sm">
          <CheckCircle2 size={18} className="text-green-600" />
          <span className="font-medium">{successMessage}</span>
        </div>
      )}

      {/* Control filters bar */}
      <div className="bg-white p-4 border border-gray-100 rounded-2xl shadow-sm flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by student name, course or batch code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-gray-800 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter size={14} className="text-gray-400" />
            <select
              value={progressFilter}
              onChange={(e) => setProgressFilter(e.target.value)}
              className="bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-gray-700 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer"
            >
              <option value="All">All Progress Rates</option>
              <option value="Completed">Completed (100%)</option>
              <option value="InProgress">In Progress (&lt;100%)</option>
            </select>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-gray-700 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer"
          >
            <option value="All">All Certificate Status</option>
            <option value="PENDING">Pending (Drafts)</option>
            <option value="ISSUED">Issued (Authorized)</option>
          </select>
        </div>
      </div>

      {/* Audit table grid */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <RefreshCw className="animate-spin text-blue-500" size={30} />
            <p className="text-gray-500 text-xs font-medium">Validating student registers...</p>
          </div>
        ) : filteredApprovals.length === 0 ? (
          <div className="text-center py-20">
            <ClipboardList size={48} className="mx-auto text-gray-400 mb-3" />
            <p className="text-gray-700 font-semibold text-lg">No Pending Approvals Available</p>
            <p className="text-gray-500 text-xs mt-1">Adjust search parameters or check other tabs.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-250 bg-gray-50/50 text-gray-600 font-semibold text-xs uppercase tracking-wider">
                  <th className="p-4">Student & ID</th>
                  <th className="p-4">Assigned Course & Batch</th>
                  <th className="p-4">Progress Score</th>
                  <th className="p-4">Grade</th>
                  <th className="p-4">Certificate ID</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700 text-sm">
                {filteredApprovals.map((a) => (
                  <tr key={a.id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4">
                      <div>
                        <div className="font-bold text-gray-900 text-sm">{a.fullName}</div>
                        <div className="text-xs text-gray-500">{a.email} • {a.studentId}</div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="font-semibold text-gray-800">{a.course}</div>
                      <div className="text-xs text-gray-500">Batch: {a.batch}</div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-20 bg-gray-100 border border-gray-200 rounded-full h-2 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${a.progress === 100 ? "bg-emerald-500" : "bg-blue-500"}`}
                            style={{ width: `${a.progress}%` }}
                          />
                        </div>
                        <span className={`text-xs font-bold ${a.progress === 100 ? "text-green-600" : "text-gray-700"}`}>
                          {a.progress.toFixed(0)}%
                        </span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 bg-gray-50 border border-gray-200 rounded font-mono text-xs text-gray-800">
                        {a.grade || "N/A"}
                      </span>
                    </td>
                    <td className="p-4 font-mono text-xs font-bold text-blue-600">
                      {a.certificateNo || "None"}
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider ${
                          a.certificateStatus === "ISSUED"
                            ? "bg-green-50 text-green-700 border border-green-200"
                            : "bg-yellow-50 text-yellow-750 border border-yellow-250"
                        }`}
                      >
                        {a.certificateStatus}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2.5">
                        <button
                          onClick={() => {
                            setSelectedAudit(a);
                            setIsAuditModalOpen(true);
                          }}
                          className="p-1.5 hover:bg-blue-50 hover:text-blue-600 text-gray-500 rounded-lg transition-colors"
                          title="Audit records"
                        >
                          <Eye size={16} />
                        </button>
                        {a.certificateStatus === "PENDING" ? (
                          <button
                            onClick={() => handleIssueCertificate(a.id, a.fullName)}
                            disabled={a.progress < 100}
                            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                              a.progress === 100
                                ? "bg-blue-50 hover:bg-blue-600 hover:text-white border-blue-200 text-blue-600"
                                : "bg-gray-50 border-gray-200 text-gray-400 cursor-not-allowed"
                            }`}
                            title={a.progress < 100 ? "Requires 100% course progression" : "Authorize certificate"}
                          >
                            <Award size={14} />
                            Issue
                          </button>
                        ) : (
                          <button
                            onClick={() => handleHoldCertificate(a.id, a.fullName)}
                            className="flex items-center gap-1 px-3 py-1.5 bg-rose-50 hover:bg-rose-600 hover:text-white border border-rose-200 text-rose-600 rounded-lg text-xs font-bold transition-all"
                            title="Place clearance hold"
                          >
                            <AlertTriangle size={14} />
                            Hold
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Audit Modal */}
      {isAuditModalOpen && selectedAudit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsAuditModalOpen(false)} />
          <div className="relative bg-white w-full max-w-md rounded-2xl border border-gray-100 shadow-2xl p-6 text-gray-800">
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="font-mono text-xs text-gray-500 block">ENROLLMENT AUDIT CARD</span>
                <h3 className="text-lg font-bold text-gray-900 mt-1">{selectedAudit.fullName}</h3>
              </div>
              <button onClick={() => setIsAuditModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="p-3 bg-gray-50/50 rounded-xl border border-gray-150">
                <div className="text-gray-500 font-bold uppercase tracking-wider mb-1">Prisma Entity Mapping</div>
                <div className="space-y-1 mt-2 text-gray-700">
                  <div className="flex justify-between">
                    <span>student_id (PK):</span>
                    <span className="font-mono text-blue-600">{selectedAudit.studentId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>associated_course:</span>
                    <span className="font-semibold text-gray-850">{selectedAudit.course}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>current_batch:</span>
                    <span className="font-mono text-gray-500">{selectedAudit.batch}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-gray-50/50 rounded-xl border border-gray-150">
                  <span className="text-gray-500 font-semibold block">Progression Score</span>
                  <span className="text-sm font-bold text-gray-900 mt-1 block">{selectedAudit.progress}%</span>
                </div>
                <div className="p-3 bg-gray-50/50 rounded-xl border border-gray-150">
                  <span className="text-gray-500 font-semibold block">Evaluation Grade</span>
                  <span className="text-sm font-bold text-green-600 mt-1 block">{selectedAudit.grade}</span>
                </div>
              </div>

              <div className="p-3 bg-gray-50/50 rounded-xl border border-gray-150 text-gray-700">
                <div className="text-gray-500 font-bold uppercase tracking-wider mb-1">Graduation Status</div>
                <div className="flex items-center gap-2 mt-2">
                  <Award size={16} className={selectedAudit.certificateStatus === "ISSUED" ? "text-green-600" : "text-yellow-600"} />
                  <div>
                    <span className="font-bold block text-gray-850">
                      {selectedAudit.certificateStatus === "ISSUED" ? "Certificate Verified" : "Awaiting Clearance"}
                    </span>
                    <span className="text-[10px] text-gray-500">
                      {selectedAudit.certificateStatus === "ISSUED"
                        ? `ID: ${selectedAudit.certificateNo} • Issued: ${new Date(selectedAudit.issueDate).toLocaleDateString()}`
                        : "Requires 100% progress threshold before issuance confirmation."}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
