import { create } from "zustand";
import communicationService from "@/services/communication.service";

const useCommunicationStore = create((set, get) => ({
  // ============================================
  // DATA STATE
  // ============================================
  conversations: [],
  chatMessages: [],
  notifications: [],
  stats: {
    totalSent: 0,
    totalBroadcasts: 0,
    activeChats: 0,
    unreadNotifications: 0,
  },

  // ============================================
  // LOADING & ERROR STATES
  // ============================================
  isLoading: false,
  isSubmitting: false,
  error: null,
  submitError: null,

  // ============================================
  // API ACTIONS
  // ============================================
  fetchConversations: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await communicationService.getConversations();
      if (response?.success) {
        set({ conversations: response.data || [], isLoading: false });
      }
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to fetch conversations",
        isLoading: false,
      });
    }
  },

  fetchChatHistory: async (otherUserId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await communicationService.getChatHistory(otherUserId);
      if (response?.success) {
        set({ chatMessages: response.data || [], isLoading: false });
      }
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to fetch chat history",
        isLoading: false,
      });
    }
  },

  sendMessage: async (data) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const response = await communicationService.sendMessage(data);
      if (response?.success) {
        set({ isSubmitting: false });
        if (data.receiverId) {
          get().fetchChatHistory(data.receiverId);
        }
        get().refreshData();
        return response;
      }
    } catch (error) {
      set({
        submitError: error.response?.data?.message || "Failed to send message",
        isSubmitting: false,
      });
      throw error;
    }
  },

  sendBroadcast: async (data) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const response = await communicationService.sendBroadcast(data);
      if (response?.success) {
        set({ isSubmitting: false });
        get().refreshData();
        return response;
      }
    } catch (error) {
      set({
        submitError: error.response?.data?.message || "Failed to send broadcast",
        isSubmitting: false,
      });
      throw error;
    }
  },

  fetchNotifications: async () => {
    try {
      const response = await communicationService.getNotifications();
      if (response?.success) {
        set({ notifications: response.data || [] });
      }
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    }
  },

  markNotificationRead: async (id) => {
    try {
      const response = await communicationService.markNotificationRead(id);
      if (response?.success) {
        get().fetchNotifications();
        get().fetchStats();
      }
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  },

  deleteNotification: async (id) => {
    try {
      const response = await communicationService.deleteNotification(id);
      if (response?.success) {
        get().fetchNotifications();
        get().fetchStats();
      }
    } catch (error) {
      console.error("Failed to delete notification:", error);
    }
  },

  fetchStats: async () => {
    try {
      const response = await communicationService.getStats();
      if (response?.success) {
        set({ stats: response.data });
      }
    } catch (error) {
      console.error("Failed to fetch communication stats:", error);
    }
  },

  refreshData: () => {
    get().fetchConversations();
    get().fetchStats();
    get().fetchNotifications();
  },
}));

export default useCommunicationStore;
