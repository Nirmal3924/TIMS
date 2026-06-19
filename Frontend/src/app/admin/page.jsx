"use client";

import React, { useState, useEffect } from "react";
import {
  Users,
  UserCheck,
  UserX,
  UserPlus,
  Clock,
  CheckCircle,
  XCircle,
  Filter,
  ArrowUpRight,
  Search,
  Bell,
  Settings,
  ShieldCheck
} from "lucide-react";
import Link from "next/link";
import adminService from "@/services/admin.service";

export default function AdminApprovalDashboard() {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState("pending");
  const [stats, setStats] = useState({ pending: 0, approved: 0, rejected: 0 });
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [rejectModal, setRejectModal] = useState({ open: false, userId: null });
  const [rejectReason, setRejectReason] = useState("");

  // Load data
  useEffect(() => {
    setMounted(true);
    loadStats();
    loadUsers(activeTab);
  }, []);

  useEffect(() => {
    if (mounted) {
      loadUsers(activeTab);
    }
  }, [activeTab, mounted]);

  const loadStats = async () => {
    try {
      const result = await adminService.getStats();
      if (result.data) {
        setStats(result.data);
      }
    } catch (error) {
      console.error("Failed to load stats:", error);
    }
  };

  const loadUsers = async (status) => {
    setLoading(true);
    try {
      const result = await adminService.getUsersByStatus(status);
      if (result.data) {
        setUsers(result.data);
      }
    } catch (error) {
      console.error("Failed to load users:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (userId) => {
    try {
      await adminService.approveUser(userId);
      setStats(prev => ({ ...prev, pending: prev.pending - 1, approved: prev.approved + 1 }));
      if (activeTab === "pending") {
        setUsers(prev => prev.filter(u => u.id !== userId));
      }
    } catch (error) {
      console.error("Failed to approve user:", error);
      alert("Failed to approve user. Please try again.");
    }
  };

  const handleReject = async (userId) => {
    setRejectModal({ open: true, userId });
  };

  const confirmReject = async () => {
    if (!rejectReason.trim()) {
      alert("Please provide a rejection reason.");
      return;
    }
    try {
      await adminService.rejectUser(rejectModal.userId, rejectReason);
      setStats(prev => ({ ...prev, pending: prev.pending - 1, rejected: prev.rejected + 1 }));
      if (activeTab === "pending") {
        setUsers(prev => prev.filter(u => u.id !== rejectModal.userId));
      }
      setRejectModal({ open: false, userId: null });
      setRejectReason("");
    } catch (error) {
      console.error("Failed to reject user:", error);
      alert("Failed to reject user. Please try again.");
    }
  };

  const filteredUsers = users.filter(user => 
    (user.name || "").toLowerCase().includes(searchQuery.toLowerCase()) || 
    (user.email || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50 text-gray-800">
      {/* Header */}
      <div className="px-6 py-8 bg-white/70 backdrop-blur-md border-b border-indigo-100">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-xs font-bold uppercase tracking-wider mb-3">
              <ShieldCheck size={14} />
              Admin Control Panel
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              User Approval Dashboard
            </h1>
            <p className="text-sm font-semibold text-gray-600 mt-2">
              Manage user registrations and approvals efficiently
            </p>
          </div>
          
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-72">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search users by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition bg-white shadow-sm"
              />
            </div>
            <button className="p-3 rounded-2xl bg-white border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition">
              <Bell size={20} className="text-gray-600" />
            </button>
            <button className="p-3 rounded-2xl bg-white border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition">
              <Settings size={20} className="text-gray-600" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          {/* Pending */}
          <div className="bg-white/85 backdrop-blur-md border border-amber-100 rounded-3xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-50 rounded-bl-full group-hover:scale-110 transition-transform duration-300" />
            <div className="flex justify-between items-start mb-4 relative z-10">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Pending Approval</span>
              <div className="p-3 bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl text-amber-600 shadow-sm group-hover:shadow-md transition-shadow">
                <Clock size={24} />
              </div>
            </div>
            <div className="relative z-10">
              <h3 className="text-3xl font-black text-gray-900 leading-none">{stats.pending}</h3>
              <p className="text-xs text-gray-500 font-semibold mt-3">Awaiting admin review</p>
            </div>
          </div>

          {/* Approved */}
          <div className="bg-white/85 backdrop-blur-md border border-emerald-100 rounded-3xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-bl-full group-hover:scale-110 transition-transform duration-300" />
            <div className="flex justify-between items-start mb-4 relative z-10">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Approved Users</span>
              <div className="p-3 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl text-emerald-600 shadow-sm group-hover:shadow-md transition-shadow">
                <UserCheck size={24} />
              </div>
            </div>
            <div className="relative z-10">
              <h3 className="text-3xl font-black text-gray-900 leading-none">{stats.approved}</h3>
              <p className="text-xs text-gray-500 font-semibold mt-3">Active and verified</p>
            </div>
          </div>

          {/* Rejected */}
          <div className="bg-white/85 backdrop-blur-md border border-rose-100 rounded-3xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-rose-50 rounded-bl-full group-hover:scale-110 transition-transform duration-300" />
            <div className="flex justify-between items-start mb-4 relative z-10">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Rejected Users</span>
              <div className="p-3 bg-gradient-to-br from-rose-50 to-pink-50 rounded-2xl text-rose-600 shadow-sm group-hover:shadow-md transition-shadow">
                <UserX size={24} />
              </div>
            </div>
            <div className="relative z-10">
              <h3 className="text-3xl font-black text-gray-900 leading-none">{stats.rejected}</h3>
              <p className="text-xs text-gray-500 font-semibold mt-3">Not approved</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white/85 backdrop-blur-md border border-gray-100 rounded-3xl p-2 mb-8 shadow-sm">
          <div className="flex gap-2">
            {[
              { id: "pending", label: "Pending", icon: Clock, color: "amber" },
              { id: "approved", label: "Approved", icon: CheckCircle, color: "emerald" },
              { id: "rejected", label: "Rejected", icon: XCircle, color: "rose" }
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-extrabold transition-all duration-200 ${
                    isActive 
                      ? `bg-gradient-to-r from-${tab.color}-500 to-${tab.color}-600 text-white shadow-md` 
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <tab.icon size={18} />
                  {tab.label}
                  {tab.id === "pending" && stats.pending > 0 && (
                    <span className="ml-1 px-2 py-0.5 bg-white/20 rounded-full text-xs">{stats.pending}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Users List */}
        <div className="bg-white/85 backdrop-blur-md border border-gray-100 rounded-3xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
              {activeTab === "pending" && <Clock size={20} className="text-amber-600" />}
              {activeTab === "approved" && <CheckCircle size={20} className="text-emerald-600" />}
              {activeTab === "rejected" && <XCircle size={20} className="text-rose-600" />}
              {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Users
            </h3>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500 font-semibold">{filteredUsers.length} users</span>
            </div>
          </div>

          {loading ? (
            <div className="py-12 flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="py-12 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                <Users size={32} className="text-gray-400" />
              </div>
              <h4 className="text-lg font-bold text-gray-700 mb-2">No users found</h4>
              <p className="text-gray-500 text-sm">There are no users in this category.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-xs font-bold text-gray-500 uppercase tracking-wider pb-4 text-left">User</th>
                    <th className="text-xs font-bold text-gray-500 uppercase tracking-wider pb-4 text-left">Role</th>
                    <th className="text-xs font-bold text-gray-500 uppercase tracking-wider pb-4 text-left">Registered</th>
                    {activeTab === "approved" && <th className="text-xs font-bold text-gray-500 uppercase tracking-wider pb-4 text-left">Approved By</th>}
                    {activeTab === "rejected" && <th className="text-xs font-bold text-gray-500 uppercase tracking-wider pb-4 text-left">Reason</th>}
                    {activeTab === "pending" && <th className="text-xs font-bold text-gray-500 uppercase tracking-wider pb-4 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center text-white font-extrabold shadow-lg">
                            {(user.name || "U").charAt(0).toUpperCase()}
                          </div>
                          <div className="space-y-0.5">
                            <h4 className="text-sm font-bold text-gray-900">{user.name || "Unnamed User"}</h4>
                            <p className="text-xs text-gray-600">{user.email || "No email provided"}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4">
                        <span className={`px-3 py-1 text-xs font-black uppercase rounded-full border ${
                          user.role === "ADMIN" 
                            ? "bg-purple-50 text-purple-600 border-purple-100" 
                            : user.role === "TRAINER" 
                              ? "bg-blue-50 text-blue-600 border-blue-100" 
                              : user.role === "HR" 
                                ? "bg-amber-50 text-amber-600 border-amber-100" 
                                : "bg-emerald-50 text-emerald-600 border-emerald-100"
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="py-4 text-sm text-gray-600">{user.registeredAt}</td>
                      {activeTab === "approved" && (
                        <td className="py-4 text-sm text-gray-600">{user.approvedBy}</td>
                      )}
                      {activeTab === "rejected" && (
                        <td className="py-4 text-sm text-gray-600">{user.rejectionReason}</td>
                      )}
                      {activeTab === "pending" && (
                        <td className="py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button 
                              onClick={() => handleApprove(user.id)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-bold text-xs rounded-2xl shadow-sm hover:shadow-md transition-all"
                            >
                              <CheckCircle size={14} />
                              Approve
                            </button>
                            <button 
                              onClick={() => handleReject(user.id)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white font-bold text-xs rounded-2xl shadow-sm hover:shadow-md transition-all"
                            >
                              <XCircle size={14} />
                              Reject
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Reject Modal */}
      {rejectModal.open && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6">
            <h3 className="text-xl font-extrabold text-gray-900 mb-2">Reject User</h3>
            <p className="text-sm text-gray-600 mb-6">Please provide a reason for rejecting this user's application.</p>
            
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Enter rejection reason..."
              className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition mb-6 resize-none"
              rows={4}
            />

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => {
                  setRejectModal({ open: false, userId: null });
                  setRejectReason("");
                }}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-sm rounded-2xl transition"
              >
                Cancel
              </button>
              <button
                onClick={confirmReject}
                disabled={!rejectReason.trim()}
                className="px-4 py-2 bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-sm rounded-2xl shadow-sm hover:shadow-md transition"
              >
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
