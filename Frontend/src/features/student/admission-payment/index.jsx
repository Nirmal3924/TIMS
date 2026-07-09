"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CreditCard,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  Shield,
  Lock,
  Sun,
  Moon,
  Sparkles,
  Smartphone,
  Globe,
  ChevronRight,
  XCircle
} from "lucide-react";
import useAuthStore from "@/store/authStore";
import api from "@/services/api";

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

export default function RegistrationPayment() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const courseId = searchParams ? searchParams.get("courseId") : null;

  const { hydrateFromStorage } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [paymentError, setPaymentError] = useState(null);
  const [paymentCancelled, setPaymentCancelled] = useState(false);
  const [formData, setFormData] = useState(null);
  const [transactionDetails, setTransactionDetails] = useState(null);

  useEffect(() => {
    setMounted(true);
    hydrateFromStorage();
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
      setDarkMode(true);
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }

    // Retrieve submitted form data
    const savedForm = localStorage.getItem("temp_submitted_admission");
    if (savedForm) {
      setFormData(JSON.parse(savedForm));
    }
  }, []);

  if (!mounted) return null;

  const courseName = formData?.courseInfo?.name || "Offline Classroom Course";
  const duration = formData?.courseInfo?.duration || "6 Months";
  const regFee = formData?.courseInfo?.registrationFee || 2500;
  const courseFee = formData?.courseInfo?.fees || 25000;
  const batchCode = formData?.courseInfo?.batch || "TIMS_CLASS_JULY";

  const handlePaymentSubmit = async (e) => {
    if (e) e.preventDefault();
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
      const orderRes = await api.post("/payments/create-order", { courseId });
      if (!orderRes.data || !orderRes.data.success) {
        throw new Error(orderRes.data?.message || "Failed to create payment order on the backend");
      }

      const { order, keyId, student: studentInfo, course: courseInfo } = orderRes.data;

      // 3. Configure Razorpay options
      const options = {
        key: keyId,
        amount: order.amount,
        currency: order.currency,
        name: "TIMS Pay",
        description: `Enrollment Fee for ${courseInfo.name}`,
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
              courseId,
              admissionData: formData, // Send the full admission details
            };

            const verifyRes = await api.post("/payments/verify", verifyPayload);

            if (verifyRes.data && verifyRes.data.success) {
              setTransactionDetails({
                transactionId: response.razorpay_payment_id,
                courseName: courseInfo.name,
                batchCode: batchCode,
                amount: regFee
              });
              setPaymentSuccess(true);
              localStorage.removeItem("temp_submitted_admission");
              localStorage.removeItem(`admission_draft_${courseId}`);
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
    <div className={`min-h-screen text-gray-800 antialiased transition-colors duration-300 ${darkMode ? "dark bg-slate-950 text-slate-100" : "bg-gradient-to-br from-slate-50 via-indigo-50/20 to-purple-50/20"}`}>
      
      {/* Header bar */}
      <header className={`sticky top-0 z-50 backdrop-blur-xl border-b shadow-sm flex items-center h-20 transition-all duration-300 ${darkMode ? "bg-slate-950/80 border-slate-900" : "bg-white/80 border-gray-100/40"}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield size={16} className="text-emerald-500" />
            <span className="text-xs font-bold text-gray-400">100% Secure Gateway Integration</span>
          </div>
          
          <div className="flex items-center gap-4">
            <button
              onClick={() => {
                const nextDark = !darkMode;
                setDarkMode(nextDark);
                if (nextDark) {
                  document.documentElement.classList.add("dark");
                  localStorage.setItem("theme", "dark");
                } else {
                  document.documentElement.classList.remove("dark");
                  localStorage.setItem("theme", "light");
                }
              }}
              className={`p-2.5 border rounded-xl transition ${darkMode ? "bg-slate-900 border-slate-800 text-slate-350 hover:bg-slate-850" : "bg-gray-50 border-gray-100 hover:bg-gray-100 text-gray-650"}`}
            >
              {darkMode ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            <div className="flex items-center gap-2.5">
              <div className="p-2.5 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-2xl shadow-lg">
                <CreditCard size={20} className="text-white" />
              </div>
              <span className={`text-lg font-black bg-gradient-to-r bg-clip-text text-transparent tracking-tight ${darkMode ? "from-white to-gray-300" : "from-slate-900 via-indigo-950 to-purple-900"}`}>TIMS Pay</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16 text-left">
        
        {paymentSuccess ? (
          /* SUCCESS SCREEN */
          <div className={`p-8 md:p-12 rounded-[32px] border text-center shadow-xl backdrop-blur-md max-w-xl mx-auto ${darkMode ? "bg-slate-900/40 border-slate-800" : "bg-white border-white"}`}>
            <div className="w-20 h-20 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner animate-pulse">
              <CheckCircle size={44} />
            </div>
            
            <span className="px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-[9px] font-black text-emerald-600 border border-emerald-100 dark:border-emerald-900/30 uppercase tracking-wider block w-max mx-auto mb-4">
              Payment Verified
            </span>
            
            <h1 className={`text-2xl md:text-3xl font-black tracking-tight ${darkMode ? "text-white" : "text-slate-900"}`}>
              Enrollment Successful!
            </h1>
            
            <p className={`text-xs md:text-sm font-semibold mt-4 leading-relaxed max-w-sm mx-auto ${darkMode ? "text-slate-350" : "text-gray-550"}`}>
              Your payment of <strong>{formatCurrency(transactionDetails?.amount || regFee)}</strong> has been verified. You have been successfully enrolled in <strong>{transactionDetails?.courseName || courseName}</strong>.
            </p>

            <div className={`my-8 p-5 rounded-2xl border text-xs font-semibold space-y-2.5 text-left ${darkMode ? "bg-slate-950/60 border-slate-900" : "bg-gray-50 border-gray-150"}`}>
              <div className="flex justify-between">
                <span className="text-gray-400">Razorpay Payment ID</span>
                <span className={`font-mono ${darkMode ? "text-slate-200" : "text-gray-800"}`}>{transactionDetails?.transactionId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Course Name</span>
                <span className={darkMode ? "text-slate-200" : "text-gray-800"}>{transactionDetails?.courseName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Batch Code</span>
                <span className={darkMode ? "text-slate-200" : "text-gray-800"}>{transactionDetails?.batchCode}</span>
              </div>
              <div className="flex justify-between border-t pt-2.5 mt-2.5">
                <span className="text-gray-400">Status</span>
                <span className="text-emerald-500 font-extrabold uppercase">Paid & Enrolled</span>
              </div>
            </div>

            <button
              onClick={() => router.push("/student")}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-2xl shadow-lg shadow-indigo-100 transition duration-200 flex items-center justify-center gap-2"
            >
              Go to Student Dashboard <ArrowRight size={14} />
            </button>
          </div>
        ) : (
          /* PAYMENT CHECKOUT FORM */
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
            
            {/* Left: Payment Info (Span 3) */}
            <div className="lg:col-span-3 space-y-6">
              <div className={`p-6 md:p-8 rounded-[28px] border shadow-sm backdrop-blur-md transition-all ${darkMode ? "bg-slate-900/40 border-slate-850" : "bg-white border-gray-150/60"}`}>
                <h2 className={`text-xl font-extrabold mb-4 flex items-center gap-2 ${darkMode ? "text-white" : "text-slate-900"}`}>
                  <Shield size={20} className="text-indigo-500" />
                  Secure Checkout
                </h2>

                <p className={`text-xs font-semibold leading-relaxed mb-6 ${darkMode ? "text-slate-400" : "text-gray-500"}`}>
                  We use Razorpay to process payments. You can choose to pay securely via UPI, Cards (Visa, Mastercard, RuPay, etc.), Net Banking, or popular wallets.
                </p>

                {paymentError && (
                  <div className="p-4 mb-6 rounded-2xl bg-rose-50 dark:bg-rose-950/25 border border-rose-100 dark:border-rose-900/40 flex items-start gap-3">
                    <XCircle className="text-rose-500 flex-shrink-0 mt-0.5" size={16} />
                    <div className="text-xs font-bold text-rose-600 dark:text-rose-400">
                      <p className="font-extrabold">Payment Failed</p>
                      <p className="mt-1 font-semibold">{paymentError}</p>
                    </div>
                  </div>
                )}

                {paymentCancelled && (
                  <div className="p-4 mb-6 rounded-2xl bg-amber-50 dark:bg-amber-950/25 border border-amber-100 dark:border-amber-900/40 flex items-start gap-3">
                    <AlertCircle className="text-amber-500 flex-shrink-0 mt-0.5" size={16} />
                    <div className="text-xs font-bold text-amber-600 dark:text-amber-400">
                      <p className="font-extrabold">Payment Cancelled</p>
                      <p className="mt-1 font-semibold">You closed the Razorpay payment window. Please try again when ready.</p>
                    </div>
                  </div>
                )}

                <div className={`p-5 rounded-2xl border mb-8 flex gap-3 text-xs font-semibold items-start leading-relaxed ${darkMode ? "bg-slate-950 border-slate-850" : "bg-gray-50 border-gray-150"}`}>
                  <Lock size={20} className="text-indigo-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className={darkMode ? "text-slate-200" : "text-gray-800"}>Secure Transaction Protocol</p>
                    <p className="text-[10px] text-gray-450 mt-0.5">Your payment is encrypted and verified only on our backend servers. We never store or see your credit card or credentials.</p>
                  </div>
                </div>

                <button
                  onClick={handlePaymentSubmit}
                  disabled={isProcessing}
                  className="w-full py-4 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-2xl shadow-lg shadow-indigo-150/45 transition duration-200 flex items-center justify-center gap-2 disabled:opacity-75 disabled:cursor-not-allowed"
                >
                  {isProcessing ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Processing Payment Securely...
                    </>
                  ) : (
                    <>
                      Proceed to Secure Payment ({formatCurrency(regFee)}) <ChevronRight size={14} />
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Right: Payment details (Span 2) */}
            <div className="lg:col-span-2 space-y-6">
              <div className={`p-6 rounded-[28px] border shadow-sm backdrop-blur-md transition-all ${darkMode ? "bg-slate-900/40 border-slate-850 text-slate-100" : "bg-white border-gray-150/60"}`}>
                <h3 className={`text-base font-extrabold mb-6 ${darkMode ? "text-white" : "text-slate-900"}`}>Order Summary</h3>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-start text-xs font-semibold">
                    <div>
                      <span className="text-gray-400 block uppercase text-[9px] font-black">Applied Program</span>
                      <span className={darkMode ? "text-slate-200" : "text-gray-855"}>{courseName}</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-start text-xs font-semibold border-t pt-4">
                    <div>
                      <span className="text-gray-400 block uppercase text-[9px] font-black">Duration</span>
                      <span className={darkMode ? "text-slate-200" : "text-gray-855"}>{duration}</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-start text-xs font-semibold border-t pt-4">
                    <div>
                      <span className="text-gray-400 block uppercase text-[9px] font-black">Batch Code</span>
                      <span className={darkMode ? "text-slate-200" : "text-gray-855"}>{batchCode}</span>
                    </div>
                  </div>

                  <div className="border-t pt-4 space-y-3">
                    <div className="flex justify-between items-center text-xs font-semibold">
                      <span className="text-gray-400">Total Course Fee</span>
                      <span className={darkMode ? "text-slate-200" : "text-gray-855"}>{formatCurrency(courseFee)}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs font-semibold">
                      <span className="text-gray-400">Registration Fee Due</span>
                      <span className="text-indigo-600 dark:text-indigo-400 font-extrabold">{formatCurrency(regFee)}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs font-semibold border-t pt-3">
                      <span className="text-gray-400">Outstanding Balance Fee</span>
                      <span className={darkMode ? "text-slate-200" : "text-gray-855"}>{formatCurrency(courseFee - regFee)}</span>
                    </div>
                  </div>

                  <div className={`p-4 rounded-2xl border flex gap-2.5 text-[10px] font-semibold leading-normal mt-4 ${darkMode ? "bg-slate-950/60 border-slate-900 text-slate-400" : "bg-gray-50 border-gray-150 text-gray-500"}`}>
                    <Lock size={16} className="text-indigo-500 flex-shrink-0 mt-0.5" />
                    <span>Noida TIMS enrollment coordinator security rules apply. Registration payments are processed over active SSL pipelines.</span>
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
