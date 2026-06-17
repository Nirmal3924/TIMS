"use client";

import React from "react";
import { Clock } from "lucide-react";

export default function ActivityGrid() {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      {/* Recent Students */}
      <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-base font-bold text-gray-900">
              Recent Students
            </h3>
            <button className="text-xs font-bold text-pink-500 hover:text-pink-600 transition">
              View All
            </button>
          </div>
          <div className="space-y-4">
            {[
              {
                name: "Nirmal Kumar",
                course: "MERN Stack Development",
                batch: "A1",
                status: "Active",
                avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=64&q=80",
              },
              {
                name: "Rahul Sharma",
                course: "Python Programming",
                batch: "B2",
                status: "Active",
                avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=64&q=80",
              },
              {
                name: "Priya Singh",
                course: "Data Science",
                batch: "C1",
                status: "Active",
                avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=64&q=80",
              },
              {
                name: "Aman Verma",
                course: "Java Development",
                batch: "A2",
                status: "Active",
                avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=64&q=80",
              },
              {
                name: "Neha Gupta",
                course: "UI/UX Design",
                batch: "B1",
                status: "Active",
                avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=64&q=80",
              },
            ].map((student, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-1 hover:bg-gray-50/50 rounded-xl transition"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={student.avatar}
                    alt={student.name}
                    className="w-10 h-10 rounded-full object-cover border border-gray-100"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-gray-800">
                      {student.name}
                    </h4>
                    <p className="text-[11px] text-gray-400 font-medium">
                      {student.course}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="bg-gray-50 border border-gray-100 text-gray-500 text-[10px] font-bold px-2 py-0.5 rounded-md">
                    {student.batch}
                  </span>
                  <span className="bg-emerald-50 text-emerald-600 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                    {student.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Payments */}
      <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-base font-bold text-gray-900">
              Recent Payments
            </h3>
            <button className="text-xs font-bold text-pink-500 hover:text-pink-600 transition">
              View All
            </button>
          </div>
          <div className="space-y-4">
            {[
              {
                name: "Rahul Sharma",
                course: "MERN Stack Development",
                amount: "₹ 5,000",
                status: "Paid",
              },
              {
                name: "Nirmal Kumar",
                course: "MERN Stack Development",
                amount: "₹ 3,500",
                status: "Paid",
              },
              {
                name: "Priya Singh",
                course: "Data Science",
                amount: "₹ 6,000",
                status: "Pending",
              },
              {
                name: "Aman Verma",
                course: "Java Development",
                amount: "₹ 4,000",
                status: "Paid",
              },
              {
                name: "Neha Gupta",
                course: "UI/UX Design",
                amount: "₹ 3,000",
                status: "Overdue",
              },
            ].map((payment, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-1 hover:bg-gray-50/50 rounded-xl transition"
              >
                <div>
                  <h4 className="text-xs font-bold text-gray-800">
                    {payment.name}
                  </h4>
                  <p className="text-[11px] text-gray-400 font-medium">
                    {payment.course}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-extrabold text-gray-800">
                    {payment.amount}
                  </span>
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full select-none ${
                      payment.status === "Paid"
                        ? "bg-emerald-50 text-emerald-600"
                        : payment.status === "Pending"
                          ? "bg-amber-50 text-amber-600"
                          : "bg-rose-50 text-rose-600"
                    }`}
                  >
                    {payment.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Upcoming Classes */}
      <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-base font-bold text-gray-900">
              Upcoming Classes
            </h3>
            <button className="text-xs font-bold text-pink-500 hover:text-pink-600 transition">
              View All
            </button>
          </div>
          <div className="space-y-4">
            {[
              {
                time: "10:00 AM",
                title: "MERN Stack Development (A1)",
                trainer: "Trainer: John Doe",
              },
              {
                time: "12:00 PM",
                title: "Python Programming (B2)",
                trainer: "Trainer: David Smith",
              },
              {
                time: "03:00 PM",
                title: "Data Science (C1)",
                trainer: "Trainer: Emily Johnson",
              },
            ].map((classItem, index) => (
              <div
                key={index}
                className="flex items-start gap-3 p-1 hover:bg-gray-50/50 rounded-xl transition"
              >
                <div className="p-2 bg-pink-50 rounded-xl text-pink-500 mt-0.5">
                  <Clock size={16} />
                </div>
                <div>
                  <span className="text-[10px] font-extrabold text-pink-500 uppercase tracking-wider">
                    {classItem.time}
                  </span>
                  <h4 className="text-xs font-bold text-gray-800 mt-0.5 leading-snug">
                    {classItem.title}
                  </h4>
                  <p className="text-[10px] text-gray-400 font-semibold mt-0.5">
                    {classItem.trainer}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
