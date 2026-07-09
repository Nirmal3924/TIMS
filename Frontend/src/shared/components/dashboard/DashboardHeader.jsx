import React from "react";
import RoleBadge from "@/shared/components/dashboard/RoleBadge";

const DashboardHeader = ({ title, subtitle, role, badgeText, actions }) => {
  return (
    <div className="px-6 py-6 bg-white border-b border-slate-100 rounded-3xl shadow-sm mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      <div>
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          {role && <RoleBadge role={role} />}
          {badgeText && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-50 text-slate-500 border border-slate-100 uppercase tracking-wider">
              {badgeText}
            </span>
          )}
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800">
          {title}
        </h1>
        {subtitle && (
          <p className="text-xs font-semibold text-slate-450 mt-1">
            {subtitle}
          </p>
        )}
      </div>
      
      {actions && (
        <div className="flex items-center gap-3 w-full md:w-auto">
          {actions}
        </div>
      )}
    </div>
  );
};

export default DashboardHeader;
