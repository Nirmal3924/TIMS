import React from "react";
import { User, ClipboardList, ShieldAlert, Award, FileText, CheckCircle2 } from "lucide-react";

const ActivityFeed = ({ activities = [], loading = false }) => {
  const getIcon = (action) => {
    const act = String(action || "").toUpperCase();
    if (act.includes("CREATE") || act.includes("REGISTER")) {
      return { icon: User, bg: "bg-indigo-50", text: "text-indigo-600" };
    }
    if (act.includes("APPROVE")) {
      return { icon: CheckCircle2, bg: "bg-emerald-50", text: "text-emerald-600" };
    }
    if (act.includes("ASSIGN")) {
      return { icon: ClipboardList, bg: "bg-blue-50", text: "text-blue-600" };
    }
    if (act.includes("UPDATE") || act.includes("SUBMISSION")) {
      return { icon: FileText, bg: "bg-purple-50", text: "text-purple-600" };
    }
    if (act.includes("DELETE") || act.includes("REJECT")) {
      return { icon: ShieldAlert, bg: "bg-rose-50", text: "text-rose-600" };
    }
    return { icon: Award, bg: "bg-slate-50", text: "text-slate-600" };
  };

  const timeAgo = (dateString) => {
    if (!dateString) return "just now";
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return "just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  return (
    <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
      <h3 className="text-base font-extrabold text-slate-800 mb-4">Recent Platform Activity</h3>
      
      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex gap-4 animate-pulse">
              <div className="w-9 h-9 bg-slate-50 rounded-full" />
              <div className="flex-1 space-y-2 py-1">
                <div className="h-3.5 bg-slate-50 rounded w-3/4" />
                <div className="h-2.5 bg-slate-50 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : activities.length === 0 ? (
        <div className="py-8 text-center text-slate-400">
          <p className="text-xs font-semibold">No recent activity logged.</p>
        </div>
      ) : (
        <div className="flow-root">
          <ul className="-mb-8">
            {activities.map((activity, idx) => {
              const cfg = getIcon(activity.action);
              const Icon = cfg.icon;
              return (
                <li key={activity.id || idx}>
                  <div className="relative pb-6">
                    {idx !== activities.length - 1 && (
                      <span
                        className="absolute top-5 left-4.5 -ml-px h-full w-0.5 bg-slate-100"
                        aria-hidden="true"
                      />
                    )}
                    <div className="relative flex items-start space-x-3">
                      <div className={`relative p-2 rounded-xl ${cfg.bg} ${cfg.text} flex items-center justify-center`}>
                        <Icon size={16} />
                      </div>
                      <div className="min-w-0 flex-1 py-0.5">
                        <div className="text-xs font-extrabold text-slate-850">
                          <span className="text-slate-900 mr-1">
                            {activity.userName || "System"}
                          </span>
                          {activity.action}
                        </div>
                        <p className="text-[10px] text-slate-450 mt-0.5 leading-relaxed font-semibold">
                          {activity.details || `${activity.entityType} ID: ${activity.entityId}`}
                        </p>
                        <span className="text-[9px] text-slate-400 font-bold block mt-1">
                          {timeAgo(activity.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
};

export default ActivityFeed;
