"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  Lock,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import useAuthStore from "@/store/authStore";

function ResetPasswordFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950">
      <Loader2 className="animate-spin text-primary-500" size={36} />
    </div>
  );
}

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const resetPassword = useAuthStore((s) => s.resetPassword);
  const hydrateFromStorage = useAuthStore((s) => s.hydrateFromStorage);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isSubmitting = useAuthStore((s) => s.isSubmitting);
  const error = useAuthStore((s) => s.error);
  const lastMessage = useAuthStore((s) => s.lastMessage);
  const clearError = useAuthStore((s) => s.clearError);
  const getHomePath = useAuthStore((s) => s.getHomePath);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isPasswordReset, setIsPasswordReset] = useState(false);
  const [localError, setLocalError] = useState("");

  const token = searchParams.get("token");
  const redirectParam = searchParams.get("redirect");

  useEffect(() => {
    hydrateFromStorage();
  }, [hydrateFromStorage]);

  useEffect(() => {
    if (isAuthenticated) {
      router.replace(redirectParam || getHomePath());
    }
  }, [isAuthenticated, redirectParam, getHomePath, router]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    clearError();
    setLocalError("");

    if (!token) {
      setLocalError("Reset token is missing. Please request a new reset link.");
      return;
    }

    if (password !== confirmPassword) {
      setLocalError("Passwords do not match");
      return;
    }

    if (password.length < 8) {
      setLocalError("Password must be at least 8 characters");
      return;
    }

    try {
      await resetPassword({ token, password, confirmPassword });
      setIsPasswordReset(true);
    } catch {
      // Error surfaced via auth store
    }
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* Brand panel */}
        <div className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 lg:flex lg:flex-col lg:justify-between lg:p-12">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(129,140,248,0.22),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.12),transparent_40%)]" />

          <div className="relative">
            <div className="inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500 text-white shadow-lg shadow-indigo-500/30">
                <GraduationCap size={24} />
              </div>
              <div>
                <p className="text-lg font-bold text-white">TIMS</p>
                <p className="text-xs text-slate-300">
                  Training & Internship Management
                </p>
              </div>
            </div>
          </div>

          <div className="relative space-y-6">
            <h1 className="max-w-md text-4xl font-bold leading-tight text-white">
              Reset your password
            </h1>
            <p className="max-w-lg text-sm leading-7 text-slate-300">
              Create a new secure password for your account.
            </p>

            <div className="flex flex-wrap gap-3">
              {[
                "Secure password reset",
                "JWT verified tokens",
                "Strong password requirements",
              ].map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-medium text-slate-200"
                >
                  <ShieldCheck size={14} className="text-emerald-300" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          <p className="relative text-xs text-slate-500">
            © {new Date().getFullYear()} TIMS. All rights reserved.
          </p>
        </div>

        {/* Reset password form */}
        <div className="flex items-center justify-center px-6 py-12 sm:px-10">
          <div className="w-full max-w-md">
            <div className="mb-8 lg:hidden">
              <div className="inline-flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-600 text-white">
                  <GraduationCap size={22} />
                </div>
                <div>
                  <p className="text-lg font-bold text-white">TIMS</p>
                  <p className="text-xs text-slate-400">Set new password</p>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl shadow-black/20 backdrop-blur sm:p-10">
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-white">
                  {isPasswordReset
                    ? "Password reset successful!"
                    : "Create new password"}
                </h2>
                <p className="mt-2 text-sm text-slate-400">
                  {isPasswordReset
                    ? "Your password has been updated. You can now sign in with your new password."
                    : "Enter your new password below."}
                </p>
              </div>

              {(error || localError) && (
                <div className="mb-6 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                  {localError || error}
                </div>
              )}

              {isPasswordReset ? (
                <div className="space-y-6">
                  <div className="flex flex-col items-center text-center space-y-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10">
                      <CheckCircle2 size={40} className="text-emerald-400" />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <Link
                      href="/auth/login"
                      className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-primary-600/25 transition hover:bg-primary-500"
                    >
                      Sign in with new password
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label
                      htmlFor="password"
                      className="mb-2 block text-sm font-medium text-slate-300"
                    >
                      New password
                    </label>
                    <div className="relative">
                      <Lock
                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                        size={18}
                      />

                      <input
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        required
                        minLength={8}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 py-3 pl-11 pr-12 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/30"
                      />

                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-800 hover:text-slate-300"
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                      >
                        {showPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="confirmPassword"
                      className="mb-2 block text-sm font-medium text-slate-300"
                    >
                      Confirm new password
                    </label>
                    <div className="relative">
                      <Lock
                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                        size={18}
                      />

                      <input
                        id="confirmPassword"
                        name="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        autoComplete="new-password"
                        required
                        minLength={8}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 py-3 pl-11 pr-12 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/30"
                      />

                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-800 hover:text-slate-300"
                        aria-label={
                          showConfirmPassword
                            ? "Hide password"
                            : "Show password"
                        }
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-primary-600/25 transition hover:bg-primary-500 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Resetting password...
                      </>
                    ) : (
                      "Reset password"
                    )}
                  </button>
                </form>
              )}

              <p className="mt-8 text-center text-sm text-slate-500">
                Remember your password?{" "}
                <Link
                  href="/auth/login"
                  className="font-medium text-primary-400 transition hover:text-primary-300"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<ResetPasswordFallback />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
