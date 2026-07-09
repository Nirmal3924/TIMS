import React from "react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

const StatCard = ({ icon: Icon, title, value, change, trend = "up", trendLabel, color = "indigo" }) => {
  const colorConfigs = {
    indigo: {
      bg: "bg-indigo-50",
      text: "text-indigo-600",
      border: "border-indigo-100",
      glow: "group-hover:bg-indigo-50/70"
    },
    blue: {
      bg: "bg-blue-50",
      text: "text-blue-600",
      border: "border-blue-100",
      glow: "group-hover:bg-blue-50/70"
    },
    emerald: {
      bg: "bg-emerald-50",
      text: "text-emerald-600",
      border: "border-emerald-100",
      glow: "group-hover:bg-emerald-50/70"
    },
    amber: {
      bg: "bg-amber-50",
      text: "text-amber-600",
      border: "border-amber-100",
      glow: "group-hover:bg-amber-50/70"
    },
    rose: {
      bg: "bg-rose-50",
      text: "text-rose-600",
      border: "border-rose-100",
      glow: "group-hover:bg-rose-50/70"
    },
    purple: {
      bg: "bg-purple-50",
      text: "text-purple-600",
      border: "border-purple-100",
      glow: "group-hover:bg-purple-50/70"
    }
  };

  const config = colorConfigs[color] || colorConfigs.indigo;

  return (
    <div className={`bg-white border border-slate-100 rounded-3xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 relative overflow-hidden group`}>
      <div className={`absolute top-0 right-0 w-24 h-24 ${config.bg} rounded-bl-full opacity-40 group-hover:scale-110 transition-transform duration-300`} />
      
      <div className="flex justify-between items-start mb-4 relative z-10">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{title}</span>
        <div className={`p-3 rounded-2xl ${config.bg} ${config.text} shadow-sm group-hover:shadow-md transition-all duration-350`}>
          {Icon && <Icon size={20} />}
        </div>
      </div>

      <div className="relative z-10">
        <h3 className="text-2xl font-black text-slate-800 leading-none">{value}</h3>
        {change !== undefined && (
          <div className="flex items-center gap-1 mt-2.5">
            {trend === "up" ? (
              <span className="text-emerald-600 text-xs font-bold flex items-center gap-0.5">
                <ArrowUpRight size={14} />
                {change}
              </span>
            ) : (
              <span className="text-rose-600 text-xs font-bold flex items-center gap-0.5">
                <ArrowDownRight size={14} />
                {change}
              </span>
            )}
            <span className="text-[10px] text-slate-400 font-semibold">{trendLabel || "vs last month"}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;
