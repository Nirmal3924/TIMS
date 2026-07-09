import React, { useState, useEffect } from "react";
import { Bell, Check, MailOpen } from "lucide-react";
import axios from "axios";
import { getAuthToken } from "@/services/api";

const NotificationCenter = () => {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const token = getAuthToken();
      if (!token) return;
      const res = await axios.get("http://localhost:5000/api/v1/notifications", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data?.success) {
        setNotifications(res.data.data || []);
      }
    } catch (err) {
      console.error("Failed to load notifications:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
    
    // Refresh notifications every 60 seconds
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, []);

  const markRead = async (id, e) => {
    if (e) e.stopPropagation();
    try {
      const token = getAuthToken();
      if (!token) return;
      const res = await axios.patch(`http://localhost:5000/api/v1/notifications/${id}/read`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data?.success) {
        setNotifications(prev =>
          prev.map(n => (n.id === id ? { ...n, isRead: true } : n))
        );
      }
    } catch (err) {
      console.error("Failed to mark notification read:", err);
    }
  };

  const markAllRead = async () => {
    const unread = notifications.filter(n => !n.isRead);
    await Promise.all(unread.map(n => markRead(n.id)));
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2.5 hover:bg-slate-50 rounded-xl transition relative group focus:outline-none"
        aria-label="Toggle notifications center"
      >
        <Bell size={20} className="text-slate-600 group-hover:text-slate-900 transition" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 bg-indigo-600 text-white text-[9px] font-black w-4.5 h-4.5 flex items-center justify-center rounded-full border-2 border-white shadow-sm">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-3.5 w-80 bg-white rounded-3xl shadow-xl border border-slate-100 py-2.5 z-50 animate-in fade-in-50 duration-200">
            <div className="px-4 py-2.5 border-b border-slate-50 flex items-center justify-between">
              <h3 className="text-xs font-black text-slate-800">
                Notifications
              </h3>
              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  className="text-[10px] text-indigo-600 hover:text-indigo-850 font-bold flex items-center gap-1"
                >
                  <MailOpen size={12} />
                  Mark all read
                </button>
              )}
            </div>

            <div className="max-h-72 overflow-y-auto no-scrollbar py-1">
              {loading && notifications.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400 font-semibold">
                  Loading...
                </div>
              ) : notifications.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400 font-semibold">
                  No new notifications
                </div>
              ) : (
                notifications.map(n => (
                  <div
                    key={n.id}
                    onClick={() => markRead(n.id)}
                    className={`px-4 py-3 hover:bg-slate-50 transition cursor-pointer flex items-start gap-3 border-b border-slate-50 last:border-0 ${
                      !n.isRead ? "bg-indigo-50/20" : ""
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-slate-900 truncate">
                        {n.title}
                      </h4>
                      <p className="text-[10px] text-slate-500 font-semibold mt-0.5 leading-relaxed">
                        {n.message}
                      </p>
                      <span className="text-[8px] text-slate-400 font-bold block mt-1">
                        {new Date(n.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    {!n.isRead && (
                      <button
                        onClick={(e) => markRead(n.id, e)}
                        className="p-1 hover:bg-white rounded-md text-indigo-600 shadow-sm"
                        title="Mark read"
                      >
                        <Check size={12} />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationCenter;
