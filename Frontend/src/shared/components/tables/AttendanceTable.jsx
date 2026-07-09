"use client";

import React, { useState } from "react";
import {
  CheckCircle,
  XCircle,
  Clock,
  Edit,
  MoreHorizontal,
} from "lucide-react";
import Button from "@/shared/components/common/Button";
import Table from "@/shared/components/common/Table";

const AttendanceTable = ({
  date,
  attendanceRecords,
  onStatusChange,
  onSaveAll,
}) => {
  const [editingStudentId, setEditingStudentId] = useState(null);

  const statusConfig = {
    present: {
      label: "Present",
      color: "bg-green-100 text-green-800 border-green-200",
      icon: CheckCircle,
      buttonClass:
        "border-green-500 text-green-700 bg-green-50 hover:bg-green-100",
    },
    absent: {
      label: "Absent",
      color: "bg-red-100 text-red-800 border-red-200",
      icon: XCircle,
      buttonClass: "border-red-500 text-red-700 bg-red-50 hover:bg-red-100",
    },
    late: {
      label: "Late",
      color: "bg-yellow-100 text-yellow-800 border-yellow-200",
      icon: Clock,
      buttonClass:
        "border-yellow-500 text-yellow-700 bg-yellow-50 hover:bg-yellow-100",
    },
    excused: {
      label: "Excused",
      color: "bg-blue-100 text-blue-800 border-blue-200",
      icon: MoreHorizontal,
      buttonClass: "border-blue-500 text-blue-700 bg-blue-50 hover:bg-blue-100",
    },
  };

  const StatusBadge = ({ status }) => {
    const config = statusConfig[status];
    const Icon = config.icon;
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-sm font-medium ${config.color}`}
      >
        <Icon size={14} />
        {config.label}
      </span>
    );
  };

  const StatusSelector = ({ studentId, currentStatus }) => {
    return (
      <div className="flex gap-2 flex-wrap">
        {Object.keys(statusConfig).map((status) => {
          const config = statusConfig[status];
          const isSelected = status === currentStatus;
          return (
            <button
              key={status}
              onClick={() => {
                onStatusChange(studentId, status);
                setEditingStudentId(null);
              }}
              className={`px-3 py-1.5 rounded-md border text-sm font-medium transition-all duration-200
                ${
                  isSelected
                    ? "ring-2 ring-offset-1 ring-blue-500 " + config.buttonClass
                    : "border-gray-300 text-gray-700 hover:bg-gray-50"
                }
              `}
            >
              {config.label}
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      {/* Table Header Controls */}
      <div className="p-6 border-b border-gray-200 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Attendance - {date}
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            {attendanceRecords.length} students
          </p>
        </div>
        {onSaveAll && (
          <Button
            variant="primary"
            onClick={onSaveAll}
            leftIcon={<CheckCircle size={16} />}
          >
            Save Attendance
          </Button>
        )}
      </div>

      {/* Table */}
      <Table>
        <Table.Header>
          <Table.Row>
            <Table.Cell isHeader>Student</Table.Cell>
            <Table.Cell isHeader>Roll Number</Table.Cell>
            <Table.Cell isHeader>Email</Table.Cell>
            <Table.Cell isHeader>Status</Table.Cell>
            <Table.Cell isHeader className="text-right">
              Actions
            </Table.Cell>
          </Table.Row>
        </Table.Header>

        <Table.Body>
          {attendanceRecords.map((record) => (
            <Table.Row key={record.id}>
              <Table.Cell>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                    {record.studentName.charAt(0)}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {record.studentName}
                    </p>
                  </div>
                </div>
              </Table.Cell>

              <Table.Cell>
                <span className="font-mono text-gray-700">
                  {record.rollNumber}
                </span>
              </Table.Cell>

              <Table.Cell>
                <span className="text-gray-600">{record.email}</span>
              </Table.Cell>

              <Table.Cell>
                {editingStudentId === record.id ? (
                  <StatusSelector
                    studentId={record.id}
                    currentStatus={record.status}
                  />
                ) : (
                  <StatusBadge status={record.status} />
                )}
              </Table.Cell>

              <Table.Cell className="text-right">
                {editingStudentId === record.id ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setEditingStudentId(null)}
                  >
                    Cancel
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingStudentId(record.id)}
                    leftIcon={<Edit size={14} />}
                  >
                    Edit
                  </Button>
                )}
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </div>
  );
};

export default AttendanceTable;
