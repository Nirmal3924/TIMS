"use client";

import { useState } from "react";
import {
  Download,
  CheckCircle,
  Clock,
  AlertCircle,
  RefreshCw,
  Search,
  X,
  Eye,
  FileText,
  Award,
  Calendar,
} from "lucide-react";
import AnalyticsCard from "@/components/dashboard/AnalyticsCard";

// Mock data for demo
const mockCertificates = [
  {
    id: "1",
    studentId: "1",
    title: "Full Stack Web Development",
    description:
      "Successfully completed the Full Stack Web Development program with distinction",
    issueDate: "2024-05-15",
    expiryDate: null,
    status: "ISSUED",
    certificateNumber: "TIMS-2024-WD-001",
    downloadUrl: "#",
    batch: "Web Development Batch 2024",
    grade: "A",
  },
  {
    id: "2",
    studentId: "1",
    title: "Data Structures & Algorithms",
    description: "Completed the DSA program",
    issueDate: null,
    expiryDate: null,
    status: "PENDING",
    certificateNumber: null,
    downloadUrl: null,
    batch: "DSA Batch 2024",
    grade: null,
  },
  {
    id: "3",
    studentId: "1",
    title: "Frontend Development",
    description: "Specialized frontend development certification",
    issueDate: "2024-04-01",
    expiryDate: "2027-04-01",
    status: "ISSUED",
    certificateNumber: "TIMS-2024-FE-012",
    downloadUrl: "#",
    batch: "Frontend Batch 2024",
    grade: "B+",
  },
];

