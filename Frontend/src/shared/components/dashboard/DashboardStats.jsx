import React from "react";

const DashboardStats = ({ children }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
      {children}
    </div>
  );
};

export default DashboardStats;
