import React from "react";

const RoleBadge = ({ role }) => {
  const getRoleConfig = () => {
    switch (role?.toUpperCase()) {
      case "SUPER_ADMIN":
        return {
          label: "Super Admin",
          classes: "bg-red-50 text-red-700 border-red-100",
        };
      case "ADMIN":
        return {
          label: "Admin",
          classes: "bg-indigo-50 text-indigo-700 border-indigo-100",
        };
      case "HR":
        return {
          label: "HR Manager",
          classes: "bg-blue-50 text-blue-700 border-blue-100",
        };
      case "TRAINER":
        return {
          label: "Trainer",
          classes: "bg-amber-50 text-amber-700 border-amber-100",
        };
      case "STUDENT":
        return {
          label: "Student",
          classes: "bg-emerald-50 text-emerald-700 border-emerald-100",
        };
      default:
        return {
          label: role || "User",
          classes: "bg-slate-50 text-slate-700 border-slate-100",
        };
    }
  };

  const config = getRoleConfig();

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-wider uppercase border ${config.classes}`}
    >
      {config.label}
    </span>
  );
};

export default RoleBadge;
