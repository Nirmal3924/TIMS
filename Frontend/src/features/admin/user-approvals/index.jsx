"use client";

import React, { useState, useEffect } from "react";
import {
  Users,
  UserCheck,
  UserX,
  Clock,
  CheckCircle,
  XCircle,
  ShieldCheck
} from "lucide-react";
import axios from "axios";
import { getAuthToken } from "@/services/api";
import adminService from "@/services/admin.service";
import DashboardHeader from "@/shared/components/dashboard/DashboardHeader";
import DashboardStats from "@/shared/components/dashboard/DashboardStats";
import StatCard from "@/shared/components/dashboard/StatCard";
import DashboardTable from "@/shared/components/dashboard/DashboardTable";
import ActivityFeed from "@/shared/components/dashboard/ActivityFeed";

export default function AdminApprovalDashboard() {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState("pending");
  const [stats, setStats] = useState({ pending: 0, approved: 0, rejected: 0 });
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [rejectModal, setRejectModal] = useState({ open: false, userId: null });
  const [rejectReason, setRejectReason] = useState("");
  const [activities, setActivities] = useState([]);
  const [loadingActivity, setLoadingActivity] = useState(true);

  // Load data
  useEffect(() => {
    setMounted(true);
    loadStats();
    loadUsers(activeTab);
    loadOverview();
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

  const loadOverview = async () => {
    setLoadingActivity(true);
    try {
      const token = getAuthToken();
      if (!token) return;
      const res = await axios.get("http://localhost:5000/api/v1/dashboard/overview", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data?.success) {
        setActivities(res.data.data.recentActivity || []);
      }
    } catch (err) {
      console.error("Failed to load activities:", err);
    } finally {
      setLoadingActivity(false);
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
      loadOverview();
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
      loadOverview();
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
    <div className="bg-slate-50/50 text-slate-800 p-6">
      {/* Dynamic Dashboard Header */}
      <DashboardHeader
        title="User Approvals"
        subtitle="Manage user registrations and approvals efficiently"
        role="ADMIN"
        badgeText="Admin Panel Active"
        actions={
          <div className="relative flex-1 md:w-72">
            <input 
              type="text" 
              placeholder="Search users by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-4 pr-4 py-2.5 rounded-2xl border border-slate-250 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition bg-white text-xs font-semibold"
            />
          </div>
        }
      />

      <div className="max-w-7xl mx-auto py-2 mt-6">
        {/* Reusable stats grid layout */}
        <DashboardStats>
          <StatCard
            icon={Clock}
            title="Pending Approval"
            value={stats.pending}
            change="+5%"
            trend="up"
            color="amber"
          />
          <StatCard
            icon={UserCheck}
            title="Approved Users"
            value={stats.approved}
            change="+12%"
            trend="up"
            color="emerald"
          />
          <StatCard
            icon={UserX}
            title="Rejected Users"
            value={stats.rejected}
            change="-2%"
            trend="down"
            color="rose"
          />
        </DashboardStats>

        {/* Unified grid layout for Main Data and Activity logs */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Tabs */}
            <div className="bg-white border border-slate-100 rounded-3xl p-2.5 shadow-sm">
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
                      className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-extrabold transition-all duration-200 ${
                        isActive 
                          ? `bg-indigo-650 text-white shadow-md shadow-indigo-100` 
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <tab.icon size={16} />
                      {tab.label}
                      {tab.id === "pending" && stats.pending > 0 && (
                        <span className="ml-1 px-2 py-0.5 bg-white/20 rounded-full text-[10px]">{stats.pending}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Reusable DashboardTable */}
            <DashboardTable
              title={`${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Users`}
              description={`Currently displaying list of registered ${activeTab} applications`}
              count={filteredUsers.length}
              loading={loading}
              headers={
                activeTab === "approved"
                  ? ["User", "Role", "Registered", "Approved By"]
                  : activeTab === "rejected"
                    ? ["User", "Role", "Registered", "Reason"]
                    : ["User", "Role", "Registered", "Actions"]
              }
            >
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-3 px-2">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-indigo-650 rounded-2xl flex items-center justify-center text-white font-black shadow-sm">
                        {(user.name || "U").charAt(0).toUpperCase()}
                      </div>
                      <div className="space-y-0.5">
                        <h4 className="text-xs font-bold text-slate-800">{user.name || "Unnamed User"}</h4>
                        <p className="text-[10px] text-slate-500 font-semibold">{user.email || "No email provided"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-2">
                    <span className={`px-2 py-0.5 text-[9px] font-black uppercase rounded-full border ${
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
                  <td className="py-3 px-2 text-xs text-slate-500 font-semibold">{user.registeredAt}</td>
                  {activeTab === "approved" && (
                    <td className="py-3 px-2 text-xs text-slate-500 font-semibold">{user.approvedBy}</td>
                  )}
                  {activeTab === "rejected" && (
                    <td className="py-3 px-2 text-xs text-slate-500 font-semibold">{user.rejectionReason}</td>
                  )}
                  {activeTab === "pending" && (
                    <td className="py-3 px-2 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => handleApprove(user.id)}
                          className="px-3 py-1.5 bg-indigo-650 hover:bg-indigo-750 text-white font-bold text-[10px] rounded-xl shadow-sm hover:shadow transition-all"
                        >
                          Approve
                        </button>
                        <button 
                          onClick={() => handleReject(user.id)}
                          className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-[10px] rounded-xl transition-all"
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </DashboardTable>
          </div>

          {/* Right Column: Activity Feed */}
          <div className="space-y-8 lg:col-span-1">
            <ActivityFeed activities={activities} loading={loadingActivity} />
          </div>
        </div>
      </div>

      {/* Reject Modal */}
      {rejectModal.open && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 border border-slate-100">
            <h3 className="text-base font-extrabold text-slate-800 mb-2">Reject User Registration</h3>
            <p className="text-xs text-slate-500 font-semibold mb-6">Please provide a reason for rejecting this user's application.</p>
            
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Enter rejection reason..."
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition mb-6 text-xs resize-none"
              rows={4}
            />

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => {
                  setRejectModal({ open: false, userId: null });
                  setRejectReason("");
                }}
                className="px-4 py-2 bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold text-xs rounded-xl transition"
              >
                Cancel
              </button>
              <button
                onClick={confirmReject}
                disabled={!rejectReason.trim()}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-750 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-sm hover:shadow transition"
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
