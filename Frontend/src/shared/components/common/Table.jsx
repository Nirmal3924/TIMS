import React from "react";

const Table = ({ children, className = "" }) => {
  return (
    <div className="overflow-x-auto">
      <table className={`min-w-full divide-y divide-gray-200 ${className}`}>
        {children}
      </table>
    </div>
  );
};

const TableHeader = ({ children }) => {
  return <thead className="bg-gray-50">{children}</thead>;
};

const TableBody = ({ children }) => {
  return (
    <tbody className="bg-white divide-y divide-gray-200">{children}</tbody>
  );
};

const TableRow = ({ children, className = "" }) => {
  return (
    <tr className={`hover:bg-gray-50 transition-colors ${className}`}>
      {children}
    </tr>
  );
};

const TableCell = ({ children, className = "", isHeader = false, colSpan }) => {
  const baseClasses = "px-6 py-4 text-sm";
  const headerClasses =
    "text-left font-semibold text-gray-900 uppercase tracking-wider";
  const bodyClasses = "text-gray-900";
  return (
    <td
      colSpan={colSpan}
      className={`${baseClasses} ${isHeader ? headerClasses : bodyClasses} ${className}`}
    >
      {children}
    </td>
  );
};

Table.Header = TableHeader;
Table.Body = TableBody;
Table.Row = TableRow;
Table.Cell = TableCell;

export default Table;
