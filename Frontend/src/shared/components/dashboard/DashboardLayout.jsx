import React from "react";
import Sidebar from "@/shared/layouts/Sidebar";
import Navbar from "@/shared/layouts/Navbar";

const DashboardLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />
      <div className="transition-all duration-300 md:ml-20 lg:ml-64">
        <Navbar />
        <main className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;
