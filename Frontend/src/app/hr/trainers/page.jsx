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
  Award,
  Users,
  Briefcase,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import trainerService from "@/services/trainer.service";

export default function HRTrainersPage() {
  const [trainers, setTrainers] = useState([]);
  const [filteredTrainers, setFilteredTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [specFilter, setSpecFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedTrainer, setSelectedTrainer] = useState(null);

  // Form Fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [experience, setExperience] = useState(0);
  const [qualification, setQualification] = useState("");
  const [status, setStatus] = useState("Active");
  const [bio, setBio] = useState("");

  const fetchTrainersList = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await trainerService.getAllTrainers();
      if (result.success) {
        setTrainers(result.data || []);
      } else {
        setError(result.message || "Failed to retrieve trainer list");
      }
    } catch (err) {
      setError(err.message || "Unable to establish database pipe connection");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrainersList();
  }, []);

  // Filter application
  useEffect(() => {
    let output = trainers;

    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      output = output.filter(
        (t) =>
          t.fullName.toLowerCase().includes(q) ||
          t.email.toLowerCase().includes(q) ||
          t.trainerId.toLowerCase().includes(q)
      );
    }

    if (specFilter !== "All") {
      output = output.filter((t) => t.specialization === specFilter);
    }

    if (statusFilter !== "All") {
      output = output.filter((t) => t.status === statusFilter);
    }

    setFilteredTrainers(output);
  }, [trainers, searchQuery, specFilter, statusFilter]);

  const resetForm = () => {
    setFullName("");
    setEmail("");
    setPhone("");
    setSpecialization("");
    setExperience(0);
    setQualification("");
    setStatus("Active");
    setBio("");
  };

  const handleOpenEdit = (trainer) => {
    setSelectedTrainer(trainer);
    setFullName(trainer.fullName);
    setEmail(trainer.email);
    setPhone(trainer.phone);
    setSpecialization(trainer.specialization);
    setExperience(trainer.experience);
    setQualification(trainer.qualification || "");
    setStatus(trainer.status);
    setBio(trainer.bio || "");
    setIsEditModalOpen(true);
  };

  const handleOpenView = (trainer) => {
    setSelectedTrainer(trainer);
    setIsViewModalOpen(true);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!fullName || !email || !specialization) {
      setError("Please fill in all required schema parameters");
      return;
    }

    const payload = {
      fullName,
      email,
      phone,
      specialization,
      experience: Number(experience),
      qualification,
      status,
      bio,
    };

    setLoading(true);
    try {
      const res = await trainerService.createTrainer(payload);
      if (res.success) {
        setTrainers((prev) => [...prev, res.data]);
        setIsAddModalOpen(false);
        resetForm();
        setSuccess("Trainer schema registered successfully!");
        setTimeout(() => setSuccess(null), 3000);
      } else {
        setError(res.message || "Failed to commit record to database");
      }
    } catch (err) {
      setError(err.message || "DB transaction failure on create");
    } finally {
      setLoading(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!selectedTrainer) return;

    const payload = {
      ...selectedTrainer,
      fullName,
      email,
      phone,
      specialization,
      experience: Number(experience),
      qualification,
      status,
      bio,
    };

    setLoading(true);
    try {
      const res = await trainerService.updateTrainer(selectedTrainer.id, payload);
      if (res.success) {
        setTrainers((prev) =>
          prev.map((t) => (t.id === selectedTrainer.id ? res.data : t))
        );
        setIsEditModalOpen(false);
        setSelectedTrainer(null);
        resetForm();
        setSuccess("Trainer schema updated successfully!");
        setTimeout(() => setSuccess(null), 3000);
      } else {
        setError(res.message || "Failed to commit update to database");
      }
    } catch (err) {
      setError(err.message || "DB transaction failure on update");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Are you sure you want to drop record for ${name} from schema?`)) return;

    setLoading(true);
    try {
      const res = await trainerService.deleteTrainer(id);
      if (res.success) {
        setTrainers((prev) => prev.filter((t) => t.id !== id));
        setSuccess("Trainer record dropped successfully.");
        setTimeout(() => setSuccess(null), 3000);
      } else {
        setError(res.message || "Unable to drop record");
      }
    } catch (err) {
      setError(err.message || "DB transaction failure on delete");
    } finally {
      setLoading(false);
    }
  };

  const specialties = ["All", ...new Set(trainers.map((t) => t.specialization))];

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0d162d]/50 p-6 rounded-2xl border border-slate-800/80 backdrop-blur-md">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Faculty Management Engine</h1>
          <p className="text-slate-400 text-sm mt-1">
            Linked directly to the Trainer schema mapping. Allocate and audit instructional specializations.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchTrainersList}
            className="p-2.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 rounded-xl transition-colors"
            title="Reload from DB"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          </button>
          <button
            onClick={() => {
              resetForm();
              setIsAddModalOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm rounded-xl transition-all shadow-md shadow-blue-500/10 active:scale-95"
          >
            <Plus size={18} />
            Register Trainer
          </button>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 px-4 py-3 rounded-xl flex items-center gap-2 text-sm">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4 py-3 rounded-xl flex items-center gap-2 text-sm">
          <CheckCircle2 size={18} />
          <span>{success}</span>
        </div>
      )}

      {/* Filter panel */}
      <div className="bg-[#0b1222]/50 p-4 border border-slate-800/80 rounded-2xl backdrop-blur-md flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search by ID, name, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-850 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-blue-500/80 transition-colors"
          />
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter size={14} className="text-slate-500" />
            <select
              value={specFilter}
              onChange={(e) => setSpecFilter(e.target.value)}
              className="bg-slate-950 border border-slate-850 rounded-xl px-3 py-2.5 text-slate-300 text-xs focus:outline-none focus:border-blue-500"
            >
              {specialties.map((spec) => (
                <option key={spec} value={spec}>
                  {spec}
                </option>
              ))}
            </select>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-950 border border-slate-850 rounded-xl px-3 py-2.5 text-slate-300 text-xs focus:outline-none focus:border-blue-500"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Grid table */}
      <div className="bg-[#0b1222]/50 border border-slate-800/80 rounded-2xl backdrop-blur-md overflow-hidden">
        {loading && trainers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <RefreshCw className="animate-spin text-blue-500" size={30} />
            <p className="text-slate-400 text-xs font-medium">Syncing trainer schema...</p>
          </div>
        ) : filteredTrainers.length === 0 ? (
          <div className="text-center py-20">
            <Users size={48} className="mx-auto text-slate-600 mb-3" />
            <p className="text-slate-400 font-semibold text-lg">No Faculty Records Available</p>
            <p className="text-slate-500 text-xs mt-1">Try updating your filters or registering a new trainer.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-850 bg-slate-950/40 text-slate-400 font-semibold text-xs uppercase tracking-wider">
                  <th className="p-4">Trainer ID</th>
                  <th className="p-4">Name & Profile</th>
                  <th className="p-4">Specialization</th>
                  <th className="p-4">Experience</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Joining Date</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850 text-slate-300 text-sm">
                {filteredTrainers.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-900/20 transition-colors">
                    <td className="p-4 font-mono font-bold text-blue-400 text-xs">
                      {t.trainerId}
                    </td>
                    <td className="p-4">
                      <div>
                        <div className="font-bold text-white text-sm">{t.fullName}</div>
                        <div className="text-xs text-slate-500">{t.email} • {t.phone}</div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 text-xs bg-slate-950 border border-slate-850 rounded-lg text-slate-300">
                        {t.specialization}
                      </span>
                    </td>
                    <td className="p-4 text-xs font-semibold text-slate-200">
                      {t.experience} Years
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        t.status === "Active"
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          : "bg-slate-850 text-slate-500 border border-slate-850"
                      }`}>
                        {t.status}
                      </span>
                    </td>
                    <td className="p-4 text-xs text-slate-400">
                      {new Date(t.joiningDate).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2.5">
                        <button
                          onClick={() => handleOpenView(t)}
                          className="p-1.5 hover:bg-slate-800 hover:text-blue-400 text-slate-500 rounded-lg transition-colors"
                          title="Audit bio data"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(t)}
                          className="p-1.5 hover:bg-slate-800 hover:text-yellow-400 text-slate-500 rounded-lg transition-colors"
                          title="Modify details"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(t.id, t.fullName)}
                          className="p-1.5 hover:bg-slate-800 hover:text-rose-400 text-slate-500 rounded-lg transition-colors"
                          title="Drop record"
                        >
                          <Trash2 size={16} />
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

      {/* View Modal */}
      {isViewModalOpen && selectedTrainer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsViewModalOpen(false)} />
          <div className="relative bg-[#0d1527] w-full max-w-md rounded-2xl border border-slate-800 shadow-2xl p-6 text-slate-200">
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="font-mono text-xs text-blue-400 font-bold">{selectedTrainer.trainerId}</span>
                <h3 className="text-xl font-extrabold text-white mt-1">{selectedTrainer.fullName}</h3>
              </div>
              <button onClick={() => setIsViewModalOpen(false)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-850">
                <div className="text-slate-500 font-bold uppercase tracking-wider mb-1">Biography</div>
                <p className="text-slate-300 leading-relaxed italic">
                  "{selectedTrainer.bio || "No profile bio submitted."}"
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-850">
                  <span className="text-slate-500 font-semibold block">Experience</span>
                  <span className="text-sm font-bold text-white mt-1 block">{selectedTrainer.experience} Years</span>
                </div>
                <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-850">
                  <span className="text-slate-500 font-semibold block">Qualification</span>
                  <span className="text-sm font-bold text-white mt-1 block truncate">
                    {selectedTrainer.qualification || "N/A"}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5 p-3 bg-slate-950/60 rounded-xl border border-slate-850">
                <div className="flex justify-between">
                  <span className="text-slate-500">Email:</span>
                  <span className="text-slate-300">{selectedTrainer.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Phone:</span>
                  <span className="text-slate-300">{selectedTrainer.phone || "N/A"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Joined Date:</span>
                  <span className="text-slate-300">
                    {new Date(selectedTrainer.joiningDate).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Modals */}
      {(isAddModalOpen || isEditModalOpen) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => {
              setIsAddModalOpen(false);
              setIsEditModalOpen(false);
            }}
          />
          <div className="relative bg-[#0d1527] w-full max-w-lg rounded-2xl border border-slate-800 shadow-2xl overflow-hidden text-slate-200">
            <div className="px-6 py-4 border-b border-slate-850 flex justify-between items-center">
              <h3 className="text-lg font-bold text-white">
                {isAddModalOpen ? "Register New Faculty Trainer" : "Modify Trainer Schema Details"}
              </h3>
              <button
                onClick={() => {
                  setIsAddModalOpen(false);
                  setIsEditModalOpen(false);
                }}
                className="text-slate-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={isAddModalOpen ? handleAddSubmit : handleEditSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1.5">Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1.5">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1.5">Phone Number</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2">
                  <label className="block text-slate-400 font-semibold mb-1.5">Specialization *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Python, UI/UX"
                    value={specialization}
                    onChange={(e) => setSpecialization(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1.5">Experience (Yrs)</label>
                  <input
                    type="number"
                    min="0"
                    value={experience}
                    onChange={(e) => setExperience(Number(e.target.value))}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1.5">Qualification</label>
                  <input
                    type="text"
                    placeholder="e.g. M.Tech, Ph.D"
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1.5">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1.5">Biography & Summary</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-850">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-colors"
                >
                  {isAddModalOpen ? "Commit Record" : "Save Updates"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsAddModalOpen(false);
                    setIsEditModalOpen(false);
                  }}
                  className="flex-1 py-2.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 font-semibold rounded-xl transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
