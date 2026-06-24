"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FcGoogle } from "react-icons/fc";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { motion } from "framer-motion";
import authService from "../../../services/auth.service";
import useAuthStore from "../../../store/authStore";
import PremiumBackground from "../../../components/PremiumBackground";

const Signup = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("STUDENT");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  
  const router = useRouter();
  const signupUser = useAuthStore((state) => state.signupUser);
  const clearError = useAuthStore((state) => state.clearError);

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();
    setError("");

    if (!name.trim() || !email.trim() || !password || !phone.trim() || !confirmPassword) {
      setError("All fields are required");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      const result = await signupUser({ name, email, phone, password, role });

      if (result?.pendingApproval || result?.user?.status === "PENDING") {
        router.replace("/auth/pending-approval");
      } else {
        const searchParams = new URLSearchParams(window.location.search);
        const courseId = searchParams.get("course");
        const redirectParam = searchParams.get("redirect");
        const userRole = result?.user?.role?.toLowerCase() || "student";
        
        if (courseId) {
          router.replace(`/courses/${courseId}`);
        } else {
          router.replace(redirectParam || `/${userRole}`);
        }
      }
    } catch (err) {
      setError(err.message || "An error occurred during signup.");
    }
  };

  return (
    <PremiumBackground>
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full bg-white/70 backdrop-blur-xl border border-white/20 rounded-[24px] shadow-2xl p-6 sm:px-8 sm:py-6 relative"
      >
        <div className="mb-5 text-center relative z-10">
          <Link href="/" className="inline-block mb-3 group cursor-pointer">
            <h1 className="text-xl font-black tracking-tighter text-[#0f172a] group-hover:text-[#3B82F6] transition-colors duration-300">
              TIMS<span className="text-[#3B82F6]">.</span>
            </h1>
          </Link>

          <h2 className="text-2xl font-bold text-[#0f172a] mb-1.5 tracking-tight">
            Create Your Account
          </h2>
          <p className="text-[#64748b] text-sm font-medium">
            Already have an account?{" "}
            <Link
              href="/auth/login"
              className="text-[#3B82F6] hover:text-[#2563EB] font-semibold transition-colors cursor-pointer"
            >
              Log in
            </Link>
          </p>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-4 p-3 rounded-xl bg-red-50/80 backdrop-blur-sm border border-red-100 text-red-600 text-xs text-center font-medium shadow-sm relative z-10"
          >
            {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5 relative z-10">
          <div className="flex gap-3">
            <div className="space-y-1 w-1/2">
              <label className="text-xs font-semibold text-[#0f172a]">Full Name</label>
              <input
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white/60 text-[#0f172a] px-3.5 py-2.5 rounded-lg border border-gray-200/80 focus:border-[#3B82F6] focus:ring-2 focus:ring-[#3B82F6]/20 outline-none transition-all placeholder:text-[#94a3b8] font-medium hover:bg-white/90 text-sm"
              />
            </div>

            <div className="space-y-1 w-1/2">
              <label className="text-xs font-semibold text-[#0f172a]">Email address</label>
              <input
                type="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white/60 text-[#0f172a] px-3.5 py-2.5 rounded-lg border border-gray-200/80 focus:border-[#3B82F6] focus:ring-2 focus:ring-[#3B82F6]/20 outline-none transition-all placeholder:text-[#94a3b8] font-medium hover:bg-white/90 text-sm"
              />
            </div>
          </div>

          <div className="flex gap-3">
            <div className="space-y-1 w-1/2">
              <label className="text-xs font-semibold text-[#0f172a]">Phone</label>
              <input
                type="text"
                placeholder="1234567890"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-white/60 text-[#0f172a] px-3.5 py-2.5 rounded-lg border border-gray-200/80 focus:border-[#3B82F6] focus:ring-2 focus:ring-[#3B82F6]/20 outline-none transition-all placeholder:text-[#94a3b8] font-medium hover:bg-white/90 text-sm"
              />
            </div>

            <div className="space-y-1 w-1/2">
              <label className="text-xs font-semibold text-[#0f172a]">Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-white/60 text-[#0f172a] px-3.5 py-2.5 rounded-lg border border-gray-200/80 focus:border-[#3B82F6] focus:ring-2 focus:ring-[#3B82F6]/20 outline-none transition-all font-medium hover:bg-white/90 text-sm"
              >
                <option value="STUDENT">Student</option>
                <option value="TRAINER">Trainer</option>
                <option value="HR">HR Manager</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="space-y-1 w-1/2">
              <label className="text-xs font-semibold text-[#0f172a]">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white/60 text-[#0f172a] px-3.5 py-2.5 pr-10 rounded-lg border border-gray-200/80 focus:border-[#3B82F6] focus:ring-2 focus:ring-[#3B82F6]/20 outline-none transition-all placeholder:text-[#94a3b8] font-medium hover:bg-white/90 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94a3b8] hover:text-[#64748b] transition-colors focus:outline-none cursor-pointer"
                >
                  {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                </button>
              </div>
            </div>

            <div className="space-y-1 w-1/2">
              <label className="text-xs font-semibold text-[#0f172a]">Confirm Password</label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-white/60 text-[#0f172a] px-3.5 py-2.5 pr-10 rounded-lg border border-gray-200/80 focus:border-[#3B82F6] focus:ring-2 focus:ring-[#3B82F6]/20 outline-none transition-all placeholder:text-[#94a3b8] font-medium hover:bg-white/90 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94a3b8] hover:text-[#64748b] transition-colors focus:outline-none cursor-pointer"
                >
                  {showConfirmPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#0f172a] text-white font-semibold py-3 rounded-lg hover:bg-[#1e293b] transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-[#0f172a]/20 active:scale-[0.98] cursor-pointer mt-2 disabled:opacity-70 disabled:hover:translate-y-0 disabled:active:scale-100 text-sm"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <div className="my-5 flex items-center gap-4 relative z-10">
          <div className="flex-1 h-px bg-gradient-to-r from-transparent to-gray-200"></div>
          <span className="text-[10px] font-bold text-[#94a3b8] uppercase tracking-wider">Or continue with</span>
          <div className="flex-1 h-px bg-gradient-to-l from-transparent to-gray-200"></div>
        </div>

        <button
          type="button"
          className="relative z-10 w-full flex items-center justify-center gap-2.5 bg-white hover:bg-[#f8fafc] text-[#0f172a] py-3 rounded-lg border border-gray-200 transition-all focus:outline-none focus:ring-4 focus:ring-gray-100 hover:shadow-sm cursor-pointer font-semibold text-sm"
        >
          <FcGoogle size={20} />
          <span>Sign up with Google</span>
        </button>
      </motion.div>
    </PremiumBackground>
  );
};

export default Signup;
