"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  MessageSquare,
  Send,
  Bell,
  Search,
  Users,
  Volume2,
  Calendar,
  Clock,
  Check,
  CheckCheck,
  RefreshCw,
  Plus,
  ArrowLeft,
  X,
  FileText,
  UserCheck,
  AlertCircle,
  Loader,
} from "lucide-react";
import useCommunicationStore from "@/store/communicationStore";
import useCourseStore from "@/store/courseStore";
import useBatchStore from "@/store/batchStore";
import trainerService from "@/services/trainer.service";
import studentService from "@/services/student.service";
import useAuthStore from "@/store/authStore";

export default function AdminCommunicationPage() {
  const { user: currentUser } = useAuthStore();
  const {
    conversations,
    chatMessages,
    stats,
    isLoading,
    isSubmitting,
    submitError,
    fetchConversations,
    fetchChatHistory,
    sendMessage,
    sendBroadcast,
    fetchStats,
    refreshData,
  } = useCommunicationStore();

  const { courses, fetchCourses } = useCourseStore();
  const { batches, fetchBatches } = useBatchStore();

  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState("chat"); // "chat" | "broadcast"
  const [selectedConversation, setSelectedConversation] = useState(null);
  
  // New Chat Search States
  const [isNewChatModalOpen, setIsNewChatModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [loadingResults, setLoadingResults] = useState(false);

  // Chat Input State
  const [chatInput, setChatInput] = useState("");
  const messagesEndRef = useRef(null);

  // Broadcast Form State
  const [broadcastData, setBroadcastData] = useState({
    targetType: "ALL_STUDENTS",
    targetId: "", // batchId or courseId
    type: "announcement",
    title: "",
    content: "",
    scheduledAt: "",
  });
  const [broadcastError, setBroadcastError] = useState("");
  const [broadcastSuccess, setBroadcastSuccess] = useState("");

  useEffect(() => {
    setMounted(true);
    fetchConversations();
    fetchStats();
    fetchCourses(1);
    fetchBatches(1);
  }, []);

  // Poll for new messages every 5 seconds when in chat
  useEffect(() => {
    if (!mounted) return;
    const interval = setInterval(() => {
      fetchConversations();
      if (selectedConversation) {
        fetchChatHistory(selectedConversation.otherUser.id);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [mounted, selectedConversation]);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  if (!mounted) return null;

  // Handles starting or selecting a chat conversation
  const handleSelectConversation = (conv) => {
    setSelectedConversation(conv);
    fetchChatHistory(conv.otherUser.id);
  };

  const handleSendDirectMessage = async (e) => {
    e.preventDefault();
    if (!chatInput.trim() || !selectedConversation) return;

    try {
      await sendMessage({
        receiverId: selectedConversation.otherUser.id,
        type: "chat",
        content: chatInput,
      });
      setChatInput("");
    } catch (err) {
      console.error(err);
    }
  };

  // Search trainers/students to start new chats
  const handleSearchUsers = async (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (!val.trim()) {
      setSearchResults([]);
      return;
    }

    setLoadingResults(true);
    try {
      // Fetch both students and trainers
      const [studentsRes, trainersRes] = await Promise.all([
        studentService.getAllStudents(1, 10, val),
        trainerService.getAllTrainers(),
      ]);

      const students = (studentsRes?.data || []).map((s) => ({
        id: s.userId || s.id, // Ensure we map to the main User ID
        fullName: s.fullName,
        role: "STUDENT",
        email: s.email,
        studentId: s.studentId,
      }));

      const trainers = (trainersRes?.data || [])
        .filter((t) => t.fullName.toLowerCase().includes(val.toLowerCase()) || t.email.toLowerCase().includes(val.toLowerCase()))
        .map((t) => ({
          id: t.userId || t.id,
          fullName: t.fullName,
          role: "TRAINER",
          email: t.email,
          trainerId: t.trainerId,
        }));

      setSearchResults([...students, ...trainers]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingResults(false);
    }
  };

  const handleStartNewChat = (user) => {
    // Check if conversation already exists
    const existing = conversations.find((c) => c.otherUser.id === user.id);
    if (existing) {
      handleSelectConversation(existing);
    } else {
      // Mock conversation item until first message is sent
      const newConv = {
        id: `temp-${Date.now()}`,
        lastMessage: "No messages yet",
        updatedAt: new Date().toISOString(),
        otherUser: {
          id: user.id,
          name: user.fullName,
          email: user.email,
          role: user.role,
        },
      };
      setSelectedConversation(newConv);
      // Clear history since it's a new chat
      useCommunicationStore.setState({ chatMessages: [] });
    }
    setIsNewChatModalOpen(false);
    setSearchQuery("");
    setSearchResults([]);
  };

  const handleSendBroadcast = async (e) => {
    e.preventDefault();
    setBroadcastError("");
    setBroadcastSuccess("");

    if (!broadcastData.title.trim() || !broadcastData.content.trim()) {
      setBroadcastError("Please complete both title and content.");
      return;
    }

    try {
      await sendBroadcast(broadcastData);
      setBroadcastSuccess("Broadcast queued and sent successfully!");
      setBroadcastData({
        targetType: "ALL_STUDENTS",
        targetId: "",
        type: "announcement",
        title: "",
        content: "",
        scheduledAt: "",
      });
      fetchStats();
    } catch (err) {
      setBroadcastError(submitError || "Failed to trigger broadcast.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-pink-50 text-gray-800 flex flex-col">
      {/* Header */}
      <div className="px-6 py-6 bg-white/70 backdrop-blur-md border-b border-pink-100 flex-shrink-0">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold bg-gradient-to-r from-pink-600 to-indigo-600 bg-clip-text text-transparent">
              TIMS Communication Hub
            </h1>
            <p className="text-xs font-semibold text-gray-600 mt-1">
              Broadcast announcements, reminders, and start real-time chats with Students & Trainers
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setIsNewChatModalOpen(true)}
              className="px-4 py-2 bg-gradient-to-r from-pink-600 to-indigo-600 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition flex items-center gap-1.5"
            >
              <Plus size={16} /> New Chat
            </button>
            <button
              onClick={refreshData}
              className="p-2.5 rounded-xl bg-white border border-gray-200 hover:border-pink-300 hover:bg-pink-50 transition shadow-sm"
              disabled={isLoading}
            >
              <RefreshCw size={16} className={isLoading ? "animate-spin text-pink-600" : "text-gray-600"} />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl w-full mx-auto px-6 py-6 flex-1 flex flex-col md:flex-row gap-6 min-h-[calc(100vh-140px)]">
        {/* Left Side: Stats and Navigation Tabs */}
        <div className="w-full md:w-80 flex flex-col gap-6 flex-shrink-0">
          {/* Quick Stats */}
          <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm space-y-4">
            <h3 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider">Communication Stats</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-pink-50/50 p-3 rounded-2xl border border-pink-100/50">
                <span className="text-[10px] font-bold text-pink-600 uppercase">Messages Sent</span>
                <p className="text-xl font-black text-gray-950 mt-1">{stats.totalSent || 0}</p>
              </div>
              <div className="bg-indigo-50/50 p-3 rounded-2xl border border-indigo-100/50">
                <span className="text-[10px] font-bold text-indigo-600 uppercase">Broadcasts</span>
                <p className="text-xl font-black text-gray-950 mt-1">{stats.totalBroadcasts || 0}</p>
              </div>
              <div className="bg-emerald-50/50 p-3 rounded-2xl border border-emerald-100/50">
                <span className="text-[10px] font-bold text-emerald-600 uppercase">Active Chats</span>
                <p className="text-xl font-black text-gray-950 mt-1">{stats.activeChats || 0}</p>
              </div>
              <div className="bg-amber-50/50 p-3 rounded-2xl border border-amber-100/50">
                <span className="text-[10px] font-bold text-amber-600 uppercase">Unread Alerts</span>
                <p className="text-xl font-black text-gray-950 mt-1">{stats.unreadNotifications || 0}</p>
              </div>
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="bg-white p-2.5 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-1.5">
            <button
              onClick={() => setActiveTab("chat")}
              className={`w-full flex items-center justify-between p-3 rounded-xl transition text-sm font-bold ${
                activeTab === "chat"
                  ? "bg-pink-50 text-pink-600"
                  : "text-gray-500 hover:bg-slate-50 hover:text-gray-900"
              }`}
            >
              <span className="flex items-center gap-2">
                <MessageSquare size={18} /> Chat Rooms
              </span>
              <span className="bg-pink-100 text-pink-700 text-[10px] px-2 py-0.5 rounded-full font-black">
                {conversations.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab("broadcast")}
              className={`w-full flex items-center justify-between p-3 rounded-xl transition text-sm font-bold ${
                activeTab === "broadcast"
                  ? "bg-pink-50 text-pink-600"
                  : "text-gray-500 hover:bg-slate-50 hover:text-gray-900"
              }`}
            >
              <span className="flex items-center gap-2">
                <Volume2 size={18} /> Send System Broadcast
              </span>
            </button>
          </div>
        </div>

        {/* Right Side: Chat View or Broadcast Panel */}
        <div className="flex-1 bg-white border border-gray-100 rounded-3xl shadow-sm overflow-hidden flex flex-col min-h-[500px]">
          {activeTab === "chat" ? (
            <div className="flex-1 flex flex-col md:flex-row divide-x divide-gray-100 overflow-hidden">
              {/* Chat List (WhatsApp-style left pane) */}
              <div className="w-full md:w-80 flex flex-col bg-slate-50/30 overflow-y-auto flex-shrink-0">
                <div className="p-4 border-b border-gray-100 bg-white">
                  <h3 className="font-bold text-gray-900">Conversations</h3>
                </div>
                {conversations.length === 0 ? (
                  <div className="py-20 text-center px-4">
                    <MessageSquare className="mx-auto text-gray-300 mb-2" size={32} />
                    <p className="text-xs font-semibold text-gray-500">No active chats.</p>
                    <button
                      onClick={() => setIsNewChatModalOpen(true)}
                      className="mt-3 text-xs font-bold text-pink-600 hover:underline"
                    >
                      Start a chat
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {conversations.map((conv) => {
                      const isSelected = selectedConversation?.id === conv.id;
                      return (
                        <div
                          key={conv.id}
                          onClick={() => handleSelectConversation(conv)}
                          className={`flex items-center gap-3 p-4 cursor-pointer transition ${
                            isSelected ? "bg-pink-50/50" : "hover:bg-slate-50"
                          }`}
                        >
                          <div className="w-10 h-10 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center font-bold text-sm uppercase flex-shrink-0">
                            {conv.otherUser?.name?.slice(0, 2) || "U"}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-baseline mb-0.5">
                              <h4 className="text-sm font-bold text-gray-900 truncate">
                                {conv.otherUser?.name || conv.otherUser?.email}
                              </h4>
                              <span className="text-[10px] text-gray-400 font-bold">
                                {new Date(conv.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p className="text-xs text-gray-500 font-medium truncate">{conv.lastMessage}</p>
                            <span className="text-[9px] text-indigo-600 font-extrabold uppercase mt-1 block">
                              {conv.otherUser?.role}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Direct Messages Pane */}
              <div className="flex-1 flex flex-col overflow-hidden bg-slate-50/20">
                {selectedConversation ? (
                  <>
                    {/* Chat Header */}
                    <div className="px-6 py-4 border-b border-gray-100 bg-white flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center font-bold text-sm uppercase">
                          {selectedConversation.otherUser.name?.slice(0, 2) || "U"}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-gray-900">
                            {selectedConversation.otherUser.name || selectedConversation.otherUser.email}
                          </h4>
                          <span className="text-[10px] font-extrabold text-indigo-600 uppercase">
                            {selectedConversation.otherUser.role}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => setSelectedConversation(null)}
                        className="md:hidden p-2 bg-slate-100 hover:bg-slate-200 rounded-xl"
                      >
                        <ArrowLeft size={16} />
                      </button>
                    </div>

                    {/* Message Bubble List */}
                    <div className="flex-1 p-6 overflow-y-auto space-y-4">
                      {chatMessages.map((msg) => {
                        const isMe = msg.senderId === currentUser.id;
                        return (
                          <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                            <div
                              className={`max-w-[70%] p-4 rounded-2xl text-sm font-medium shadow-sm ${
                                isMe
                                  ? "bg-pink-600 text-white rounded-tr-none"
                                  : "bg-white text-gray-800 rounded-tl-none border border-gray-100"
                              }`}
                            >
                              <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                              <div className="flex justify-end items-center gap-1 mt-1 text-[9px] opacity-70">
                                <span>
                                  {new Date(msg.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                                {isMe && (
                                  msg.status === "READ" ? <CheckCheck size={12} /> : <Check size={12} />
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                      <div ref={messagesEndRef} />
                    </div>

                    {/* Chat Text Input Area */}
                    <form onSubmit={handleSendDirectMessage} className="p-4 border-t border-gray-100 bg-white flex gap-2">
                      <input
                        type="text"
                        placeholder="Type a message..."
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm"
                      />
                      <button
                        type="submit"
                        disabled={isSubmitting || !chatInput.trim()}
                        className="p-2.5 bg-gradient-to-r from-pink-600 to-indigo-600 text-white rounded-xl shadow-md hover:shadow-lg transition flex items-center justify-center disabled:opacity-50"
                      >
                        <Send size={18} />
                      </button>
                    </form>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-6 py-20">
                    <MessageSquare size={48} className="text-gray-300 mb-3" />
                    <h3 className="text-base font-bold text-gray-700">No Chat Active</h3>
                    <p className="text-xs text-gray-500 mt-1 max-w-xs">
                      Select an existing chat from the left pane or click New Chat to start a conversation with any student or trainer.
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Broadcast Composer System */
            <div className="p-6 overflow-y-auto flex-1 max-w-2xl">
              <h3 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
                <Volume2 className="text-pink-500" size={22} /> Send Broadcast Notice
              </h3>
              <p className="text-xs text-gray-500 mb-6">
                Send notices, class updates, warnings or notifications to student/trainer cohorts
              </p>

              <form onSubmit={handleSendBroadcast} className="space-y-4">
                {broadcastError && (
                  <div className="bg-rose-50 border border-rose-100 text-rose-800 p-4 rounded-2xl flex items-center gap-2 text-xs font-semibold">
                    <AlertCircle size={18} className="text-rose-600 flex-shrink-0" />
                    <span>{broadcastError}</span>
                  </div>
                )}

                {broadcastSuccess && (
                  <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 p-4 rounded-2xl flex items-center gap-2 text-xs font-semibold">
                    <CheckCircle size={18} className="text-emerald-600 flex-shrink-0" />
                    <span>{broadcastSuccess}</span>
                  </div>
                )}

                {/* Target Type */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Recipients Type</label>
                    <select
                      value={broadcastData.targetType}
                      onChange={(e) => setBroadcastData({ ...broadcastData, targetType: e.target.value, targetId: "" })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm bg-white"
                    >
                      <option value="ALL_STUDENTS">All Enrolled Students</option>
                      <option value="ALL_TRAINERS">All Active Trainers</option>
                      <option value="BATCH">Specific Batch</option>
                      <option value="COURSE">Specific Course</option>
                    </select>
                  </div>

                  {/* Dynamic Target Selector */}
                  {(broadcastData.targetType === "BATCH" || broadcastData.targetType === "COURSE") && (
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Select Cohort</label>
                      <select
                        value={broadcastData.targetId}
                        onChange={(e) => setBroadcastData({ ...broadcastData, targetId: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm bg-white"
                        required
                      >
                        <option value="">Choose Options...</option>
                        {broadcastData.targetType === "BATCH"
                          ? batches.map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.name} ({b.batchCode})
                              </option>
                            ))
                          : courses.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name}
                              </option>
                            ))}
                      </select>
                    </div>
                  )}
                </div>

                {/* Message Type */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Message Category</label>
                    <select
                      value={broadcastData.type}
                      onChange={(e) => setBroadcastData({ ...broadcastData, type: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm bg-white"
                    >
                      <option value="announcement">Announcement</option>
                      <option value="reminder">Reminder Notice</option>
                      <option value="warning">Warning Notice</option>
                      <option value="fee_notice">Fee Alert</option>
                    </select>
                  </div>

                  {/* Scheduled Release Date */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Schedule Release (Optional)</label>
                    <input
                      type="datetime-local"
                      value={broadcastData.scheduledAt}
                      onChange={(e) => setBroadcastData({ ...broadcastData, scheduledAt: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm bg-white"
                    />
                  </div>
                </div>

                {/* Title */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Notice Title</label>
                  <input
                    type="text"
                    placeholder="Enter broadcast subject..."
                    value={broadcastData.title}
                    onChange={(e) => setBroadcastData({ ...broadcastData, title: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm"
                    required
                  />
                </div>

                {/* Content */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Notice Message Details</label>
                  <textarea
                    rows={6}
                    placeholder="Type details of your broadcast message..."
                    value={broadcastData.content}
                    onChange={(e) => setBroadcastData({ ...broadcastData, content: e.target.value })}
                    className="w-full p-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm resize-none"
                    required
                  />
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-2.5 bg-gradient-to-r from-pink-600 to-indigo-600 text-white rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition flex items-center gap-1.5"
                  >
                    {isSubmitting ? "Delivering..." : "Deliver Broadcast"}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* New Chat Modal Dialog */}
      {isNewChatModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden flex flex-col shadow-2xl">
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Start New Chat</h3>
                <p className="text-xs text-gray-500 mt-0.5">Search and select student or trainer</p>
              </div>
              <button
                onClick={() => {
                  setIsNewChatModalOpen(false);
                  setSearchQuery("");
                  setSearchResults([]);
                }}
                className="p-2 hover:bg-gray-100 rounded-xl transition text-gray-400"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Type name, email or ID..."
                  value={searchQuery}
                  onChange={handleSearchUsers}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm"
                />
              </div>

              <div className="max-h-[300px] overflow-y-auto space-y-2">
                {loadingResults ? (
                  <div className="flex items-center justify-center py-6 gap-2 text-xs font-semibold text-gray-400">
                    <Loader size={16} className="animate-spin text-pink-500" /> Searching...
                  </div>
                ) : searchResults.length === 0 ? (
                  <p className="text-xs text-gray-400 text-center py-6">Type above to find users.</p>
                ) : (
                  searchResults.map((user) => (
                    <div
                      key={user.id}
                      onClick={() => handleStartNewChat(user)}
                      className="flex items-center justify-between p-3 hover:bg-pink-50/40 border border-gray-100 rounded-xl cursor-pointer transition"
                    >
                      <div>
                        <p className="text-sm font-bold text-gray-900">{user.fullName}</p>
                        <p className="text-[10px] text-gray-400 font-semibold">{user.email}</p>
                      </div>
                      <span className="bg-indigo-50 text-indigo-700 text-[9px] px-2 py-0.5 rounded-full font-black uppercase">
                        {user.role}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
