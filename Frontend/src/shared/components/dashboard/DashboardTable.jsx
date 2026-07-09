import React from "react";

const DashboardTable = ({ title, description, count, headers = [], loading = false, emptyMessage = "No records found.", children }) => {
  return (
    <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
            {title}
            {count !== undefined && count > 0 && (
              <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-[10px] font-bold rounded-full">
                {count}
              </span>
            )}
          </h3>
          {description && (
            <p className="text-xs text-slate-450 mt-1 font-semibold">
              {description}
            </p>
          )}
        </div>
      </div>

      {loading ? (
        <div className="py-12 flex flex-col items-center justify-center gap-3">
          <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-indigo-600"></div>
          <span className="text-xs text-slate-400 font-semibold">Loading data...</span>
        </div>
      ) : !children || React.Children.count(children) === 0 ? (
        <div className="py-12 text-center">
          <p className="text-slate-400 text-xs font-semibold">{emptyMessage}</p>
        </div>
      ) : (
        <div className="overflow-x-auto -mx-6">
          <div className="inline-block min-w-full align-middle px-6">
            <table className="min-w-full divide-y divide-slate-100">
              <thead>
                <tr>
                  {headers.map((h, i) => (
                    <th
                      key={i}
                      className="text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider pb-3"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {children}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardTable;
