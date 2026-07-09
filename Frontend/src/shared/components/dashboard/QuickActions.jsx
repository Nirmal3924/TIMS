import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const QuickActionItem = ({ href, icon: Icon, title, description, color = "indigo" }) => {
  const colorConfigs = {
    indigo: {
      bg: "from-indigo-50 to-purple-50",
      border: "border-indigo-100",
      text: "text-indigo-600",
      hoverText: "group-hover:text-indigo-750"
    },
    blue: {
      bg: "from-blue-50 to-indigo-50",
      border: "border-blue-100",
      text: "text-blue-600",
      hoverText: "group-hover:text-blue-750"
    },
    amber: {
      bg: "from-amber-50 to-orange-50",
      border: "border-amber-100",
      text: "text-amber-600",
      hoverText: "group-hover:text-amber-750"
    },
    purple: {
      bg: "from-purple-50 to-pink-50",
      border: "border-purple-100",
      text: "text-purple-600",
      hoverText: "group-hover:text-purple-750"
    }
  };

  const config = colorConfigs[color] || colorConfigs.indigo;

  return (
    <Link href={href} className="group">
      <div className={`flex items-center gap-4 p-4 bg-gradient-to-r ${config.bg} rounded-2xl border ${config.border} hover:shadow-md transition-all duration-200`}>
        <div className="p-2.5 bg-white rounded-xl shadow-sm text-slate-700 group-hover:scale-105 transition-transform">
          {Icon && <Icon size={20} className={config.text} />}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className={`text-sm font-extrabold text-slate-800 ${config.hoverText} transition-colors truncate`}>
            {title}
          </h4>
          <p className="text-[11px] text-slate-500 font-semibold truncate">
            {description}
          </p>
        </div>
        <ArrowUpRight size={16} className="text-slate-400 group-hover:text-slate-700 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
      </div>
    </Link>
  );
};

const QuickActions = ({ actions = [] }) => {
  return (
    <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
      <h3 className="text-base font-extrabold text-slate-800 mb-4">Quick Navigation</h3>
      <div className="grid grid-cols-1 gap-3">
        {actions.map((action, i) => (
          <QuickActionItem key={i} {...action} />
        ))}
      </div>
    </div>
  );
};

export default QuickActions;
