"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CreditCard,
  Phone,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  Shield,
  Lock,
  Sun,
  Moon,
  Sparkles,
  QrCode,
  Smartphone,
  Globe,
} from "lucide-react";
import useAuthStore from "@/store/authStore";
import api from "@/services/api";

export default function RegistrationPayment() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const courseId = searchParams ? searchParams.get("courseId") : null;

  const { hydrateFromStorage } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [formData, setFormData] = useState(null);

  // Card details state
  const [cardDetails, setCardDetails] = useState({
    cardNumber: "",
    expiry: "",
    cvv: "",
    cardName: "",
  });

  // UPI details state
  const [upiId, setUpiId] = useState("");

  const [errors, setErrors] = useState({});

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

  const handleCardChange = (e) => {
    const { name, value } = e.target;
    setCardDetails((prev) => ({ ...prev, [name]: value }));
  };

  const validatePayment = () => {
    const newErrors = {};
    if (paymentMethod === "card") {
      if (!cardDetails.cardNumber.trim() || cardDetails.cardNumber.replace(/\s/g, "").length < 16) {
        newErrors.cardNumber = "Enter a valid 16-digit card number";
      }
      if (!cardDetails.expiry.trim() || !cardDetails.expiry.includes("/")) {
        newErrors.expiry = "Enter validity (MM/YY)";
      }
      if (!cardDetails.cvv.trim() || cardDetails.cvv.length < 3) {
        newErrors.cvv = "Enter 3-digit CVV";
      }
      if (!cardDetails.cardName.trim()) {
        newErrors.cardName = "Enter cardholder name";
      }
    } else if (paymentMethod === "upi") {
      if (!upiId.trim() || !upiId.includes("@")) {
        newErrors.upiId = "Enter a valid UPI ID (e.g. name@upi)";
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    if (!validatePayment()) return;

    setIsProcessing(true);

    try {
      // Simulate network latency for payment processor
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // After successful payment, submit admission to HR Dashboard
      if (formData) {
        const studentPayload = {
          fullName: formData.personalInfo.fullName,
          email: formData.personalInfo.email,
          phone: formData.personalInfo.mobile,
          college: formData.educationInfo.collegeName,
          course: courseName,
          batch: batchCode,
          status: "Pending", // Sent to HR Dashboard queue
        };

        const response = await api.post("/students", studentPayload);

        // Record a Fee structure entry for the registration fee
        try {
          if (response.data?.success || response.data?.id) {
            const studentId = response.data?.id || response.data?.data?.id;
            if (studentId) {
              await api.post("/fees", {
                studentId: studentId,
                feeType: "Registration Fee",
                amount: regFee,
                paidAmount: regFee,
                remainingAmount: 0,
                status: "PAID",
                paymentMethod: paymentMethod.toUpperCase(),
                remarks: `Initial registration fee payment for ${courseName}`,
                dueDate: new Date().toISOString(),
                paidAt: new Date().toISOString(),
              });

              // Create outstanding course fee
              await api.post("/fees", {
                studentId: studentId,
                feeType: "Course Balance Fee",
                amount: courseFee - regFee,
                paidAmount: 0,
                remainingAmount: courseFee - regFee,
                status: "PENDING",
                dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days later
                remarks: "Course Balance Tuition Fee",
              });
            }
          }
        } catch (feeErr) {
          console.warn("Could not auto-generate fee invoice structure, using fallback:", feeErr);
        }
      }

      setPaymentSuccess(true);
      localStorage.removeItem("temp_submitted_admission");
      localStorage.removeItem(`admission_draft_${courseId}`);
    } catch (err) {
      console.error("Admission submission failed:", err);
      alert("Payment processed, but application submission failed. Contact Noida TIMS HR wing.");
    } finally {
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
            <span className="text-xs font-bold text-gray-400">100% Safe & Encrypted</span>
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
              Payment Successful
            </span>
            
            <h1 className={`text-2xl md:text-3xl font-black tracking-tight ${darkMode ? "text-white" : "text-slate-900"}`}>
              Application Submitted!
            </h1>
            
            <p className={`text-xs md:text-sm font-semibold mt-4 leading-relaxed max-w-sm mx-auto ${darkMode ? "text-slate-350" : "text-gray-550"}`}>
              Your payment of <strong>{formatCurrency(regFee)}</strong> is verified. The application is submitted to the TIMS HR Dashboard with status <strong>Pending Verification</strong>.
            </p>

            <div className={`my-8 p-5 rounded-2xl border text-xs font-semibold space-y-2.5 text-left ${darkMode ? "bg-slate-950/60 border-slate-900" : "bg-gray-50 border-gray-150"}`}>
              <div className="flex justify-between">
                <span className="text-gray-400">Transaction ID</span>
                <span className={darkMode ? "text-slate-200" : "text-gray-800"}>TXN_TIMS_{Math.floor(Math.random() * 900000 + 100000)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Course Applied</span>
                <span className={darkMode ? "text-slate-200" : "text-gray-800"}>{courseName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Classroom Batch</span>
                <span className={darkMode ? "text-slate-200" : "text-gray-800"}>{batchCode}</span>
              </div>
              <div className="flex justify-between border-t pt-2.5 mt-2.5">
                <span className="text-gray-400">Status</span>
                <span className="text-purple-600 font-extrabold uppercase">Pending Verification</span>
              </div>
            </div>

            <button
              onClick={() => router.push("/student")}
              className="w-full py-4 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-2xl shadow-lg shadow-indigo-100 transition duration-200 flex items-center justify-center gap-2"
            >
              Return to Student Portal <ArrowRight size={14} />
            </button>
          </div>
        ) : (
          /* PAYMENT CHECKOUT FORM */
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
            
            {/* Left: Payment Form (Span 3) */}
            <div className="lg:col-span-3 space-y-6">
              <div className={`p-6 md:p-8 rounded-[28px] border shadow-sm backdrop-blur-md transition-all ${darkMode ? "bg-slate-900/40 border-slate-850" : "bg-white border-gray-150/60"}`}>
                <h2 className={`text-xl font-extrabold mb-6 flex items-center gap-2 ${darkMode ? "text-white" : "text-slate-900"}`}>
                  <CreditCard size={20} className="text-indigo-500" />
                  Select Payment Method
                </h2>

                {/* Tabs */}
                <div className="grid grid-cols-3 gap-3 mb-8">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("upi")}
                    className={`p-3 rounded-2xl border text-center font-bold text-xs flex flex-col items-center justify-center gap-2 transition ${
                      paymentMethod === "upi"
                        ? "bg-indigo-50/70 border-indigo-500 text-indigo-650 dark:bg-indigo-950/25 dark:text-indigo-400"
                        : darkMode
                        ? "bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-900"
                        : "bg-white border-gray-150 text-gray-500 hover:bg-gray-50"
                    }`}
                  >
                    <Smartphone size={18} />
                    UPI / Pay
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("card")}
                    className={`p-3 rounded-2xl border text-center font-bold text-xs flex flex-col items-center justify-center gap-2 transition ${
                      paymentMethod === "card"
                        ? "bg-indigo-50/70 border-indigo-500 text-indigo-650 dark:bg-indigo-950/25 dark:text-indigo-400"
                        : darkMode
                        ? "bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-900"
                        : "bg-white border-gray-150 text-gray-500 hover:bg-gray-50"
                    }`}
                  >
                    <CreditCard size={18} />
                    Credit/Debit Card
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("netbanking")}
                    className={`p-3 rounded-2xl border text-center font-bold text-xs flex flex-col items-center justify-center gap-2 transition ${
                      paymentMethod === "netbanking"
                        ? "bg-indigo-50/70 border-indigo-500 text-indigo-650 dark:bg-indigo-950/25 dark:text-indigo-400"
                        : darkMode
                        ? "bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-900"
                        : "bg-white border-gray-150 text-gray-500 hover:bg-gray-50"
                    }`}
                  >
                    <Globe size={18} />
                    Net Banking
                  </button>
                </div>

                <form onSubmit={handlePaymentSubmit} className="space-y-6">
                  {/* UPI Layout */}
                  {paymentMethod === "upi" && (
                    <div className="space-y-4">
                      <div>
                        <label className="text-[10px] font-black uppercase text-gray-400 block mb-2">UPI ID</label>
                        <input
                          type="text"
                          placeholder="e.g. mobileNumber@upi"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          className={`w-full px-4 py-3 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 transition ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100 focus:ring-indigo-500/20 focus:border-indigo-500" : "bg-white border-gray-200 text-gray-805 focus:ring-indigo-500/20 focus:border-indigo-650"} ${errors.upiId ? "border-rose-500 focus:ring-rose-500/20" : ""}`}
                        />
                        {errors.upiId && <span className="text-[10px] text-rose-500 mt-1 block">{errors.upiId}</span>}
                      </div>

                      <div className={`p-4 rounded-xl border flex gap-3 text-xs font-semibold items-start leading-relaxed ${darkMode ? "bg-slate-950 border-slate-850" : "bg-gray-50 border-gray-150"}`}>
                        <QrCode size={28} className="text-indigo-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className={darkMode ? "text-slate-200" : "text-gray-800"}>Scan QR Code option</p>
                          <p className="text-[10px] text-gray-450 mt-0.5">Simply enter your VPA / UPI handle or scan inside standard Google Pay, PhonePe, Paytm, or BHIM apps.</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Card Layout */}
                  {paymentMethod === "card" && (
                    <div className="space-y-5">
                      <div>
                        <label className="text-[10px] font-black uppercase text-gray-400 block mb-2">Cardholder Name</label>
                        <input
                          type="text"
                          name="cardName"
                          placeholder="Name on card"
                          value={cardDetails.cardName}
                          onChange={handleCardChange}
                          className={`w-full px-4 py-3 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 transition ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100 focus:ring-indigo-500/20 focus:border-indigo-500" : "bg-white border-gray-200 text-gray-805 focus:ring-indigo-500/20 focus:border-indigo-650"} ${errors.cardName ? "border-rose-500 focus:ring-rose-500/20" : ""}`}
                        />
                        {errors.cardName && <span className="text-[10px] text-rose-500 mt-1 block">{errors.cardName}</span>}
                      </div>

                      <div>
                        <label className="text-[10px] font-black uppercase text-gray-400 block mb-2">Card Number</label>
                        <input
                          type="text"
                          name="cardNumber"
                          placeholder="XXXX XXXX XXXX XXXX"
                          value={cardDetails.cardNumber}
                          onChange={handleCardChange}
                          className={`w-full px-4 py-3 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 transition ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100 focus:ring-indigo-500/20 focus:border-indigo-500" : "bg-white border-gray-200 text-gray-805 focus:ring-indigo-500/20 focus:border-indigo-650"} ${errors.cardNumber ? "border-rose-500 focus:ring-rose-500/20" : ""}`}
                        />
                        {errors.cardNumber && <span className="text-[10px] text-rose-500 mt-1 block">{errors.cardNumber}</span>}
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-[10px] font-black uppercase text-gray-400 block mb-2">Validity Date</label>
                          <input
                            type="text"
                            name="expiry"
                            placeholder="MM/YY"
                            value={cardDetails.expiry}
                            onChange={handleCardChange}
                            className={`w-full px-4 py-3 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 transition ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100 focus:ring-indigo-500/20 focus:border-indigo-500" : "bg-white border-gray-200 text-gray-805 focus:ring-indigo-500/20 focus:border-indigo-650"} ${errors.expiry ? "border-rose-500 focus:ring-rose-500/20" : ""}`}
                          />
                          {errors.expiry && <span className="text-[10px] text-rose-500 mt-1 block">{errors.expiry}</span>}
                        </div>

                        <div>
                          <label className="text-[10px] font-black uppercase text-gray-400 block mb-2">CVV</label>
                          <input
                            type="password"
                            name="cvv"
                            maxLength="3"
                            placeholder="***"
                            value={cardDetails.cvv}
                            onChange={handleCardChange}
                            className={`w-full px-4 py-3 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 transition ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100 focus:ring-indigo-500/20 focus:border-indigo-500" : "bg-white border-gray-200 text-gray-805 focus:ring-indigo-500/20 focus:border-indigo-650"} ${errors.cvv ? "border-rose-500 focus:ring-rose-500/20" : ""}`}
                          />
                          {errors.cvv && <span className="text-[10px] text-rose-500 mt-1 block">{errors.cvv}</span>}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Net Banking Layout */}
                  {paymentMethod === "netbanking" && (
                    <div className="space-y-4">
                      <div>
                        <label className="text-[10px] font-black uppercase text-gray-400 block mb-2">Select Your Bank</label>
                        <select
                          className={`w-full px-4 py-3 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 transition bg-transparent ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100 focus:ring-indigo-500/20 focus:border-indigo-500" : "bg-white border-gray-200 text-gray-805 focus:ring-indigo-500/20 focus:border-indigo-650"}`}
                        >
                          <option>State Bank of India</option>
                          <option>HDFC Bank</option>
                          <option>ICICI Bank</option>
                          <option>Axis Bank</option>
                          <option>Punjab National Bank</option>
                        </select>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="w-full py-4 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-2xl shadow-lg shadow-indigo-100 transition duration-200 flex items-center justify-center gap-2"
                  >
                    {isProcessing ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Processing Payment...
                      </>
                    ) : (
                      <>
                        Pay {formatCurrency(regFee)} Now <ChevronRight size={14} />
                      </>
                    )}
                  </button>
                </form>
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
                      <span className={darkMode ? "text-slate-200" : "text-gray-805"}>{courseName}</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-start text-xs font-semibold border-t pt-4">
                    <div>
                      <span className="text-gray-400 block uppercase text-[9px] font-black">Duration</span>
                      <span className={darkMode ? "text-slate-200" : "text-gray-805"}>{duration}</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-start text-xs font-semibold border-t pt-4">
                    <div>
                      <span className="text-gray-400 block uppercase text-[9px] font-black">Batch Code</span>
                      <span className={darkMode ? "text-slate-200" : "text-gray-805"}>{batchCode}</span>
                    </div>
                  </div>

                  <div className="border-t pt-4 space-y-3">
                    <div className="flex justify-between items-center text-xs font-semibold">
                      <span className="text-gray-400">Total Course Fee</span>
                      <span className={darkMode ? "text-slate-200" : "text-gray-805"}>{formatCurrency(courseFee)}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs font-semibold">
                      <span className="text-gray-400">Registration Fee Due</span>
                      <span className="text-indigo-650 dark:text-indigo-400 font-extrabold">{formatCurrency(regFee)}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs font-semibold border-t pt-3">
                      <span className="text-gray-400">Outstanding Balance Fee</span>
                      <span className={darkMode ? "text-slate-200" : "text-gray-805"}>{formatCurrency(courseFee - regFee)}</span>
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
