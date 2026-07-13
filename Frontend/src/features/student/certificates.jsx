"use client";

import React, { useState, useEffect } from "react";
import {
  Download,
  CheckCircle,
  Clock,
  AlertCircle,
  RefreshCw,
  Search,
  X,
  Award,
  Calendar,
  Lock
} from "lucide-react";
import studentService from "@/services/student.service";
import AnalyticsCard from "@/shared/components/dashboard/AnalyticsCard";

export default function StudentCertificatesPage() {
  const [certificates, setCertificates] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("All");
  const [downloadingCourseId, setDownloadingCourseId] = useState(null);

  const fetchCertificates = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await studentService.getCertificates();
      if (res.success) {
        setCertificates(res.certificates || []);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load certificates");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCertificates();
  }, []);

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Calculate stats
  const calculateStats = () => {
    const total = certificates.length;
    const issued = certificates.filter((c) => c.issued).length;
    const pending = certificates.filter((c) => !c.issued).length;
    return {
      total,
      issued,
      pending,
    };
  };

  const stats = calculateStats();

  // Filter certificates
  const filteredCertificates = certificates.filter((cert) => {
    const matchesSearch =
      !searchQuery ||
      cert.courseName.toLowerCase().includes(searchQuery.toLowerCase());
    
    let matchesStatus = true;
    if (selectedFilter === "ISSUED") {
      matchesStatus = cert.issued;
    } else if (selectedFilter === "PENDING") {
      matchesStatus = !cert.issued;
    }
    
    return matchesSearch && matchesStatus;
  });

  // Download certificate
  const handleDownload = async (courseId, courseName) => {
    setDownloadingCourseId(courseId);
    try {
      const blob = await studentService.downloadCertificate(courseId);
      studentService.downloadFile(blob, `certificate-${courseName.replace(/\s+/g, "-").toLowerCase()}.pdf`);
    } catch (err) {
      alert("Failed to download certificate. Please try again later.");
    } finally {
      setDownloadingCourseId(null);
    }
  };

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
          onClick={fetchCertificates}
          className="btn-secondary flex items-center gap-2"
          disabled={isLoading}
        >
          <RefreshCw size={18} className={isLoading ? "animate-spin" : ""} />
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnalyticsCard
          title="Total Courses"
          value={stats.total}
          icon={<Award size={28} />}
          color="blue"
        />

        <AnalyticsCard
          title="Certificates Ready"
          value={stats.issued}
          icon={<CheckCircle size={28} />}
          color="green"
        />

        <AnalyticsCard
          title="Locked"
          value={stats.pending}
          icon={<Clock size={28} />}
          color="yellow"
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
              placeholder="Search by course name..."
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
              <option value="ISSUED">Ready</option>
              <option value="PENDING">Locked</option>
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
            <p className="text-gray-500 text-lg">No certificates available.</p>
          </div>
        ) : (
          filteredCertificates.map((certificate) => (
            <div
              key={certificate.courseId}
              className={`card flex flex-col justify-between border ${
                certificate.issued 
                  ? "border-emerald-100 bg-white hover:shadow-lg transition-shadow duration-200" 
                  : "border-gray-200 bg-gray-50/50"
              }`}
            >
              <div>
                {/* Certificate Preview Placeholder */}
                <div className={`h-40 rounded-xl mb-4 flex items-center justify-center ${
                  certificate.issued 
                    ? "bg-gradient-to-br from-emerald-500 to-teal-600" 
                    : "bg-slate-200"
                }`}>
                  {certificate.issued ? (
                    <Award size={48} className="text-white opacity-95 animate-bounce" />
                  ) : (
                    <Lock size={48} className="text-slate-400" />
                  )}
                </div>

                {/* Certificate Info */}
                <div className="mb-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-bold text-gray-900 line-clamp-2">
                      {certificate.courseName}
                    </h3>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                        certificate.issued
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-gray-100 text-gray-600 border-gray-200"
                      }`}
                    >
                      {certificate.issued ? "Ready" : "Locked"}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {/* Course Progress */}
                    <div>
                      <div className="flex justify-between text-xs font-bold text-gray-500 mb-1">
                        <span>Course Progress</span>
                        <span>{certificate.progress || 0}%</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            certificate.issued ? "bg-emerald-500" : "bg-amber-500"
                          }`}
                          style={{ width: `${certificate.progress || 0}%` }}
                        ></div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs font-bold text-gray-500 pt-1">
                      <Calendar size={14} />
                      <span>
                        {certificate.issued
                          ? `Completed: ${formatDate(certificate.completionDate)}`
                          : "Complete the course to unlock your certificate."}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-2">
                {certificate.issued ? (
                  <button
                    onClick={() => handleDownload(certificate.courseId, certificate.courseName)}
                    disabled={downloadingCourseId === certificate.courseId}
                    className="btn-primary w-full flex items-center justify-center gap-2"
                  >
                    {downloadingCourseId === certificate.courseId ? (
                      <>
                        <RefreshCw size={18} className="animate-spin" />
                        Downloading...
                      </>
                    ) : (
                      <>
                        <Download size={18} />
                        Download Certificate
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    disabled
                    className="btn-secondary w-full opacity-60 cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <Lock size={18} />
                    Certificate Locked
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
