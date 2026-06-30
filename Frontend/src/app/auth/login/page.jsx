"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FcGoogle } from "react-icons/fc";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { motion } from "framer-motion";
import useAuthStore from "../../../store/authStore";
import PremiumBackground from "../../../components/PremiumBackground";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const loginUser = useAuthStore((state) => state.loginUser);
  const clearError = useAuthStore((state) => state.clearError);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    clearError();

    if (!email.trim() || !password) {
      setError("Email and password are required");
      setLoading(false);
      return;
    }

    try {
      const result = await loginUser({ email, password });
      if (result?.token) {
        const searchParams = new URLSearchParams(window.location.search);
        const courseId = searchParams.get("course");
        const userRole = result?.user?.role?.toLowerCase() || "student";
        
        console.log("=== LOGIN SUCCESS ===");
        console.log("User Email:", result?.user?.email);
        console.log("User Role:", result?.user?.role);
        console.log("JWT Role:", result?.user?.role);
        const targetPath = courseId ? `/courses/${courseId}` : `/${userRole}`;
        console.log("Redirect Path:", targetPath);
        console.log("Navigating to:", targetPath);

        if (courseId) {
          router.replace(`/courses/${courseId}`);
        } else {
          router.replace(`/${userRole}`);
        }
      }
    } catch (err) {
      setError(
        err.message || "An error occurred during login. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <PremiumBackground>
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full bg-white/70 backdrop-blur-xl border border-white/20 rounded-[24px] shadow-2xl p-8 sm:px-10 sm:py-10 relative"
      >
        <div className="absolute inset-0 rounded-[24px] pointer-events-none border border-white/80" />

        <div className="mb-8 text-center relative z-10">
          <Link href="/" className="inline-block mb-4 group cursor-pointer">
            <h1 className="text-2xl font-black tracking-tighter text-[#0f172a] group-hover:text-[#3B82F6] transition-colors duration-300">
              TIMS<span className="text-[#3B82F6]">.</span>
            </h1>
          </Link>
          
          <h2 className="text-3xl font-bold text-[#0f172a] mb-2 tracking-tight">
            Welcome Back
          </h2>
          <p className="text-[#64748b] text-sm md:text-base font-medium">
            Don't have an account?{" "}
            <Link href="/auth/signup" className="text-[#3B82F6] hover:text-[#2563EB] hover:underline font-semibold transition-colors cursor-pointer">
              Sign up
            </Link>
          </p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 p-4 rounded-xl bg-red-50/80 backdrop-blur-sm border border-red-100 text-red-600 text-sm text-center font-medium shadow-sm relative z-10"
          >
            {error}
          </motion.div>
        )}

        <form onSubmit={handleLogin} className="space-y-5 relative z-10">
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-[#0f172a]">Email address</label>
            <input
              type="email"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white/60 text-[#0f172a] px-4 py-3.5 rounded-xl border border-gray-200/80 focus:border-[#3B82F6] focus:ring-4 focus:ring-[#3B82F6]/10 outline-none transition-all placeholder:text-[#94a3b8] font-medium hover:bg-white/90"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-sm font-semibold text-[#0f172a]">Password</label>
              <Link href="/auth/forgot-password" className="text-sm font-semibold text-[#3B82F6] hover:text-[#2563EB] transition-colors">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white/60 text-[#0f172a] px-4 py-3.5 pr-12 rounded-xl border border-gray-200/80 focus:border-[#3B82F6] focus:ring-4 focus:ring-[#3B82F6]/10 outline-none transition-all placeholder:text-[#94a3b8] font-medium hover:bg-white/90"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#94a3b8] hover:text-[#64748b] transition-colors focus:outline-none cursor-pointer"
              >
                {showPassword ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
              </button>
            </div>
          </div>

          <div className="flex items-center pt-2">
            <label className="flex items-center gap-3 cursor-pointer group">
              <div className="relative flex items-center justify-center">
                <input
                  type="checkbox"
                  className="peer appearance-none w-5 h-5 border-2 border-gray-200 rounded-[6px] bg-white checked:bg-[#0f172a] checked:border-[#0f172a] focus:ring-4 focus:ring-[#0f172a]/10 outline-none transition-all cursor-pointer"
                />
                <svg className="absolute w-3 h-3 text-white opacity-0 peer-checked:opacity-100 pointer-events-none transition-opacity" viewBox="0 0 14 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M1 5L4.5 8.5L13 1" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <span className="text-sm font-medium text-[#64748b] group-hover:text-[#0f172a] transition-colors">
                Remember me for 30 days
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#0f172a] text-white font-bold py-3.5 rounded-xl hover:bg-[#1e293b] transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-[#0f172a]/20 active:scale-[0.98] cursor-pointer mt-6 disabled:opacity-70 disabled:hover:translate-y-0 disabled:active:scale-100"
          >
            {loading ? 'Signing in...' : 'Sign in to account'}
          </button>
        </form>

        <div className="my-8 flex items-center gap-4 relative z-10">
          <div className="flex-1 h-px bg-gradient-to-r from-transparent to-gray-200"></div>
          <span className="text-xs font-semibold text-[#94a3b8] uppercase tracking-wider">Or continue with</span>
          <div className="flex-1 h-px bg-gradient-to-l from-transparent to-gray-200"></div>
        </div>

        <button type="button" className="relative z-10 w-full flex items-center justify-center gap-3 bg-white hover:bg-[#f8fafc] text-[#0f172a] py-3.5 rounded-xl border border-gray-200 transition-all focus:outline-none focus:ring-4 focus:ring-gray-100 hover:shadow-sm cursor-pointer font-semibold">
          <FcGoogle size={22} />
          <span>Sign in with Google</span>
        </button>
      </motion.div>
    </PremiumBackground>
  );
};

export default Login;