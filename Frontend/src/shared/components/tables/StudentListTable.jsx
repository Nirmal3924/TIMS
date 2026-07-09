"use client";

import React, { useState } from "react";
import { Mail, Edit, Trash2, Eye, Search, Filter } from "lucide-react";
import Button from "@/shared/components/common/Button";
import Input from "@/shared/components/common/Input";
import Table from "@/shared/components/common/Table";
import Pagination from "@/shared/components/common/Pagination";

const StudentListTable = ({ students, onEdit, onDelete, onView }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const itemsPerPage = 10;

  // College Identity Metrics
  const calculateMetrics = () => {
    const total = students.length;
    const active = students.filter((s) => s.status === "active").length;
    const inactive = students.filter((s) => s.status === "inactive").length;
    const suspended = students.filter((s) => s.status === "suspended").length;
    const uniqueColleges = [...new Set(students.map((s) => s.college))].length;
    return { total, active, inactive, suspended, uniqueColleges };
  };

  const metrics = calculateMetrics();

  // Filter and Search Logic
  const filteredStudents = students.filter((student) => {
    const matchesSearch =
      !searchTerm ||
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.rollNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !statusFilter || student.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Pagination Logic
  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);
  const paginatedStudents = filteredStudents.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const statusConfig = {
    active: {
      label: "Active",
      color: "bg-green-100 text-green-800 border-green-200",
    },
    inactive: {
      label: "Inactive",
      color: "bg-gray-100 text-gray-800 border-gray-200",
    },
    suspended: {
      label: "Suspended",
      color: "bg-red-100 text-red-800 border-red-200",
    },
  };

  const StatusBadge = ({ status }) => {
    const config = statusConfig[status];
    return (
      <span
        className={`inline-flex items-center px-3 py-1 rounded-full border text-sm font-medium ${config.color}`}
      >
        {config.label}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* College Identity Metrics Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl border border-blue-200">
          <h4 className="text-sm font-medium text-blue-600 mb-1">
            Total Students
          </h4>
          <p className="text-3xl font-bold text-blue-900">{metrics.total}</p>
        </div>
        <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl border border-green-200">
          <h4 className="text-sm font-medium text-green-600 mb-1">Active</h4>
          <p className="text-3xl font-bold text-green-900">{metrics.active}</p>
        </div>
        <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-6 rounded-xl border border-gray-200">
          <h4 className="text-sm font-medium text-gray-600 mb-1">Inactive</h4>
          <p className="text-3xl font-bold text-gray-900">{metrics.inactive}</p>
        </div>
        <div className="bg-gradient-to-br from-red-50 to-red-100 p-6 rounded-xl border border-red-200">
          <h4 className="text-sm font-medium text-red-600 mb-1">Suspended</h4>
          <p className="text-3xl font-bold text-red-900">{metrics.suspended}</p>
        </div>
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl border border-purple-200">
          <h4 className="text-sm font-medium text-purple-600 mb-1">Colleges</h4>
          <p className="text-3xl font-bold text-purple-900">
            {metrics.uniqueColleges}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        {/* Search and Filter Controls */}
        <div className="p-6 border-b border-gray-200 flex flex-wrap items-center gap-4">
          <div className="flex-1 min-w-64">
            <Input
              placeholder="Search by name, email, or roll number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              leftIcon={<Search size={16} />}
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-gray-500" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field min-w-32"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.Cell isHeader>Student</Table.Cell>
              <Table.Cell isHeader>Roll Number</Table.Cell>
              <Table.Cell isHeader>College</Table.Cell>
              <Table.Cell isHeader>Course</Table.Cell>
              <Table.Cell isHeader>Batch</Table.Cell>
              <Table.Cell isHeader>Status</Table.Cell>
              <Table.Cell isHeader>Join Date</Table.Cell>
              <Table.Cell isHeader className="text-right">
                Actions
              </Table.Cell>
            </Table.Row>
          </Table.Header>

          <Table.Body>
            {paginatedStudents.length > 0 ? (
              paginatedStudents.map((student) => (
                <Table.Row key={student.id}>
                  <Table.Cell>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                        {student.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {student.name}
                        </p>
                        <p className="text-sm text-gray-500 flex items-center gap-1">
                          <Mail size={12} />
                          {student.email}
                        </p>
                      </div>
                    </div>
                  </Table.Cell>

                  <Table.Cell>
                    <span className="font-mono text-gray-700">
                      {student.rollNumber}
                    </span>
                  </Table.Cell>

                  <Table.Cell>
                    <span className="text-gray-700">{student.college}</span>
                  </Table.Cell>

                  <Table.Cell>
                    <span className="text-gray-700">{student.course}</span>
                  </Table.Cell>

                  <Table.Cell>
                    <span className="text-gray-700">{student.batch}</span>
                  </Table.Cell>

                  <Table.Cell>
                    <StatusBadge status={student.status} />
                  </Table.Cell>

                  <Table.Cell>
                    <span className="text-gray-600">{student.joinDate}</span>
                  </Table.Cell>

                  <Table.Cell className="text-right">
                    <div className="flex items-center gap-2 justify-end">
                      {onView && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onView(student)}
                          leftIcon={<Eye size={14} />}
                        >
                          View
                        </Button>
                      )}
                      {onEdit && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onEdit(student)}
                          leftIcon={<Edit size={14} />}
                        >
                          Edit
                        </Button>
                      )}
                      {onDelete && (
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => onDelete(student)}
                          leftIcon={<Trash2 size={14} />}
                        >
                          Delete
                        </Button>
                      )}
                    </div>
                  </Table.Cell>
                </Table.Row>
              ))
            ) : (
              <Table.Row>
                <Table.Cell className="text-center py-12" colSpan={8}>
                  <div className="text-gray-500">
                    <p className="text-lg font-medium">No students found</p>
                    <p className="text-sm">
                      Try adjusting your search or filters
                    </p>
                  </div>
                </Table.Cell>
              </Table.Row>
            )}
          </Table.Body>
        </Table>

        {/* Pagination */}
        {filteredStudents.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            itemsPerPage={itemsPerPage}
            totalItems={filteredStudents.length}
          />
        )}
      </div>
    </div>
  );
};

export default StudentListTable;
