"use client";

import React from "react";
import { Clock, Mail, ShieldCheck, ArrowUpRight } from "lucide-react";
import Link from "next/link";

export default function PendingApprovalPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950">
      <div className="flex min-h-screen items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="rounded-3xl border border-indigo-500/20 bg-slate-900/80 p-8 shadow-2xl shadow-indigo-500/10 backdrop-blur">
            <div className="flex flex-col items-center text-center">
              <div className="mb-6 inline-flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/30">
                <Clock size={40} />
              </div>
              
              <h1 className="mb-3 text-2xl font-bold text-white">
                Account under review
              </h1>
              
              <p className="mb-8 text-sm text-slate-400">
                Thank you for registering! Your account is currently awaiting approval from an administrator. You will receive an email notification once your account is approved.
              </p>

              <div className="mb-8 w-full rounded-2xl border border-slate-700 bg-slate-950/50 p-5">
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
                    <ShieldCheck size={20} />
                  </div>
                  <div className="text-left">
                    <p className="text-xs text-slate-500 font-medium">Status</p>
                    <p className="text-sm font-semibold text-amber-400">Pending Approval</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
                    <Mail size={20} />
                  </div>
                  <div className="text-left">
                    <p className="text-xs text-slate-500 font-medium">Next step</p>
                    <p className="text-sm font-semibold text-slate-300">
                      Check your email for updates
                    </p>
                  </div>
                </div>
              </div>

              <Link
                href="/auth/login"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold text-sm shadow-lg shadow-indigo-500/25 hover:from-indigo-500 hover:to-purple-500 transition"
              >
                Go to Login
                <ArrowUpRight size={16} />
              </Link>

              <p className="mt-6 text-xs text-slate-500">
                If you believe this is an error, please contact the administrator.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
