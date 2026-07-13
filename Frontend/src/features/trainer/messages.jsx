"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  MessageSquare,
  Send,
  Search,
  RefreshCw,
  Plus,
  ArrowLeft,
  X,
  Check,
  CheckCheck,
  User,
  Loader,
} from "lucide-react";
import useCommunicationStore from "@/store/communicationStore";
import communicationService from "@/services/communication.service";
import useAuthStore from "@/store/authStore";

const formatMessageDate = (dateString) => {
  const date = new Date(dateString);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) {
    return "Today";
  } else if (date.toDateString() === yesterday.toDateString()) {
    return "Yesterday";
  } else {
    return date.toLocaleDateString(undefined, {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }
};

export default function TrainerMessagesPage() {
  const { user: currentUser } = useAuthStore();
  const {
    conversations,
    chatMessages,
    isLoading,
    isSubmitting,
    fetchConversations,
    fetchChatHistory,
    sendMessage,
    refreshData,
  } = useCommunicationStore();

  const [mounted, setMounted] = useState(false);
  const [selectedConversation, setSelectedConversation] = useState(null);
  
  // Search state
  const [isNewChatModalOpen, setIsNewChatModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [loadingResults, setLoadingResults] = useState(false);

  // Chat Input State
  const [chatInput, setChatInput] = useState("");
  const chatContainerRef = useRef(null);
  const prevConversationIdRef = useRef(null);
  const prevMessagesLengthRef = useRef(null);

  useEffect(() => {
    setMounted(true);
    fetchConversations();
  }, []);

  // Poll for messages in active chat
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

  useEffect(() => {
    if (!selectedConversation) {
      prevConversationIdRef.current = null;
      prevMessagesLengthRef.current = null;
      return;
    }

    const container = chatContainerRef.current;
    if (!container) return;

    const currentConvId = selectedConversation.id;
    const isNewConversation = prevConversationIdRef.current !== currentConvId;
    const messagesLengthChanged = prevMessagesLengthRef.current !== chatMessages.length;

    if (isNewConversation) {
      container.scrollTop = container.scrollHeight;
      prevConversationIdRef.current = currentConvId;
      prevMessagesLengthRef.current = chatMessages.length;
    } else if (messagesLengthChanged) {
      const isNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 150;
      const lastMessage = chatMessages[chatMessages.length - 1];
      const sentByMe = lastMessage?.senderId === currentUser?.id;

      if (isNearBottom || sentByMe) {
        container.scrollTo({
          top: container.scrollHeight,
          behavior: "smooth"
        });
      }
      prevMessagesLengthRef.current = chatMessages.length;
    }
  }, [chatMessages, selectedConversation, currentUser?.id]);

  if (!mounted) return null;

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

  const handleSearchUsers = async (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (!val.trim()) {
      setSearchResults([]);
      return;
    }

    setLoadingResults(true);
    try {
      const response = await communicationService.searchUsers(val);
      if (response?.success) {
        // Exclude self
        const filtered = (response.data || []).filter((u) => u.id !== currentUser.id);
        setSearchResults(filtered);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingResults(false);
    }
  };

  const handleStartNewChat = (user) => {
    const existing = conversations.find((c) => c.otherUser.id === user.id);
    if (existing) {
      handleSelectConversation(existing);
    } else {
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
      useCommunicationStore.setState({ chatMessages: [] });
    }
    setIsNewChatModalOpen(false);
    setSearchQuery("");
    setSearchResults([]);
  };

  return (
    <div className="h-[calc(100vh-64px)] md:h-[calc(100vh-80px)] bg-gradient-to-br from-slate-50 via-white to-indigo-50 text-gray-800 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-6 py-5 bg-white/70 backdrop-blur-md border-b border-indigo-100 flex-shrink-0">
        <div className="max-w-7xl mx-auto flex justify-between items-center gap-4">
          <div>
            <h1 className="text-xl md:text-2xl font-extrabold bg-gradient-to-r from-indigo-600 to-pink-600 bg-clip-text text-transparent">
              Messages
            </h1>
            <p className="text-[11px] font-semibold text-gray-500 mt-0.5">
              Connect with batch students, HR managers, and admins in real-time
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setIsNewChatModalOpen(true)}
              className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-pink-600 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition flex items-center gap-1.5"
            >
              <Plus size={15} /> New Chat
            </button>
            <button
              onClick={refreshData}
              className="p-2.5 rounded-xl bg-white border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition shadow-sm"
              disabled={isLoading}
            >
              <RefreshCw size={15} className={isLoading ? "animate-spin text-indigo-600" : "text-gray-600"} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Chat Panel */}
      <div className="max-w-7xl w-full mx-auto px-6 py-6 flex-1 flex flex-col md:flex-row gap-6 overflow-hidden">
        <div className="flex-1 bg-white border border-gray-100 rounded-3xl shadow-sm overflow-hidden flex flex-col">
          <div className="flex-1 flex flex-col md:flex-row divide-x divide-gray-100 overflow-hidden">
            
            {/* Conversations list (Left Panel) */}
            <div className={`w-full md:w-80 flex flex-col bg-slate-50/20 overflow-y-auto flex-shrink-0 ${selectedConversation ? "hidden md:flex" : "flex"}`}>
              <div className="p-4 border-b border-gray-100 bg-white">
                <h3 className="font-bold text-gray-900 text-sm">Conversations</h3>
              </div>
              {conversations.length === 0 ? (
                <div className="py-20 text-center px-4 flex-1 flex flex-col justify-center items-center">
                  <MessageSquare className="text-gray-300 mb-2" size={32} />
                  <p className="text-xs font-semibold text-gray-500">No active chats yet.</p>
                  <button
                    onClick={() => setIsNewChatModalOpen(true)}
                    className="mt-3 text-xs font-bold text-indigo-600 hover:underline"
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
                          isSelected ? "bg-indigo-50/50 border-l-4 border-indigo-600" : "hover:bg-slate-50"
                        }`}
                      >
                        <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs uppercase flex-shrink-0 border border-indigo-100">
                          {conv.otherUser?.name?.slice(0, 2) || conv.otherUser?.fullName?.slice(0, 2) || "U"}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-baseline mb-0.5">
                            <h4 className="text-xs font-bold text-gray-900 truncate">
                              {conv.otherUser?.name || conv.otherUser?.fullName || conv.otherUser?.email}
                            </h4>
                            <span className="text-[9px] text-gray-400 font-bold">
                              {new Date(conv.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 font-medium truncate">{conv.lastMessage}</p>
                          <span className="text-[8px] text-indigo-600 font-extrabold uppercase mt-1 block tracking-wider">
                            {conv.otherUser?.role}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Message History (Right Panel) */}
            <div className={`flex-1 flex flex-col overflow-hidden bg-slate-50/10 ${!selectedConversation ? "hidden md:flex" : "flex"}`}>
              {selectedConversation ? (
                <>
                  {/* Chat Pane Header */}
                  <div className="px-6 py-4 border-b border-gray-100 bg-white flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs uppercase">
                        {selectedConversation.otherUser.name?.slice(0, 2) || selectedConversation.otherUser.fullName?.slice(0, 2) || "U"}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-gray-900">
                          {selectedConversation.otherUser.name || selectedConversation.otherUser.fullName || selectedConversation.otherUser.email}
                        </h4>
                        <span className="text-[9px] font-extrabold text-indigo-600 uppercase tracking-wider">
                          {selectedConversation.otherUser.role}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedConversation(null)}
                      className="md:hidden p-2 hover:bg-slate-100 rounded-xl transition"
                    >
                      <ArrowLeft size={16} />
                    </button>
                  </div>

                  {/* Message Bubble List */}
                  <div ref={chatContainerRef} className="flex-1 p-6 overflow-y-auto space-y-4">
                    {chatMessages.map((msg, index) => {
                      const isMe = msg.senderId === currentUser.id;
                      const msgDate = new Date(msg.sentAt).toDateString();
                      const prevMsgDate = index > 0 ? new Date(chatMessages[index - 1].sentAt).toDateString() : null;
                      const showDateSeparator = msgDate !== prevMsgDate;

                      return (
                        <React.Fragment key={msg.id}>
                          {showDateSeparator && (
                            <div className="flex justify-center my-4">
                              <span className="bg-slate-100/80 backdrop-blur-sm text-gray-500 text-[10px] font-bold px-3 py-1 rounded-full border border-slate-200/50 shadow-sm uppercase tracking-wider">
                                {formatMessageDate(msg.sentAt)}
                              </span>
                            </div>
                          )}
                          <div className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                            <div
                              className={`max-w-[70%] p-3.5 rounded-2xl text-xs font-semibold shadow-sm leading-relaxed ${
                                isMe
                                  ? "bg-indigo-600 text-white rounded-tr-none"
                                  : "bg-white text-gray-800 rounded-tl-none border border-gray-100"
                              }`}
                            >
                              <p className="whitespace-pre-wrap">{msg.content}</p>
                              <div className="flex justify-end items-center gap-1 mt-1 text-[8px] opacity-70">
                                <span>
                                  {new Date(msg.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                                {isMe && (
                                  msg.status === "READ" ? <CheckCheck size={11} /> : <Check size={11} />
                                )}
                              </div>
                            </div>
                          </div>
                        </React.Fragment>
                      );
                    })}
                  </div>

                  {/* Chat Text Input Area */}
                  <form onSubmit={handleSendDirectMessage} className="p-4 border-t border-gray-100 bg-white flex gap-2">
                    <input
                      type="text"
                      placeholder="Type a message..."
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs font-semibold"
                    />
                    <button
                      type="submit"
                      disabled={isSubmitting || !chatInput.trim()}
                      className="p-2.5 bg-gradient-to-r from-indigo-600 to-pink-600 text-white rounded-xl shadow-md hover:shadow-lg transition flex items-center justify-center disabled:opacity-50"
                    >
                      <Send size={16} />
                    </button>
                  </form>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-6 py-20">
                  <MessageSquare size={44} className="text-gray-300 mb-3" />
                  <h3 className="text-sm font-bold text-gray-700">No Chat Active</h3>
                  <p className="text-xs text-gray-500 mt-1 max-w-xs leading-normal">
                    Select a conversation from the list or start a new chat with HR, admin managers, or batch students.
                  </p>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>

      {/* New Chat Modal */}
      {isNewChatModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in-50 duration-200">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-gray-100 overflow-hidden">
            <div className="p-5 border-b border-gray-50 flex items-center justify-between bg-indigo-50/50">
              <h3 className="font-extrabold text-sm text-gray-900 flex items-center gap-1.5">
                <Plus size={16} className="text-indigo-600" /> Start New Conversation
              </h3>
              <button
                onClick={() => {
                  setIsNewChatModalOpen(false);
                  setSearchQuery("");
                  setSearchResults([]);
                }}
                className="p-1 rounded-lg hover:bg-white transition text-gray-400 hover:text-gray-700"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5">
              <div className="relative">
                <Search className="absolute left-3.5 top-3.5 text-gray-400" size={16} />
                <input
                  type="text"
                  placeholder="Search by name or email..."
                  value={searchQuery}
                  onChange={handleSearchUsers}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs font-semibold"
                />
              </div>

              <div className="mt-4 max-h-60 overflow-y-auto space-y-2">
                {loadingResults ? (
                  <div className="flex justify-center items-center py-6 gap-2 text-xs font-semibold text-gray-500">
                    <Loader className="animate-spin text-indigo-650" size={16} />
                    Searching contacts...
                  </div>
                ) : searchResults.length === 0 ? (
                  <p className="text-center py-6 text-xs text-gray-400 font-semibold">
                    {searchQuery ? "No matching contacts found." : "Type above to search for HR/Admins or batch students."}
                  </p>
                ) : (
                  searchResults.map((user) => (
                    <div
                      key={user.id}
                      onClick={() => handleStartNewChat(user)}
                      className="flex items-center gap-3 p-3 rounded-2xl cursor-pointer hover:bg-indigo-50/50 border border-transparent hover:border-indigo-100/50 transition group"
                    >
                      <div className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs uppercase">
                        {user.fullName?.slice(0, 2) || "U"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-bold text-gray-900 truncate group-hover:text-indigo-600 transition">
                          {user.fullName}
                        </h4>
                        <p className="text-[10px] text-gray-400 font-medium truncate">{user.email}</p>
                      </div>
                      <span className="text-[8px] font-extrabold bg-indigo-100 text-indigo-700 uppercase px-2 py-0.5 rounded-full tracking-wider">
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
