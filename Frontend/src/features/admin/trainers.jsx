"use client";

import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Filter,
  Eye,
  Edit2,
  Trash2,
  X,
  RefreshCw,
  Briefcase,
  Award,
  Users,
  ShieldAlert,
  AlertCircle,
} from "lucide-react";
import trainerService from "@/services/trainer.service";

export default function TrainersPage() {
  const [trainers, setTrainers] = useState([]);
  const [filteredTrainers, setFilteredTrainers] = useState([]);
  // UI States
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showFilters, setShowFilters] = useState(false);
  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedTrainer, setSelectedTrainer] = useState(null);

  // Form States
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formSpecialization, setFormSpecialization] = useState("");
  const [formExperience, setFormExperience] = useState(0);
  const [formQualification, setFormQualification] = useState("");
  const [formBio, setFormBio] = useState("");
  const [formStatus, setFormStatus] = useState("Active");

  // Load trainers
  const loadTrainers = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await trainerService.getAllTrainers();
      if (result.success) {
        setTrainers(result.data);
      } else {
        setError(result.message || "Failed to load trainers");
      }
    } catch (err) {
      setError(err.message || "Failed to fetch trainers");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTrainers();
  }, []);

  // Filter & Search Logic
  useEffect(() => {
    let result = trainers;

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (t) =>
          t.fullName.toLowerCase().includes(q) ||
          t.email.toLowerCase().includes(q) ||
          t.specialization.toLowerCase().includes(q) ||
          t.trainerId.toLowerCase().includes(q),
      );
    }

    // Status filter
    if (statusFilter !== "All") {
      result = result.filter((t) => t.status === statusFilter);
    }

    setFilteredTrainers(result);
  }, [trainers, searchQuery, statusFilter]);

  // Statistics calculation
  const stats = {
    total: trainers.length,
    active: trainers.filter((t) => t.status === "Active").length,
    inactive: trainers.filter((t) => t.status === "Inactive").length,
    avgExp:
      trainers.length > 0
        ? (
            trainers.reduce((acc, t) => acc + t.experience, 0) / trainers.length
          ).toFixed(1)
        : 0,
  };

  // Reset form
  const resetForm = () => {
    setFormName("");
    setFormEmail("");
    setFormPhone("");
    setFormSpecialization("");
    setFormExperience(0);
    setFormQualification("");
    setFormBio("");
    setFormStatus("Active");
  };

  // Handlers
  const handleOpenAddModal = () => {
    resetForm();
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (trainer) => {
    setSelectedTrainer(trainer);
    setFormName(trainer.fullName);
    setFormEmail(trainer.email);
    setFormPhone(trainer.phone);
    setFormSpecialization(trainer.specialization);
    setFormExperience(trainer.experience);
    setFormQualification(trainer.qualification || "");
    setFormBio(trainer.bio || "");
    setFormStatus(trainer.status);
    setIsEditModalOpen(true);
  };

  const handleOpenViewModal = (trainer) => {
    setSelectedTrainer(trainer);
    setIsViewModalOpen(true);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!formName || !formEmail || !formSpecialization) {
      alert("Please fill out all required fields");
      return;
    }

    const newTrainerData = {
      fullName: formName,
      email: formEmail,
      phone: formPhone,
      specialization: formSpecialization,
      experience: Number(formExperience),
      qualification: formQualification,
      bio: formBio,
      status: formStatus,
    };

    setIsLoading(true);
    try {
      const response = await trainerService.createTrainer(newTrainerData);
      if (response.success) {
        setTrainers((prev) => [...prev, response.data]);
        setIsAddModalOpen(false);
        resetForm();
      }
    } catch (err) {
      alert(err.message || "Error creating trainer");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!selectedTrainer) return;

    const updatedData = {
      ...selectedTrainer,
      fullName: formName,
      email: formEmail,
      phone: formPhone,
      specialization: formSpecialization,
      experience: Number(formExperience),
      qualification: formQualification,
      bio: formBio,
      status: formStatus,
    };

    setIsLoading(true);
    try {
      const response = await trainerService.updateTrainer(
        selectedTrainer.id,
        updatedData,
      );
      if (response.success) {
        setTrainers((prev) =>
          prev.map((t) => (t.id === selectedTrainer.id ? response.data : t)),
        );
        setIsEditModalOpen(false);
        setSelectedTrainer(null);
        resetForm();
      }
    } catch (err) {
      alert(err.message || "Error updating trainer");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteTrainer = async (id, name) => {
    if (!confirm(`Are you sure you want to delete ${name}?`)) return;

    setIsLoading(true);
    try {
      const response = await trainerService.deleteTrainer(id);
      if (response.success) {
        setTrainers((prev) => prev.filter((t) => t.id !== id));
      }
    } catch (err) {
      alert(err.message || "Error deleting trainer");
    } finally {
      setIsLoading(false);
    }
  };

  // Helper date formatter
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Trainer Management
          </h1>
          <p className="text-gray-600 mt-1">
            Manage and track organization trainers & specialties
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={loadTrainers}
            className="btn-secondary flex items-center gap-2"
            disabled={isLoading}
          >
            <RefreshCw size={18} className={isLoading ? "animate-spin" : ""} />
            Refresh
          </button>
          <button
            onClick={handleOpenAddModal}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={20} />
            Add Trainer
          </button>
        </div>
      </div>

      {/* Error alert */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg flex items-center gap-2">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
            <Users size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Total Trainers</p>
            <h3 className="text-2xl font-bold text-gray-900 mt-0.5">
              {stats.total}
            </h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-3 bg-green-50 text-green-600 rounded-lg">
            <Award size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">
              Active Instructors
            </p>
            <h3 className="text-2xl font-bold text-green-600 mt-0.5">
              {stats.active}
            </h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-3 bg-orange-50 text-orange-600 rounded-lg">
            <ShieldAlert size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Inactive Status</p>
            <h3 className="text-2xl font-bold text-orange-600 mt-0.5">
              {stats.inactive}
            </h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-lg">
            <Briefcase size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Avg Experience</p>
            <h3 className="text-2xl font-bold text-purple-600 mt-0.5">
              {stats.avgExp} Yrs
            </h3>
          </div>
        </div>
      </div>

      {/* Filter and Search Card */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search
              size={20}
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Search by name, email, specialization, or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />

            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 text-sm"
              >
                Clear
              </button>
            )}
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-4 py-2 rounded-lg text-sm border flex items-center gap-2 font-medium transition-colors ${
              showFilters
                ? "bg-gray-100 text-gray-800"
                : "bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            <Filter size={18} />
            Filters
          </button>
        </div>

        {/* Extended filters */}
        {showFilters && (
          <div className="pt-4 border-t border-gray-100 flex gap-2">
            {["All", "Active", "Inactive"].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  statusFilter === status
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Trainers Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {isLoading && trainers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 gap-3">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
            <p className="text-sm text-gray-500">Loading trainers...</p>
          </div>
        ) : filteredTrainers.length === 0 ? (
          <div className="text-center py-12 space-y-2">
            <p className="text-gray-500 font-medium text-lg">
              No trainers found
            </p>
            <p className="text-gray-400 text-sm">
              Try tweaking your search parameters or register a new trainer.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="py-3 px-6 text-xs font-bold uppercase text-gray-500 tracking-wider">
                    Trainer ID
                  </th>
                  <th className="py-3 px-6 text-xs font-bold uppercase text-gray-500 tracking-wider">
                    Name
                  </th>
                  <th className="py-3 px-6 text-xs font-bold uppercase text-gray-500 tracking-wider">
                    Specialization
                  </th>
                  <th className="py-3 px-6 text-xs font-bold uppercase text-gray-500 tracking-wider">
                    Experience
                  </th>
                  <th className="py-3 px-6 text-xs font-bold uppercase text-gray-500 tracking-wider">
                    Status
                  </th>
                  <th className="py-3 px-6 text-xs font-bold uppercase text-gray-500 tracking-wider">
                    Joining Date
                  </th>
                  <th className="py-3 px-6 text-xs font-bold uppercase text-gray-500 tracking-wider text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredTrainers.map((trainer) => (
                  <tr
                    key={trainer.id}
                    className="hover:bg-gray-50 transition-colors duration-150"
                  >
                    <td className="py-4 px-6 font-mono text-sm font-semibold text-gray-900">
                      {trainer.trainerId}
                    </td>
                    <td className="py-4 px-6">
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">
                          {trainer.fullName}
                        </p>
                        <p className="text-xs text-gray-500">{trainer.email}</p>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-700">
                      {trainer.specialization}
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-700 font-medium">
                      {trainer.experience} Years
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          trainer.status === "Active"
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {trainer.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-500">
                      {formatDate(trainer.joiningDate)}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenViewModal(trainer)}
                          className="p-1.5 hover:bg-blue-50 text-gray-600 hover:text-blue-600 rounded-lg transition-colors"
                          title="View Details"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          onClick={() => handleOpenEditModal(trainer)}
                          className="p-1.5 hover:bg-yellow-50 text-gray-600 hover:text-yellow-600 rounded-lg transition-colors"
                          title="Edit Details"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          onClick={() =>
                            handleDeleteTrainer(trainer.id, trainer.fullName)
                          }
                          className="p-1.5 hover:bg-red-50 text-gray-600 hover:text-red-600 rounded-lg transition-colors"
                          title="Delete Trainer"
                        >
                          <Trash2 size={18} />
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

      {/* Add Trainer Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setIsAddModalOpen(false)}
          />
          <div className="relative bg-white w-full max-w-lg mx-4 rounded-xl shadow-xl border border-gray-100 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="text-xl font-bold text-gray-900">
                Add New Trainer
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleAddSubmit}
              className="p-5 overflow-y-auto space-y-4 text-sm"
            >
              <div>
                <label className="block text-gray-700 font-semibold mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 font-semibold mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-semibold mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2">
                  <label className="block text-gray-700 font-semibold mb-1">
                    Specialization *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Python, React"
                    value={formSpecialization}
                    onChange={(e) => setFormSpecialization(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-semibold mb-1">
                    Experience (Yrs)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formExperience}
                    onChange={(e) => setFormExperience(Number(e.target.value))}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 font-semibold mb-1">
                    Qualification
                  </label>
                  <input
                    type="text"
                    value={formQualification}
                    onChange={(e) => setFormQualification(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-semibold mb-1">
                    Status
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-1">
                  Short Biography
                </label>
                <textarea
                  rows={3}
                  value={formBio}
                  onChange={(e) => setFormBio(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex gap-3 pt-4 border-t border-gray-100">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition-colors"
                >
                  Create Trainer
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2 rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Trainer Modal */}
      {isEditModalOpen && selectedTrainer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setIsEditModalOpen(false)}
          />
          <div className="relative bg-white w-full max-w-lg mx-4 rounded-xl shadow-xl border border-gray-100 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="text-xl font-bold text-gray-900">
                Edit Trainer Details
              </h3>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleEditSubmit}
              className="p-5 overflow-y-auto space-y-4 text-sm"
            >
              <div>
                <label className="block text-gray-700 font-semibold mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 font-semibold mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-semibold mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2">
                  <label className="block text-gray-700 font-semibold mb-1">
                    Specialization *
                  </label>
                  <input
                    type="text"
                    required
                    value={formSpecialization}
                    onChange={(e) => setFormSpecialization(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-semibold mb-1">
                    Experience (Yrs)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formExperience}
                    onChange={(e) => setFormExperience(Number(e.target.value))}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 font-semibold mb-1">
                    Qualification
                  </label>
                  <input
                    type="text"
                    value={formQualification}
                    onChange={(e) => setFormQualification(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-semibold mb-1">
                    Status
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-1">
                  Short Biography
                </label>
                <textarea
                  rows={3}
                  value={formBio}
                  onChange={(e) => setFormBio(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex gap-3 pt-4 border-t border-gray-100">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition-colors"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2 rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Trainer Details Modal */}
      {isViewModalOpen && selectedTrainer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setIsViewModalOpen(false)}
          />
          <div className="relative bg-white w-full max-w-md mx-4 rounded-xl shadow-xl border border-gray-100 overflow-hidden flex flex-col">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="text-xl font-bold text-gray-900">
                Trainer Information
              </h3>
              <button
                onClick={() => setIsViewModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-6 text-sm">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 bg-blue-600 text-white font-bold text-2xl flex items-center justify-center rounded-full shadow-md">
                  {selectedTrainer.fullName.charAt(0)}
                </div>
                <div>
                  <h4 className="text-lg font-bold text-gray-900">
                    {selectedTrainer.fullName}
                  </h4>
                  <p className="text-xs text-gray-500">
                    {selectedTrainer.trainerId}
                  </p>
                  <span
                    className={`inline-flex items-center mt-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      selectedTrainer.status === "Active"
                        ? "bg-green-100 text-green-800"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {selectedTrainer.status}
                  </span>
                </div>
              </div>

              <div className="border-t border-b border-gray-100 py-4 space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-500 font-semibold">
                    Specialization:
                  </span>
                  <span className="text-gray-900 font-medium">
                    {selectedTrainer.specialization}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 font-semibold">
                    Experience:
                  </span>
                  <span className="text-gray-900 font-medium">
                    {selectedTrainer.experience} Years
                  </span>
                </div>
                {selectedTrainer.qualification && (
                  <div className="flex justify-between">
                    <span className="text-gray-500 font-semibold">
                      Qualification:
                    </span>
                    <span className="text-gray-900 font-medium">
                      {selectedTrainer.qualification}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-500 font-semibold">Email:</span>
                  <span className="text-gray-900 font-medium">
                    {selectedTrainer.email}
                  </span>
                </div>
                {selectedTrainer.phone && (
                  <div className="flex justify-between">
                    <span className="text-gray-500 font-semibold">Phone:</span>
                    <span className="text-gray-900 font-medium">
                      {selectedTrainer.phone}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-500 font-semibold">
                    Joined Date:
                  </span>
                  <span className="text-gray-900 font-medium">
                    {formatDate(selectedTrainer.joiningDate)}
                  </span>
                </div>
              </div>

              {selectedTrainer.bio && (
                <div>
                  <h5 className="text-gray-700 font-bold mb-1">Biography</h5>
                  <p className="text-gray-600 italic leading-relaxed bg-gray-50 p-3 rounded-lg border border-gray-100">
                    "{selectedTrainer.bio}"
                  </p>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setIsViewModalOpen(false);
                    handleOpenEditModal(selectedTrainer);
                  }}
                  className="flex-1 btn-primary py-2 font-semibold text-center"
                >
                  Edit Details
                </button>
                <button
                  onClick={() => setIsViewModalOpen(false)}
                  className="flex-1 btn-secondary py-2 font-semibold text-center"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
