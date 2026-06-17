"use client";

import { useEffect, useState } from "react";
import {
  Upload,
  ExternalLink,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Plus,
  FileText,
} from "lucide-react";
import useProjectStore from "@/store/projectStore";
import AnalyticsCard from "@/components/dashboard/AnalyticsCard";

const Github = (props) => (
  <svg
    viewBox="0 0 24 24"
    width="24"
    height="24"
    stroke="currentColor"
    strokeWidth="2"
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
  </svg>
);

export default function StudentProjectsPage() {
  // ============================================
  // STATE MANAGEMENT
  // ============================================

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    githubUrl: "",
    liveUrl: "",
    technology: "",
  });

  // ============================================
  // STORE STATE & ACTIONS
  // ============================================

  const {
    projects,
    isLoading,
    isSubmitting,
    error,
    fetchProjects,
    createProject,
    clearErrors,
  } = useProjectStore();

  // ============================================
  // LIFECYCLE HOOKS
  // ============================================

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  // ============================================
  // EVENT HANDLERS
  // ============================================

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createProject(formData);
      setIsModalOpen(false);
      setFormData({
        title: "",
        description: "",
        githubUrl: "",
        liveUrl: "",
        technology: "",
      });
    } catch (err) {
      console.error("Failed to create project:", err);
    }
  };

  const handleViewProject = (project) => {
    setSelectedProject(project);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedProject(null);
  };

  // ============================================
  // HELPER FUNCTIONS
  // ============================================

  const getStatusBadge = (status) => {
    const styles = {
      PENDING: "bg-yellow-100 text-yellow-800",
      IN_PROGRESS: "bg-blue-100 text-blue-800",
      SUBMITTED: "bg-purple-100 text-purple-800",
      EVALUATED: "bg-green-100 text-green-800",
    };

    const icons = {
      PENDING: <Clock size={14} />,
      IN_PROGRESS: <Clock size={14} />,
      SUBMITTED: <FileText size={14} />,
      EVALUATED: <CheckCircle size={14} />,
    };

    return (
      <span
        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${styles[status] || "bg-gray-100 text-gray-800"}`}
      >
        {icons[status]}
        {status.replace("_", " ")}
      </span>
    );
  };

  const getGrade = (marks) => {
    if (marks === null || marks === undefined) return null;
    if (marks >= 90)
      return { grade: "A+", color: "text-emerald-600 bg-emerald-50" };
    if (marks >= 80)
      return { grade: "A", color: "text-emerald-500 bg-emerald-50" };
    if (marks >= 70) return { grade: "B+", color: "text-blue-600 bg-blue-50" };
    if (marks >= 60) return { grade: "B", color: "text-blue-500 bg-blue-50" };
    if (marks >= 50) return { grade: "C", color: "text-amber-600 bg-amber-50" };
    if (marks >= 40)
      return { grade: "D", color: "text-orange-600 bg-orange-50" };
    return { grade: "F", color: "text-red-600 bg-red-50" };
  };

  // Calculate stats
  const stats = {
    total: projects.length,
    submitted: projects.filter(
      (p) => p.status === "SUBMITTED" || p.status === "EVALUATED",
    ).length,
    evaluated: projects.filter((p) => p.status === "EVALUATED").length,
    averageMarks:
      projects.filter((p) => p.marks !== null).length > 0
        ? (
            projects
              .filter((p) => p.marks !== null)
              .reduce((acc, p) => acc + p.marks, 0) /
            projects.filter((p) => p.marks !== null).length
          ).toFixed(1)
        : 0,
  };

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Projects</h1>
          <p className="text-gray-600 mt-1">
            Submit and track your project submissions
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={18} />
          Submit New Project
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
            onClick={clearErrors}
            className="text-red-600 hover:text-red-800"
          >
            <XCircle size={18} />
          </button>
        </div>
      )}

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <AnalyticsCard
          title="Total Projects"
          value={stats.total}
          icon={<FileText size={28} />}
          color="blue"
        />

        <AnalyticsCard
          title="Submitted"
          value={stats.submitted}
          icon={<FileText size={28} />}
          color="purple"
        />

        <AnalyticsCard
          title="Evaluated"
          value={stats.evaluated}
          icon={<CheckCircle size={28} />}
          color="green"
        />

        <AnalyticsCard
          title="Average Marks"
          value={`${stats.averageMarks}%`}
          icon={<CheckCircle size={28} />}
          color="green"
        />
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading && projects.length === 0 ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card animate-pulse">
              <div className="h-40 bg-gray-200 rounded-lg mb-4"></div>
              <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
              <div className="h-10 bg-gray-200 rounded"></div>
            </div>
          ))
        ) : projects.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <FileText size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-500 text-lg">No projects submitted yet</p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="btn-primary mt-4"
            >
              Submit Your First Project
            </button>
          </div>
        ) : (
          projects.map((project) => {
            const grade = getGrade(project.marks);
            return (
              <div
                key={project.id}
                className="card hover:shadow-lg transition-shadow duration-200 cursor-pointer"
                onClick={() => handleViewProject(project)}
              >
                {/* Project Image Placeholder */}
                <div className="h-40 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg mb-4 flex items-center justify-center">
                  <FileText size={48} className="text-white opacity-80" />
                </div>

                {/* Project Info */}
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-lg font-semibold text-gray-900 line-clamp-1">
                    {project.title}
                  </h3>
                  {getStatusBadge(project.status)}
                </div>

                <p className="text-sm text-gray-600 line-clamp-2 mb-4">
                  {project.description}
                </p>

                {/* Technology */}
                {project.technology && (
                  <div className="mb-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                      {project.technology}
                    </span>
                  </div>
                )}

                {/* Marks & Grade */}
                {project.marks !== null && (
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-sm font-semibold text-gray-900">
                      {project.marks}/100
                    </span>
                    {grade && (
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${grade.color}`}
                      >
                        {grade.grade}
                      </span>
                    )}
                  </div>
                )}

                {/* Links */}
                <div className="flex items-center gap-3">
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      title="GitHub Repository"
                    >
                      <Github size={18} className="text-gray-600" />
                    </a>
                  )}
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      title="Live Demo"
                    >
                      <ExternalLink size={18} className="text-gray-600" />
                    </a>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Submit Project Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black bg-opacity-50"
            onClick={closeModal}
          />

          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
            <form onSubmit={handleSubmit}>
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <h2 className="text-2xl font-bold text-gray-900">
                  Submit New Project
                </h2>
                <button
                  type="button"
                  onClick={closeModal}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <XCircle size={24} className="text-gray-500" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6 space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    Project Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="Enter project title"
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={4}
                    className="input-field resize-none"
                    placeholder="Describe your project"
                  ></textarea>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    Technology Stack
                  </label>
                  <input
                    type="text"
                    name="technology"
                    value={formData.technology}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="e.g., React, Node.js, MongoDB"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    GitHub Repository URL
                  </label>
                  <input
                    type="url"
                    name="githubUrl"
                    value={formData.githubUrl}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="https://github.com/username/project"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    Live Demo URL
                  </label>
                  <input
                    type="url"
                    name="liveUrl"
                    value={formData.liveUrl}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="https://your-project.vercel.app"
                  />
                </div>
              </div>

              {/* Footer */}
              <div className="p-6 border-t border-gray-200 flex gap-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="btn-secondary flex-1"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary flex-1 flex items-center justify-center gap-2"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Upload size={18} />
                      Submit Project
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Project Modal */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black bg-opacity-50"
            onClick={closeModal}
          />

          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {selectedProject.title}
                </h2>
                <div className="mt-2">
                  {getStatusBadge(selectedProject.status)}
                </div>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <XCircle size={24} className="text-gray-500" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
              {/* Project Image Placeholder */}
              <div className="h-60 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <FileText size={64} className="text-white opacity-80" />
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-1">
                  Description
                </h3>
                <p className="text-gray-900">{selectedProject.description}</p>
              </div>

              {selectedProject.technology && (
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-1">
                    Technology
                  </h3>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                    {selectedProject.technology}
                  </span>
                </div>
              )}

              {/* Marks & Feedback */}
              {selectedProject.marks !== null && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center gap-4 mb-4">
                    <div>
                      <h3 className="text-sm font-medium text-gray-700 mb-1">
                        Marks
                      </h3>
                      <p className="text-2xl font-bold text-gray-900">
                        {selectedProject.marks}/100
                      </p>
                    </div>
                    {getGrade(selectedProject.marks) && (
                      <div>
                        <h3 className="text-sm font-medium text-gray-700 mb-1">
                          Grade
                        </h3>
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getGrade(selectedProject.marks)?.color || ""}`}
                        >
                          {getGrade(selectedProject.marks)?.grade || ""}
                        </span>
                      </div>
                    )}
                  </div>
                  {selectedProject.feedback && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-700 mb-1">
                        Feedback
                      </h3>
                      <p className="text-gray-900">
                        {selectedProject.feedback}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Links */}
              <div className="flex items-center gap-3">
                {selectedProject.githubUrl && (
                  <a
                    href={selectedProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary flex items-center gap-2"
                  >
                    <Github size={18} />
                    View on GitHub
                  </a>
                )}
                {selectedProject.liveUrl && (
                  <a
                    href={selectedProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary flex items-center gap-2"
                  >
                    <ExternalLink size={18} />
                    Live Demo
                  </a>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-200">
              <button onClick={closeModal} className="btn-primary w-full">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
