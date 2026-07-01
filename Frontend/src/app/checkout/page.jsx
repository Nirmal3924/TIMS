"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { 
  CreditCard, 
  Lock, 
  Shield, 
  ArrowLeft,
  CheckCircle,
  ChevronRight,
  Sparkles,
  AlertCircle,
  XCircle
} from "lucide-react";
import api from "@/services/api";
import useAuthStore from "@/store/authStore";
import Navbar from "@/components/common/Navbar";

import { Suspense } from "react";

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

function CheckoutPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const courseId = searchParams ? searchParams.get("courseId") : null;
  const { isAuthenticated, isInitialized } = useAuthStore();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [paymentError, setPaymentError] = useState(null);
  const [paymentCancelled, setPaymentCancelled] = useState(false);
  const [transactionId, setTransactionId] = useState("");

  useEffect(() => {
    // If not authenticated after auth state is initialized, redirect to login
    if (isInitialized && !isAuthenticated) {
      router.replace(`/auth/login?course=${courseId || ""}`);
      return;
    }

    if (!courseId) return;

    const loadCourse = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/courses/${courseId}`);
        setCourse(res.data?.data || null);
      } catch (err) {
        console.error("Failed to load course for checkout:", err);
      } finally {
        setLoading(false);
      }
    };
    loadCourse();
  }, [courseId, isAuthenticated, isInitialized]);

  if (loading || !isInitialized) {
    return (
      <div className="min-h-screen bg-slate-50 text-gray-800 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-650"></div>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-slate-50 text-gray-800 flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <h2 className="text-xl font-black text-gray-800">Invalid Checkout Request</h2>
          <button 
            onClick={() => router.push("/courses")}
            className="mt-4 px-5 py-3 bg-slate-900 text-white rounded-2xl font-bold text-xs"
          >
            Back to Courses
          </button>
        </div>
      </div>
    );
  }

  const courseFee = course.fees || course.price || 25000;

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    setIsProcessing(true);
    setPaymentError(null);
    setPaymentCancelled(false);

    try {
      // 1. Load Razorpay Script
      const isScriptLoaded = await loadRazorpayScript();
      if (!isScriptLoaded) {
        throw new Error("Failed to load Razorpay SDK. Please check your internet connection.");
      }

      // 2. Create order on the backend
      const orderRes = await api.post("/payments/create-order", { courseId: course.id });
      if (!orderRes.data || !orderRes.data.success) {
        throw new Error(orderRes.data?.message || "Failed to create payment order on the backend");
      }

      const { order, keyId, student: studentInfo } = orderRes.data;

      // 3. Configure Razorpay options
      const options = {
        key: keyId,
        amount: order.amount,
        currency: order.currency,
        name: "TIMS Pay",
        description: `Course Purchase: ${course.name}`,
        order_id: order.id,
        prefill: {
          name: studentInfo.fullName,
          email: studentInfo.email,
          contact: studentInfo.phone,
        },
        theme: {
          color: "#4f46e5",
        },
        handler: async function (response) {
          setIsProcessing(true);
          try {
            // 4. Verify payment signature on the backend
            const verifyPayload = {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              courseId: course.id,
            };

            const verifyRes = await api.post("/payments/verify", verifyPayload);

            if (verifyRes.data && verifyRes.data.success) {
              setTransactionId(response.razorpay_payment_id);
              setPaymentSuccess(true);
            } else {
              throw new Error(verifyRes.data?.message || "Payment verification failed");
            }
          } catch (verifyErr) {
            console.error("Verification failed:", verifyErr);
            setPaymentError(verifyErr.response?.data?.message || verifyErr.message || "Failed to verify signature on the server");
          } finally {
            setIsProcessing(false);
          }
        },
        modal: {
          ondismiss: function () {
            setIsProcessing(false);
            setPaymentCancelled(true);
          },
        },
      };

      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.open();
    } catch (err) {
      console.error("Payment initiation failed:", err);
      setPaymentError(err.response?.data?.message || err.message || "An error occurred while initiating payment");
      setIsProcessing(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-gray-800 antialiased pb-20">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-left">
        {paymentSuccess ? (
          /* PAYMENT SUCCESS SCREEN */
          <div className="p-8 md:p-12 rounded-[32px] border text-center shadow-xl bg-white max-w-xl mx-auto space-y-6">
            <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner animate-pulse">
              <CheckCircle size={44} />
            </div>

            <div className="space-y-2">
              <span className="px-3 py-1 rounded-full bg-emerald-100/50 text-[10px] font-black text-emerald-600 border border-emerald-200/50 uppercase tracking-wider inline-block">
                Payment Successful
              </span>
              <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
                Enrollment Activated!
              </h1>
              <p className="text-xs md:text-sm font-semibold text-gray-500 max-w-sm mx-auto leading-relaxed">
                Your payment is verified. We have created your enrollment profile and linked the program to your learning dashboard.
              </p>
            </div>

            <div className="p-5 rounded-2xl border bg-gray-50 text-xs font-semibold space-y-3 text-left">
              <div className="flex justify-between">
                <span className="text-gray-400">Razorpay Payment ID</span>
                <span className="text-gray-850 font-bold font-mono">{transactionId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Course Name</span>
                <span className="text-gray-855 font-bold truncate max-w-xs">{course.name}</span>
              </div>
              <div className="flex justify-between border-t pt-2.5 mt-2.5">
                <span className="text-gray-400">Enrollment Status</span>
                <span className="text-emerald-600 font-extrabold uppercase flex items-center gap-1">
                  <Sparkles size={11} className="animate-spin" /> Active
                </span>
              </div>
            </div>

            <button
              onClick={() => router.replace("/student")}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-2xl shadow-lg transition duration-200"
            >
              Go to Dashboard
            </button>
          </div>
        ) : (
          /* CHECKOUT INTERFACE */
          <div className="space-y-6">
            <button 
              onClick={() => router.push(`/courses/${course.id}`)}
              className="inline-flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-indigo-650 transition"
            >
              <ArrowLeft size={14} /> Back to Details
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
              {/* Payment Info (Span 3) */}
              <div className="lg:col-span-3 space-y-6">
                <div className="p-6 md:p-8 rounded-[28px] border bg-white shadow-sm">
                  <h2 className="text-xl font-extrabold mb-4 flex items-center gap-2 text-slate-900">
                    <Shield size={20} className="text-indigo-500" />
                    Secure Checkout
                  </h2>

                  <p className="text-xs font-semibold leading-relaxed mb-6 text-gray-500">
                    We use Razorpay to process payments. You can choose to pay securely via UPI, Cards (Visa, Mastercard, RuPay, etc.), Net Banking, or popular wallets.
                  </p>

                  {paymentError && (
                    <div className="p-4 mb-6 rounded-2xl bg-rose-50 border border-rose-100 flex items-start gap-3">
                      <XCircle className="text-rose-500 flex-shrink-0 mt-0.5" size={16} />
                      <div className="text-xs font-bold text-rose-600">
                        <p className="font-extrabold">Payment Failed</p>
                        <p className="mt-1 font-semibold">{paymentError}</p>
                      </div>
                    </div>
                  )}

                  {paymentCancelled && (
                    <div className="p-4 mb-6 rounded-2xl bg-amber-50 border border-amber-100 flex items-start gap-3">
                      <AlertCircle className="text-amber-500 flex-shrink-0 mt-0.5" size={16} />
                      <div className="text-xs font-bold text-amber-600">
                        <p className="font-extrabold">Payment Cancelled</p>
                        <p className="mt-1 font-semibold">You closed the Razorpay payment window. Please try again when ready.</p>
                      </div>
                    </div>
                  )}

                  <div className="p-5 rounded-2xl border mb-8 flex gap-3 text-xs font-semibold items-start leading-relaxed bg-gray-50 border-gray-150">
                    <Lock size={20} className="text-indigo-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-gray-800">Secure Transaction Protocol</p>
                      <p className="text-[10px] text-gray-400 mt-0.5">Your payment is encrypted and verified only on our backend servers. We never store or see your credit card or credentials.</p>
                    </div>
                  </div>

                  <form onSubmit={handlePaymentSubmit}>
                    <button
                      type="submit"
                      disabled={isProcessing}
                      className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-2xl shadow-lg transition duration-200 flex items-center justify-center gap-2 disabled:opacity-75 disabled:cursor-not-allowed"
                    >
                      {isProcessing ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          Processing Payment Securely...
                        </>
                      ) : (
                        <>
                          Proceed to Secure Payment ({formatCurrency(courseFee)}) <ChevronRight size={14} />
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </div>

              {/* Right Summary Sidebar (Span 2) */}
              <div className="lg:col-span-2 space-y-6">
                <div className="p-6 rounded-[28px] border bg-white shadow-sm space-y-6">
                  <h3 className="text-sm font-extrabold text-gray-955">Checkout Summary</h3>

                  <div className="space-y-4 text-xs font-semibold">
                    <div className="space-y-1">
                      <span className="text-gray-400 block uppercase text-[9px] font-black">Program</span>
                      <span className="text-gray-800 leading-tight block">{course.name}</span>
                    </div>

                    <div className="space-y-1 border-t pt-4">
                      <span className="text-gray-400 block uppercase text-[9px] font-black">Duration</span>
                      <span className="text-gray-800 block">{course.duration || "6 Months"}</span>
                    </div>

                    <div className="border-t pt-4 space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400">Subtotal</span>
                        <span className="text-gray-800">{formatCurrency(courseFee)}</span>
                      </div>
                      <div className="flex justify-between items-center text-indigo-650 font-extrabold border-t border-dashed pt-2.5">
                        <span>Total Due</span>
                        <span>{formatCurrency(courseFee)}</span>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl border bg-gray-50 flex gap-2.5 text-[10px] font-semibold leading-normal text-gray-400">
                      <Lock size={15} className="text-indigo-500 flex-shrink-0 mt-0.5" />
                      <span>Security Policy: Payments are processed over authenticated secure SSL endpoints. Enrollment is provisioned instantly upon database confirmation.</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-slate-50 text-gray-800 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-650"></div>
        </div>
      </div>
    }>
      <CheckoutPageContent />
    </Suspense>
  );
}