export default function StudentCertificatesPage() {
  // ============================================
  // LOCAL STATE
  // ============================================

  const [certificates, setCertificates] = useState(mockCertificates);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("All");
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  // ============================================
  // HELPERS
  // ============================================

  const getStatusColor = (status) => {
    const colors = {
      ISSUED: "bg-emerald-100 text-emerald-800 border-emerald-300",
      PENDING: "bg-amber-100 text-amber-800 border-amber-300",
      REVOKED: "bg-red-100 text-red-800 border-red-300",
    };
    return colors[status] || colors.PENDING;
  };

  const getStatusIcon = (status) => {
    const icons = {
      ISSUED: <CheckCircle size={16} />,
      PENDING: <Clock size={16} />,
      REVOKED: <AlertCircle size={16} />,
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

  const getGradeColor = (grade) => {
    if (!grade) return "bg-gray-100 text-gray-800";
    const gradeColors = {
      "A+": "bg-emerald-100 text-emerald-800",
      A: "bg-emerald-100 text-emerald-800",
      "B+": "bg-blue-100 text-blue-800",
      B: "bg-blue-100 text-blue-800",
      C: "bg-amber-100 text-amber-800",
      D: "bg-orange-100 text-orange-800",
      F: "bg-red-100 text-red-800",
    };
    return gradeColors[grade] || "bg-gray-100 text-gray-800";
  };

  // Calculate stats
  const calculateStats = () => {
    const total = certificates.length;
    const issued = certificates.filter((c) => c.status === "ISSUED").length;
    const pending = certificates.filter((c) => c.status === "PENDING").length;
    const revoked = certificates.filter((c) => c.status === "REVOKED").length;
    return {
      total,
      issued,
      pending,
      revoked,
    };
  };

  const stats = calculateStats();

  // Filter certificates
  const filteredCertificates = certificates.filter((cert) => {
    const matchesSearch =
      !searchQuery ||
      cert.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cert.certificateNumber
        ?.toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      cert.batch.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      selectedFilter === "All" || cert.status === selectedFilter;
    return matchesSearch && matchesStatus;
  });

  // Download certificate
  const handleDownload = (certificate) => {
    alert(`Downloading ${certificate.title} certificate...`);
  };

  // Preview certificate
  const handlePreview = (certificate) => {
    setSelectedCertificate(certificate);
    setIsPreviewOpen(true);
  };

  // Close preview
  const closePreview = () => {
    setIsPreviewOpen(false);
    setSelectedCertificate(null);
  };

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Certificates</h1>
          <p className="text-gray-600 mt-1">
            View and download your earned certificates
          </p>
        </div>
        <button
          onClick={() => setCertificates(mockCertificates)}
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
            onClick={() => setError(null)}
            className="text-red-600 hover:text-red-800"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <AnalyticsCard
          title="Total Certificates"
          value={stats.total}
          icon={<Award size={28} />}
          color="blue"
        />

        <AnalyticsCard
          title="Issued"
          value={stats.issued}
          icon={<CheckCircle size={28} />}
          color="green"
        />

        <AnalyticsCard
          title="Pending"
          value={stats.pending}
          icon={<Clock size={28} />}
          color="yellow"
        />

        <AnalyticsCard
          title="Revoked"
          value={stats.revoked}
          icon={<AlertCircle size={28} />}
          color="red"
        />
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
              placeholder="Search by certificate name, number, or batch..."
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

          {/* Filter */}
          <div className="flex items-center gap-2">
            <select
              value={selectedFilter}
              onChange={(e) => setSelectedFilter(e.target.value)}
              className="input-field"
            >
              <option value="All">All Status</option>
              <option value="ISSUED">Issued</option>
              <option value="PENDING">Pending</option>
              <option value="REVOKED">Revoked</option>
            </select>
          </div>
        </div>
      </div>

      {/* Certificates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="card animate-pulse">
              <div className="h-40 bg-gray-200 rounded-lg mb-4"></div>
              <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
              <div className="h-10 bg-gray-200 rounded"></div>
            </div>
          ))
        ) : filteredCertificates.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <Award size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-500 text-lg">No certificates found</p>
          </div>
        ) : (
          filteredCertificates.map((certificate) => (
            <div
              key={certificate.id}
              className="card hover:shadow-lg transition-shadow duration-200"
            >
              {/* Certificate Preview */}
              <div className="h-40 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg mb-4 flex items-center justify-center">
                <Award size={48} className="text-white opacity-80" />
              </div>

              {/* Certificate Info */}
              <div className="mb-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
                    {certificate.title}
                  </h3>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(certificate.status)}`}
                  >
                    {getStatusIcon(certificate.status)}
                    {certificate.status.replace("_", " ")}
                  </span>
                </div>

                <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                  {certificate.description}
                </p>

                <div className="space-y-2">
                  {certificate.certificateNumber && (
                    <div className="flex items-center gap-2 text-sm">
                      <FileText size={14} className="text-gray-500" />
                      <span className="text-gray-700">
                        {certificate.certificateNumber}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-sm">
                    <Calendar size={14} className="text-gray-500" />
                    <span className="text-gray-700">
                      {certificate.status === "ISSUED"
                        ? `Issued: ${formatDate(certificate.issueDate)}`
                        : "Pending Issue"}
                    </span>
                  </div>

                  {certificate.grade && (
                    <div className="flex items-center gap-2 text-sm">
                      <Award size={14} className="text-gray-500" />
                      <span
                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getGradeColor(certificate.grade)}`}
                      >
                        Grade: {certificate.grade}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-sm">
                    <FileText size={14} className="text-gray-500" />
                    <span className="text-gray-700">{certificate.batch}</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                {certificate.status === "ISSUED" && (
                  <>
                    <button
                      onClick={() => handlePreview(certificate)}
                      className="btn-secondary flex-1 flex items-center justify-center gap-2"
                    >
                      <Eye size={18} />
                      Preview
                    </button>
                    <button
                      onClick={() => handleDownload(certificate)}
                      className="btn-primary flex-1 flex items-center justify-center gap-2"
                    >
                      <Download size={18} />
                      Download
                    </button>
                  </>
                )}

                {certificate.status === "PENDING" && (
                  <div className="flex-1">
                    <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-center">
                      <Clock size={16} className="inline mr-1" />
                      Waiting for verification
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Certificate Preview Modal */}
      {isPreviewOpen && selectedCertificate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black bg-opacity-50"
            onClick={closePreview}
          />

          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-3xl mx-4 max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">
                Certificate Preview
              </h2>
              <button
                type="button"
                onClick={closePreview}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={24} className="text-gray-500" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6">
              {/* Certificate Preview */}
              <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-200 rounded-lg p-8 mb-6">
                <div className="text-center space-y-6">
                  <Award size={64} className="mx-auto text-indigo-600" />
                  <div>
                    <p className="text-lg text-gray-600 mb-2">
                      Certificate of Completion
                    </p>
                    <h3 className="text-3xl font-bold text-gray-900">
                      {selectedCertificate.title}
                    </h3>
                  </div>
                  <div className="border-t border-b border-indigo-200 py-4">
                    <p className="text-gray-600 mb-1">This certifies that</p>
                    <p className="text-2xl font-semibold text-gray-900">
                      Student Name
                    </p>
                    <p className="text-gray-600 mt-1">
                      has successfully completed the program
                    </p>
                  </div>
                  <div className="flex justify-center gap-8">
                    <div>
                      <p className="text-sm text-gray-600">
                        Certificate Number
                      </p>
                      <p className="font-semibold text-gray-900">
                        {selectedCertificate.certificateNumber}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Issue Date</p>
                      <p className="font-semibold text-gray-900">
                        {formatDate(selectedCertificate.issueDate)}
                      </p>
                    </div>
                    {selectedCertificate.grade && (
                      <div>
                        <p className="text-sm text-gray-600">Grade</p>
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${getGradeColor(selectedCertificate.grade)}`}
                        >
                          {selectedCertificate.grade}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Certificate Details */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Description</p>
                  <p className="text-gray-900">
                    {selectedCertificate.description}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Batch</p>
                  <p className="text-gray-900">{selectedCertificate.batch}</p>
                </div>
                {selectedCertificate.expiryDate && (
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Expires On</p>
                    <p className="text-gray-900">
                      {formatDate(selectedCertificate.expiryDate)}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-200 flex gap-2">
              <button onClick={closePreview} className="btn-secondary flex-1">
                Close
              </button>
              <button
                onClick={() => handleDownload(selectedCertificate)}
                className="btn-primary flex-1 flex items-center justify-center gap-2"
              >
                <Download size={18} />
                Download Certificate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
