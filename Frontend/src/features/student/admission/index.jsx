"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  User,
  Mail,
  Phone,
  Calendar,
  MapPin,
  GraduationCap,
  Upload,
  CheckSquare,
  Square,
  ShieldCheck,
  ChevronRight,
  ArrowLeft,
  FileText,
  Save,
  CreditCard,
  Sun,
  Moon,
  Sparkles,
} from "lucide-react";
import useAuthStore from "@/store/authStore";
import api from "@/services/api";

export default function AdmissionForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const courseId = searchParams ? searchParams.get("courseId") : null;

  const { user, hydrateFromStorage } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [course, setCourse] = useState(null);
  const [loadingCourse, setLoadingCourse] = useState(true);

  // Form states
  const [personalInfo, setPersonalInfo] = useState({
    fullName: "",
    email: "",
    mobile: "",
    dob: "",
    gender: "",
  });

  const [educationInfo, setEducationInfo] = useState({
    collegeName: "",
    collegeId: "",
    university: "",
    qualification: "",
    currentYearSemester: "",
    passingYear: "",
  });

  const [addressInfo, setAddressInfo] = useState({
    fullAddress: "",
    city: "",
    state: "",
    pinCode: "",
  });

  const [emergencyContact, setEmergencyContact] = useState({
    parentName: "",
    parentMobile: "",
    relationship: "",
  });

  const [documents, setDocuments] = useState({
    collegeIdCard: null,
    aadhaarCard: null,
    passportPhoto: null,
    latestMarksheet: null,
    resume: null,
  });

  const [documentPreviews, setDocumentPreviews] = useState({
    collegeIdCard: "",
    aadhaarCard: "",
    passportPhoto: "",
    latestMarksheet: "",
    resume: "",
  });

  const [declaration, setDeclaration] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  // Hydrate auth and check dark mode theme on mount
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
  }, []);

  // Autofill user information when user is loaded
  useEffect(() => {
    if (user) {
      setPersonalInfo((prev) => ({
        ...prev,
        fullName: user.fullName || user.name || "",
        email: user.email || "",
        mobile: user.phone || "",
      }));
    }
  }, [user]);

  // Load course details
  useEffect(() => {
    if (!courseId) {
      setLoadingCourse(false);
      return;
    }

    const fetchCourse = async () => {
      try {
        setLoadingCourse(true);
        const response = await api.get(`/courses/${courseId}`);
        if (response.data?.success && response.data.data) {
          setCourse(response.data.data);
        }
      } catch (err) {
        console.error("Failed to fetch course details for admission form:", err);
      } finally {
        setLoadingCourse(false);
      }
    };

    fetchCourse();
  }, [courseId]);

  // Load draft if saved previously
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedDraft = localStorage.getItem(`admission_draft_${courseId}`);
      if (savedDraft) {
        try {
          const parsed = JSON.parse(savedDraft);
          if (parsed.personalInfo) setPersonalInfo(parsed.personalInfo);
          if (parsed.educationInfo) setEducationInfo(parsed.educationInfo);
          if (parsed.addressInfo) setAddressInfo(parsed.addressInfo);
          if (parsed.emergencyContact) setEmergencyContact(parsed.emergencyContact);
          if (parsed.declaration) setDeclaration(parsed.declaration);
        } catch (e) {
          console.error("Failed to parse saved draft:", e);
        }
      }
    }
  }, [courseId]);

  if (!mounted) return null;

  const handlePersonalChange = (e) => {
    const { name, value } = e.target;
    setPersonalInfo((prev) => ({ ...prev, [name]: value }));
  };

  const handleEducationChange = (e) => {
    const { name, value } = e.target;
    setEducationInfo((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setAddressInfo((prev) => ({ ...prev, [name]: value }));
  };

  const handleEmergencyChange = (e) => {
    const { name, value } = e.target;
    setEmergencyContact((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e, docKey) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setDocuments((prev) => ({ ...prev, [docKey]: file }));

    // For images, generate simple visual preview
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => {
        setDocumentPreviews((prev) => ({ ...prev, [docKey]: reader.result }));
      };
      reader.readAsDataURL(file);
    } else {
      // PDF or general file preview
      setDocumentPreviews((prev) => ({ ...prev, [docKey]: file.name }));
    }
  };

  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined) return "₹0";
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const validateForm = () => {
    const newErrors = {};

    // Personal Info
    if (!personalInfo.fullName.trim()) newErrors.fullName = "Full Name is required";
    if (!personalInfo.email.trim()) newErrors.email = "Email Address is required";
    if (!personalInfo.mobile.trim()) newErrors.mobile = "Mobile Number is required";
    if (!personalInfo.dob) newErrors.dob = "Date of Birth is required";
    if (!personalInfo.gender) newErrors.gender = "Gender is required";

    // Education Info
    if (!educationInfo.collegeName.trim()) newErrors.collegeName = "College Name is required";
    if (!educationInfo.collegeId.trim()) newErrors.collegeId = "College ID is required";
    if (!educationInfo.university.trim()) newErrors.university = "University Name is required";
    if (!educationInfo.qualification.trim()) newErrors.qualification = "Qualification is required";
    if (!educationInfo.currentYearSemester.trim()) newErrors.currentYearSemester = "Current Year/Semester is required";
    if (!educationInfo.passingYear.trim()) newErrors.passingYear = "Passing Year is required";

    // Address
    if (!addressInfo.fullAddress.trim()) newErrors.fullAddress = "Full Address is required";
    if (!addressInfo.city.trim()) newErrors.city = "City is required";
    if (!addressInfo.state.trim()) newErrors.state = "State is required";
    if (!addressInfo.pinCode.trim()) newErrors.pinCode = "PIN Code is required";

    // Emergency Contact
    if (!emergencyContact.parentName.trim()) newErrors.parentName = "Parent/Guardian Name is required";
    if (!emergencyContact.parentMobile.trim()) newErrors.parentMobile = "Parent Mobile Number is required";
    if (!emergencyContact.relationship.trim()) newErrors.relationship = "Relationship is required";

    // Documents (Require College ID Card, Aadhaar Card, Passport Size Photo)
    if (!documents.collegeIdCard && !documentPreviews.collegeIdCard) {
      newErrors.collegeIdCard = "College ID Card document upload is required";
    }
    if (!documents.aadhaarCard && !documentPreviews.aadhaarCard) {
      newErrors.aadhaarCard = "Aadhaar Card document upload is required";
    }
    if (!documents.passportPhoto && !documentPreviews.passportPhoto) {
      newErrors.passportPhoto = "Passport Size Photo upload is required";
    }

    // Declaration
    if (!declaration) {
      newErrors.declaration = "You must confirm the declaration to proceed.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAutofill = () => {
    setPersonalInfo({
      fullName: user?.fullName || user?.name || "Nirmal Kumar",
      email: user?.email || "nirmal@example.com",
      mobile: user?.phone || "9876543210",
      dob: "2003-08-15",
      gender: "Male",
    });

    setEducationInfo({
      collegeName: "Amity University Noida",
      collegeId: "AMITY-2026-9817",
      university: "Amity University",
      qualification: "B.Tech CSE",
      currentYearSemester: "3rd Year / 6th Sem",
      passingYear: "2027",
    });

    setAddressInfo({
      fullAddress: "H-15, Sector 62, Near Fortis Hospital",
      city: "Noida",
      state: "Uttar Pradesh",
      pinCode: "201301",
    });

    setEmergencyContact({
      parentName: "Rajesh Kumar",
      parentMobile: "9988776655",
      relationship: "Father",
    });

    setDocumentPreviews({
      collegeIdCard: "mock_college_id.png",
      aadhaarCard: "mock_aadhaar.png",
      passportPhoto: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150",
      latestMarksheet: "mock_marksheet.pdf",
      resume: "mock_resume.pdf",
    });

    setDocuments({
      collegeIdCard: new File([""], "mock_college_id.png"),
      aadhaarCard: new File([""], "mock_aadhaar.png"),
      passportPhoto: new File([""], "mock_photo.png"),
      latestMarksheet: new File([""], "mock_marksheet.pdf"),
      resume: new File([""], "mock_resume.pdf"),
    });

    setDeclaration(true);
    setErrors({});
  };


  const handleSaveDraft = () => {
    setIsSaving(true);
    const draftData = {
      personalInfo,
      educationInfo,
      addressInfo,
      emergencyContact,
      declaration,
    };
    localStorage.setItem(`admission_draft_${courseId}`, JSON.stringify(draftData));
    setTimeout(() => {
      setIsSaving(false);
      alert("Draft application saved successfully! 💾");
    }, 600);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) {
      // Scroll to first error
      const errorKeys = Object.keys(errors);
      if (errorKeys.length > 0) {
        alert("Please fill all required fields and upload mandatory documents.");
      }
      return;
    }

    // Capture entire form state
    const applicationPayload = {
      personalInfo,
      educationInfo,
      addressInfo,
      emergencyContact,
      courseInfo: {
        id: course?.id || courseId,
        name: course?.name || "Offline Course",
        code: course?.code || "",
        fees: course?.fees || 0,
        registrationFee: course?.fees ? course.fees * 0.1 : 2500,
        trainer: course?.batches?.[0]?.trainer?.fullName || "TBD",
        batch: course?.batches?.[0]?.batchCode || "TBD",
        duration: course?.duration || "6 Months",
        startDate: course?.batches?.[0]?.startDate || "",
      },
    };

    // Save temporary state before redirection
    localStorage.setItem("temp_submitted_admission", JSON.stringify(applicationPayload));

    // Redirect to fee payment
    router.push(`/student/admission/payment?courseId=${courseId}`);
  };

  const activeBatch = course?.batches?.[0];
  const trainerName = activeBatch?.trainer?.fullName || "Assigned soon";
  const batchCode = activeBatch?.batchCode || "TIMS_CLASS_JULY";
  const duration = course?.duration || "6 Months";
  const courseFee = course?.fees || 25000;
  const regFee = course?.fees ? course.fees * 0.1 : 2500;
  const batchStart = activeBatch?.startDate
    ? new Date(activeBatch.startDate).toLocaleDateString("en-IN", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "Will be announced soon";

  return (
    <div className={`min-h-screen text-gray-800 antialiased transition-colors duration-300 ${darkMode ? "dark bg-slate-950 text-slate-100" : "bg-gradient-to-br from-slate-50 via-indigo-50/20 to-purple-50/20"}`}>
      
      {/* Header bar */}
      <header className={`sticky top-0 z-50 backdrop-blur-xl border-b shadow-sm flex items-center h-20 transition-all duration-300 ${darkMode ? "bg-slate-950/80 border-slate-900" : "bg-white/80 border-gray-100/40"}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className={`inline-flex items-center gap-2 text-xs font-bold transition ${darkMode ? "text-slate-400 hover:text-slate-200" : "text-gray-600 hover:text-gray-900"}`}
          >
            <ArrowLeft size={14} /> Back
          </button>
          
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
                <GraduationCap size={20} className="text-white" />
              </div>
              <div className="text-left">
                <span className={`text-lg font-black bg-gradient-to-r bg-clip-text text-transparent tracking-tight block ${darkMode ? "from-white to-gray-300" : "from-slate-900 via-indigo-950 to-purple-900"}`}>TIMS</span>
                <span className="text-[9px] font-black block text-indigo-500 tracking-wider uppercase -mt-1">Admission Portal</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16 text-left">
        
        {/* Intro */}
        <div className="mb-10">
          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black border shadow-sm uppercase tracking-wider ${darkMode ? "bg-slate-900 text-pink-400 border-pink-900/40" : "bg-white text-pink-650 border-pink-100"}`}>
            <Sparkles size={11} className="animate-spin" />
            Classroom Admission Form
          </span>
          <h1 className={`text-3xl md:text-4xl font-black tracking-tight mt-3 ${darkMode ? "text-white" : "text-slate-900"}`}>
            Apply for Offline Enrollment
          </h1>
          <p className={`text-xs md:text-sm font-semibold mt-2 leading-relaxed ${darkMode ? "text-slate-400" : "text-gray-500"}`}>
            Please complete the multi-section form with correct credentials. These files will be crosschecked by the Noida HR counselor team.
          </p>
        </div>

        {loadingCourse ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-650"></div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-10">
            
            {/* 1. PERSONAL INFORMATION */}
            <section className={`p-6 md:p-8 rounded-[28px] border shadow-sm backdrop-blur-md transition-all ${darkMode ? "bg-slate-900/40 border-slate-850" : "bg-white border-gray-150/60"}`}>
              <h3 className={`text-base font-extrabold flex items-center gap-2 mb-6 ${darkMode ? "text-white" : "text-slate-900"}`}>
                <User size={18} className="text-indigo-500" />
                1. Personal Information
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-[10px] font-black uppercase text-gray-400 block mb-2">Full Name</label>
                  <div className="relative">
                    <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      name="fullName"
                      disabled
                      value={personalInfo.fullName}
                      className={`w-full pl-10 pr-4 py-3 text-xs font-bold rounded-xl border focus:outline-none focus:ring-2 transition ${darkMode ? "bg-slate-950 border-slate-800 text-slate-400" : "bg-gray-50 border-gray-200 text-gray-500"}`}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase text-gray-400 block mb-2">Email Address</label>
                  <div className="relative">
                    <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="email"
                      name="email"
                      disabled
                      value={personalInfo.email}
                      className={`w-full pl-10 pr-4 py-3 text-xs font-bold rounded-xl border focus:outline-none focus:ring-2 transition ${darkMode ? "bg-slate-950 border-slate-800 text-slate-400" : "bg-gray-50 border-gray-200 text-gray-500"}`}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase text-gray-400 block mb-2">Mobile Number</label>
                  <div className="relative">
                    <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      name="mobile"
                      required
                      placeholder="e.g. +91 9876543210"
                      value={personalInfo.mobile}
                      onChange={handlePersonalChange}
                      className={`w-full pl-10 pr-4 py-3 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 transition ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100 focus:ring-indigo-500/20 focus:border-indigo-500" : "bg-white border-gray-200 text-gray-805 focus:ring-indigo-500/20 focus:border-indigo-650"} ${errors.mobile ? "border-rose-500 focus:ring-rose-500/20" : ""}`}
                    />
                  </div>
                  {errors.mobile && <span className="text-[10px] text-rose-500 mt-1 block">{errors.mobile}</span>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black uppercase text-gray-400 block mb-2">Date of Birth</label>
                    <div className="relative">
                      <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                      <input
                        type="date"
                        name="dob"
                        required
                        value={personalInfo.dob}
                        onChange={handlePersonalChange}
                        className={`w-full pl-10 pr-4 py-3 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 transition ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100 focus:ring-indigo-500/20 focus:border-indigo-500" : "bg-white border-gray-200 text-gray-805 focus:ring-indigo-500/20 focus:border-indigo-650"} ${errors.dob ? "border-rose-500 focus:ring-rose-500/20" : ""}`}
                      />
                    </div>
                    {errors.dob && <span className="text-[10px] text-rose-500 mt-1 block">{errors.dob}</span>}
                  </div>

                  <div>
                    <label className="text-[10px] font-black uppercase text-gray-400 block mb-2">Gender</label>
                    <select
                      name="gender"
                      required
                      value={personalInfo.gender}
                      onChange={handlePersonalChange}
                      className={`w-full px-4 py-3 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 transition bg-transparent ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100 focus:ring-indigo-500/20 focus:border-indigo-500" : "bg-white border-gray-200 text-gray-805 focus:ring-indigo-500/20 focus:border-indigo-650"} ${errors.gender ? "border-rose-500 focus:ring-rose-500/20" : ""}`}
                    >
                      <option value="">Select</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                    {errors.gender && <span className="text-[10px] text-rose-500 mt-1 block">{errors.gender}</span>}
                  </div>
                </div>
              </div>
            </section>

            {/* 2. EDUCATION INFORMATION */}
            <section className={`p-6 md:p-8 rounded-[28px] border shadow-sm backdrop-blur-md transition-all ${darkMode ? "bg-slate-900/40 border-slate-850" : "bg-white border-gray-150/60"}`}>
              <h3 className={`text-base font-extrabold flex items-center gap-2 mb-6 ${darkMode ? "text-white" : "text-slate-900"}`}>
                <GraduationCap size={18} className="text-indigo-500" />
                2. Education Information
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-[10px] font-black uppercase text-gray-400 block mb-2">College Name</label>
                  <input
                    type="text"
                    name="collegeName"
                    required
                    placeholder="e.g. Amity University"
                    value={educationInfo.collegeName}
                    onChange={handleEducationChange}
                    className={`w-full px-4 py-3 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 transition ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100 focus:ring-indigo-500/20 focus:border-indigo-500" : "bg-white border-gray-200 text-gray-805 focus:ring-indigo-500/20 focus:border-indigo-650"} ${errors.collegeName ? "border-rose-500 focus:ring-rose-500/20" : ""}`}
                  />
                  {errors.collegeName && <span className="text-[10px] text-rose-500 mt-1 block">{errors.collegeName}</span>}
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase text-gray-400 block mb-2">College ID / Enrollment Number</label>
                  <input
                    type="text"
                    name="collegeId"
                    required
                    placeholder="e.g. A2304120005"
                    value={educationInfo.collegeId}
                    onChange={handleEducationChange}
                    className={`w-full px-4 py-3 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 transition ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100 focus:ring-indigo-500/20 focus:border-indigo-500" : "bg-white border-gray-200 text-gray-805 focus:ring-indigo-500/20 focus:border-indigo-650"} ${errors.collegeId ? "border-rose-500 focus:ring-rose-500/20" : ""}`}
                  />
                  {errors.collegeId && <span className="text-[10px] text-rose-500 mt-1 block">{errors.collegeId}</span>}
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase text-gray-400 block mb-2">University</label>
                  <input
                    type="text"
                    name="university"
                    required
                    placeholder="e.g. AKTU University"
                    value={educationInfo.university}
                    onChange={handleEducationChange}
                    className={`w-full px-4 py-3 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 transition ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100 focus:ring-indigo-500/20 focus:border-indigo-500" : "bg-white border-gray-200 text-gray-805 focus:ring-indigo-500/20 focus:border-indigo-650"} ${errors.university ? "border-rose-500 focus:ring-rose-500/20" : ""}`}
                  />
                  {errors.university && <span className="text-[10px] text-rose-500 mt-1 block">{errors.university}</span>}
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase text-gray-400 block mb-2">Qualification</label>
                  <input
                    type="text"
                    name="qualification"
                    required
                    placeholder="e.g. B.Tech CSE, BCA, MCA"
                    value={educationInfo.qualification}
                    onChange={handleEducationChange}
                    className={`w-full px-4 py-3 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 transition ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100 focus:ring-indigo-500/20 focus:border-indigo-500" : "bg-white border-gray-200 text-gray-805 focus:ring-indigo-500/20 focus:border-indigo-650"} ${errors.qualification ? "border-rose-500 focus:ring-rose-500/20" : ""}`}
                  />
                  {errors.qualification && <span className="text-[10px] text-rose-500 mt-1 block">{errors.qualification}</span>}
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase text-gray-400 block mb-2">Current Year / Semester</label>
                  <input
                    type="text"
                    name="currentYearSemester"
                    required
                    placeholder="e.g. 3rd Year / 6th Semester"
                    value={educationInfo.currentYearSemester}
                    onChange={handleEducationChange}
                    className={`w-full px-4 py-3 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 transition ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100 focus:ring-indigo-500/20 focus:border-indigo-500" : "bg-white border-gray-200 text-gray-805 focus:ring-indigo-500/20 focus:border-indigo-650"} ${errors.currentYearSemester ? "border-rose-500 focus:ring-rose-500/20" : ""}`}
                  />
                  {errors.currentYearSemester && <span className="text-[10px] text-rose-500 mt-1 block">{errors.currentYearSemester}</span>}
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase text-gray-400 block mb-2">Passing Year</label>
                  <input
                    type="text"
                    name="passingYear"
                    required
                    placeholder="e.g. 2027"
                    value={educationInfo.passingYear}
                    onChange={handleEducationChange}
                    className={`w-full px-4 py-3 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 transition ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100 focus:ring-indigo-500/20 focus:border-indigo-500" : "bg-white border-gray-200 text-gray-805 focus:ring-indigo-500/20 focus:border-indigo-650"} ${errors.passingYear ? "border-rose-500 focus:ring-rose-500/20" : ""}`}
                  />
                  {errors.passingYear && <span className="text-[10px] text-rose-500 mt-1 block">{errors.passingYear}</span>}
                </div>
              </div>
            </section>

            {/* 3. ADDRESS INFORMATION */}
            <section className={`p-6 md:p-8 rounded-[28px] border shadow-sm backdrop-blur-md transition-all ${darkMode ? "bg-slate-900/40 border-slate-850" : "bg-white border-gray-150/60"}`}>
              <h3 className={`text-base font-extrabold flex items-center gap-2 mb-6 ${darkMode ? "text-white" : "text-slate-900"}`}>
                <MapPin size={18} className="text-indigo-500" />
                3. Address Information
              </h3>

              <div className="space-y-6">
                <div>
                  <label className="text-[10px] font-black uppercase text-gray-400 block mb-2">Full Address</label>
                  <textarea
                    name="fullAddress"
                    required
                    rows="3"
                    placeholder="e.g. Flat 302, Block B, Sector 62 Noida"
                    value={addressInfo.fullAddress}
                    onChange={handleAddressChange}
                    className={`w-full px-4 py-3 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 transition bg-transparent ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100 focus:ring-indigo-500/20 focus:border-indigo-500" : "bg-white border-gray-200 text-gray-805 focus:ring-indigo-500/20 focus:border-indigo-650"} ${errors.fullAddress ? "border-rose-500 focus:ring-rose-500/20" : ""}`}
                  />
                  {errors.fullAddress && <span className="text-[10px] text-rose-500 mt-1 block">{errors.fullAddress}</span>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="text-[10px] font-black uppercase text-gray-400 block mb-2">City</label>
                    <input
                      type="text"
                      name="city"
                      required
                      placeholder="e.g. Noida"
                      value={addressInfo.city}
                      onChange={handleAddressChange}
                      className={`w-full px-4 py-3 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 transition ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100 focus:ring-indigo-500/20 focus:border-indigo-500" : "bg-white border-gray-200 text-gray-805 focus:ring-indigo-500/20 focus:border-indigo-650"} ${errors.city ? "border-rose-500 focus:ring-rose-500/20" : ""}`}
                    />
                    {errors.city && <span className="text-[10px] text-rose-500 mt-1 block">{errors.city}</span>}
                  </div>

                  <div>
                    <label className="text-[10px] font-black uppercase text-gray-400 block mb-2">State</label>
                    <input
                      type="text"
                      name="state"
                      required
                      placeholder="e.g. Uttar Pradesh"
                      value={addressInfo.state}
                      onChange={handleAddressChange}
                      className={`w-full px-4 py-3 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 transition ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100 focus:ring-indigo-500/20 focus:border-indigo-500" : "bg-white border-gray-200 text-gray-805 focus:ring-indigo-500/20 focus:border-indigo-650"} ${errors.state ? "border-rose-500 focus:ring-rose-500/20" : ""}`}
                    />
                    {errors.state && <span className="text-[10px] text-rose-500 mt-1 block">{errors.state}</span>}
                  </div>

                  <div>
                    <label className="text-[10px] font-black uppercase text-gray-400 block mb-2">PIN Code</label>
                    <input
                      type="text"
                      name="pinCode"
                      required
                      placeholder="e.g. 201301"
                      value={addressInfo.pinCode}
                      onChange={handleAddressChange}
                      className={`w-full px-4 py-3 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 transition ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100 focus:ring-indigo-500/20 focus:border-indigo-500" : "bg-white border-gray-200 text-gray-805 focus:ring-indigo-500/20 focus:border-indigo-650"} ${errors.pinCode ? "border-rose-500 focus:ring-rose-500/20" : ""}`}
                    />
                    {errors.pinCode && <span className="text-[10px] text-rose-500 mt-1 block">{errors.pinCode}</span>}
                  </div>
                </div>
              </div>
            </section>

            {/* 4. EMERGENCY CONTACT */}
            <section className={`p-6 md:p-8 rounded-[28px] border shadow-sm backdrop-blur-md transition-all ${darkMode ? "bg-slate-900/40 border-slate-850" : "bg-white border-gray-150/60"}`}>
              <h3 className={`text-base font-extrabold flex items-center gap-2 mb-6 ${darkMode ? "text-white" : "text-slate-900"}`}>
                <Phone size={18} className="text-indigo-500" />
                4. Emergency Contact
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="text-[10px] font-black uppercase text-gray-400 block mb-2">Parent/Guardian Name</label>
                  <input
                    type="text"
                    name="parentName"
                    required
                    placeholder="e.g. Rajesh Kumar"
                    value={emergencyContact.parentName}
                    onChange={handleEmergencyChange}
                    className={`w-full px-4 py-3 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 transition ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100 focus:ring-indigo-500/20 focus:border-indigo-500" : "bg-white border-gray-200 text-gray-805 focus:ring-indigo-500/20 focus:border-indigo-650"} ${errors.parentName ? "border-rose-500 focus:ring-rose-500/20" : ""}`}
                  />
                  {errors.parentName && <span className="text-[10px] text-rose-500 mt-1 block">{errors.parentName}</span>}
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase text-gray-400 block mb-2">Mobile Number</label>
                  <input
                    type="text"
                    name="parentMobile"
                    required
                    placeholder="e.g. +91 9988776655"
                    value={emergencyContact.parentMobile}
                    onChange={handleEmergencyChange}
                    className={`w-full px-4 py-3 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 transition ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100 focus:ring-indigo-500/20 focus:border-indigo-500" : "bg-white border-gray-200 text-gray-805 focus:ring-indigo-500/20 focus:border-indigo-650"} ${errors.parentMobile ? "border-rose-500 focus:ring-rose-500/20" : ""}`}
                  />
                  {errors.parentMobile && <span className="text-[10px] text-rose-500 mt-1 block">{errors.parentMobile}</span>}
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase text-gray-400 block mb-2">Relationship</label>
                  <input
                    type="text"
                    name="relationship"
                    required
                    placeholder="e.g. Father, Mother, Guardian"
                    value={emergencyContact.relationship}
                    onChange={handleEmergencyChange}
                    className={`w-full px-4 py-3 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 transition ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100 focus:ring-indigo-500/20 focus:border-indigo-500" : "bg-white border-gray-200 text-gray-805 focus:ring-indigo-500/20 focus:border-indigo-650"} ${errors.relationship ? "border-rose-500 focus:ring-rose-500/20" : ""}`}
                  />
                  {errors.relationship && <span className="text-[10px] text-rose-500 mt-1 block">{errors.relationship}</span>}
                </div>
              </div>
            </section>

            {/* 5. DOCUMENT UPLOAD */}
            <section className={`p-6 md:p-8 rounded-[28px] border shadow-sm backdrop-blur-md transition-all ${darkMode ? "bg-slate-900/40 border-slate-850" : "bg-white border-gray-150/60"}`}>
              <h3 className={`text-base font-extrabold flex items-center gap-2 mb-6 ${darkMode ? "text-white" : "text-slate-900"}`}>
                <Upload size={18} className="text-indigo-500" />
                5. Document Upload
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                
                {/* College ID Card */}
                <div className={`p-4 border border-dashed rounded-2xl flex flex-col justify-between items-center text-center ${errors.collegeIdCard ? "border-rose-500 bg-rose-50/20" : darkMode ? "border-slate-800" : "border-gray-200"}`}>
                  <div>
                    <span className={`text-[10px] font-black uppercase ${darkMode ? "text-slate-350" : "text-gray-700"}`}>College ID Card*</span>
                    <p className="text-[9px] text-gray-400 mt-0.5">Scanned image or PDF</p>
                  </div>
                  {documentPreviews.collegeIdCard ? (
                    <div className="my-4 text-xs font-bold text-emerald-600 flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/25 px-2.5 py-1.5 rounded-lg border border-emerald-100 dark:border-emerald-900/40">
                      ✓ Selected
                    </div>
                  ) : (
                    <div className="my-4 p-2 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-650 dark:text-indigo-400 rounded-xl">
                      <Upload size={18} />
                    </div>
                  )}
                  <label className="w-full">
                    <span className="w-full text-center px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold text-[10px] rounded-lg transition duration-200 block cursor-pointer">
                      Choose File
                    </span>
                    <input type="file" required className="hidden" onChange={(e) => handleFileChange(e, "collegeIdCard")} />
                  </label>
                </div>

                {/* Aadhaar Card */}
                <div className={`p-4 border border-dashed rounded-2xl flex flex-col justify-between items-center text-center ${errors.aadhaarCard ? "border-rose-500 bg-rose-50/20" : darkMode ? "border-slate-800" : "border-gray-200"}`}>
                  <div>
                    <span className={`text-[10px] font-black uppercase ${darkMode ? "text-slate-350" : "text-gray-700"}`}>Aadhaar Card*</span>
                    <p className="text-[9px] text-gray-400 mt-0.5">Scanned Aadhaar copy</p>
                  </div>
                  {documentPreviews.aadhaarCard ? (
                    <div className="my-4 text-xs font-bold text-emerald-600 flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/25 px-2.5 py-1.5 rounded-lg border border-emerald-100 dark:border-emerald-900/40">
                      ✓ Selected
                    </div>
                  ) : (
                    <div className="my-4 p-2 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-650 dark:text-indigo-400 rounded-xl">
                      <Upload size={18} />
                    </div>
                  )}
                  <label className="w-full">
                    <span className="w-full text-center px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold text-[10px] rounded-lg transition duration-200 block cursor-pointer">
                      Choose File
                    </span>
                    <input type="file" required className="hidden" onChange={(e) => handleFileChange(e, "aadhaarCard")} />
                  </label>
                </div>

                {/* Passport Size Photo */}
                <div className={`p-4 border border-dashed rounded-2xl flex flex-col justify-between items-center text-center ${errors.passportPhoto ? "border-rose-500 bg-rose-50/20" : darkMode ? "border-slate-800" : "border-gray-200"}`}>
                  <div>
                    <span className={`text-[10px] font-black uppercase ${darkMode ? "text-slate-350" : "text-gray-700"}`}>Passport Size Photo*</span>
                    <p className="text-[9px] text-gray-400 mt-0.5">Frontal profile portrait</p>
                  </div>
                  {documentPreviews.passportPhoto ? (
                    <img src={documentPreviews.passportPhoto} className="w-12 h-12 rounded-full object-cover my-2 border shadow-sm" alt="Preview" />
                  ) : (
                    <div className="my-4 p-2 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-650 dark:text-indigo-400 rounded-xl">
                      <Upload size={18} />
                    </div>
                  )}
                  <label className="w-full">
                    <span className="w-full text-center px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold text-[10px] rounded-lg transition duration-200 block cursor-pointer">
                      Choose File
                    </span>
                    <input type="file" required className="hidden" accept="image/*" onChange={(e) => handleFileChange(e, "passportPhoto")} />
                  </label>
                </div>

                {/* Latest Marksheet (Optional) */}
                <div className={`p-4 border border-dashed rounded-2xl flex flex-col justify-between items-center text-center ${darkMode ? "border-slate-800" : "border-gray-200"}`}>
                  <div>
                    <span className={`text-[10px] font-black uppercase ${darkMode ? "text-slate-350" : "text-gray-700"}`}>Latest Marksheet</span>
                    <p className="text-[9px] text-gray-400 mt-0.5">Optional semester record</p>
                  </div>
                  {documentPreviews.latestMarksheet ? (
                    <div className="my-4 text-xs font-bold text-emerald-600 flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/25 px-2.5 py-1.5 rounded-lg border border-emerald-100 dark:border-emerald-900/40">
                      ✓ Selected
                    </div>
                  ) : (
                    <div className="my-4 p-2 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-650 dark:text-indigo-400 rounded-xl">
                      <Upload size={18} />
                    </div>
                  )}
                  <label className="w-full">
                    <span className="w-full text-center px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold text-[10px] rounded-lg transition duration-200 block cursor-pointer">
                      Choose File
                    </span>
                    <input type="file" className="hidden" onChange={(e) => handleFileChange(e, "latestMarksheet")} />
                  </label>
                </div>

                {/* Resume (Optional) */}
                <div className={`p-4 border border-dashed rounded-2xl flex flex-col justify-between items-center text-center ${darkMode ? "border-slate-800" : "border-gray-200"}`}>
                  <div>
                    <span className={`text-[10px] font-black uppercase ${darkMode ? "text-slate-350" : "text-gray-700"}`}>Latest Resume</span>
                    <p className="text-[9px] text-gray-400 mt-0.5">Optional developer CV</p>
                  </div>
                  {documentPreviews.resume ? (
                    <div className="my-4 text-xs font-bold text-emerald-600 flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/25 px-2.5 py-1.5 rounded-lg border border-emerald-100 dark:border-emerald-900/40">
                      ✓ Selected
                    </div>
                  ) : (
                    <div className="my-4 p-2 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-650 dark:text-indigo-400 rounded-xl">
                      <Upload size={18} />
                    </div>
                  )}
                  <label className="w-full">
                    <span className="w-full text-center px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold text-[10px] rounded-lg transition duration-200 block cursor-pointer">
                      Choose File
                    </span>
                    <input type="file" className="hidden" onChange={(e) => handleFileChange(e, "resume")} />
                  </label>
                </div>

              </div>
            </section>

            {/* 6. SELECTED COURSE (READ ONLY) */}
            <section className={`p-6 md:p-8 rounded-[28px] border shadow-sm backdrop-blur-md transition-all ${darkMode ? "bg-slate-900/40 border-slate-850" : "bg-white border-gray-150/60"}`}>
              <h3 className={`text-base font-extrabold flex items-center gap-2 mb-6 ${darkMode ? "text-white" : "text-slate-900"}`}>
                <GraduationCap size={18} className="text-indigo-500" />
                6. Selected Course Details (Read Only)
              </h3>

              {course ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-xs font-bold">
                  <div>
                    <span className="text-[9px] font-black uppercase text-gray-400 block mb-1">Course Name</span>
                    <span className={darkMode ? "text-white" : "text-slate-900"}>{course.name}</span>
                  </div>
                  <div>
                    <span className="text-[9px] font-black uppercase text-gray-400 block mb-1">Trainer</span>
                    <span className={darkMode ? "text-white" : "text-slate-900"}>{trainerName}</span>
                  </div>
                  <div>
                    <span className="text-[9px] font-black uppercase text-gray-400 block mb-1">Batch Code</span>
                    <span className={darkMode ? "text-white" : "text-slate-900"}>{batchCode}</span>
                  </div>
                  <div>
                    <span className="text-[9px] font-black uppercase text-gray-400 block mb-1">Batch Start Date</span>
                    <span className={darkMode ? "text-white" : "text-slate-900"}>{batchStart}</span>
                  </div>
                  <div>
                    <span className="text-[9px] font-black uppercase text-gray-400 block mb-1">Duration</span>
                    <span className={darkMode ? "text-white" : "text-slate-900"}>{duration}</span>
                  </div>
                  <div>
                    <span className="text-[9px] font-black uppercase text-gray-400 block mb-1">Course Fee</span>
                    <span className={`text-indigo-650 dark:text-indigo-400 font-extrabold`}>{formatCurrency(courseFee)}</span>
                  </div>
                  <div>
                    <span className="text-[9px] font-black uppercase text-gray-400 block mb-1">Registration Fee</span>
                    <span className={`text-indigo-650 dark:text-indigo-400 font-black`}>{formatCurrency(regFee)}</span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-gray-400 font-semibold">No course selected. Please return and pick a course.</p>
              )}
            </section>

            {/* 7. DECLARATION */}
            <section className={`p-6 md:p-8 rounded-[28px] border shadow-sm backdrop-blur-md transition-all ${darkMode ? "bg-slate-900/40 border-slate-850" : "bg-white border-gray-150/60"}`}>
              <h3 className={`text-base font-extrabold flex items-center gap-2 mb-6 ${darkMode ? "text-white" : "text-slate-900"}`}>
                <ShieldCheck size={18} className="text-indigo-500" />
                7. Declaration
              </h3>

              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => setDeclaration(!declaration)}
                  className={`p-1 rounded-md transition border flex-shrink-0 mt-0.5 ${declaration ? "bg-indigo-650 border-indigo-650 text-white" : darkMode ? "bg-slate-950 border-slate-800 text-transparent" : "bg-white border-gray-200 text-transparent"}`}
                >
                  {declaration ? <CheckSquare size={16} /> : <Square size={16} />}
                </button>
                <div className="space-y-1">
                  <p className={`text-xs font-semibold leading-relaxed ${darkMode ? "text-slate-300" : "text-gray-655"}`}>
                    I confirm that all the information provided is correct. I understand that submitting fake details may lead to cancelation of active slots by the admissions HR team.
                  </p>
                  {errors.declaration && <span className="text-[10px] text-rose-500 block mt-1">{errors.declaration}</span>}
                </div>
              </div>
            </section>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row justify-end gap-4 pt-4 border-t border-gray-200 dark:border-slate-900">
              <button
                type="button"
                onClick={handleAutofill}
                className="px-6 py-4 bg-indigo-50 hover:bg-indigo-100 text-indigo-650 font-extrabold text-xs rounded-2xl transition duration-200"
              >
                Autofill Test Data
              </button>
              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={isSaving}
                className={`px-8 py-4 font-extrabold text-xs rounded-2xl shadow-sm transition duration-200 flex items-center justify-center gap-2 border ${darkMode ? "bg-slate-950 hover:bg-slate-900 text-slate-350 border-slate-800" : "bg-white hover:bg-gray-50 text-gray-700 border-gray-200"}`}
              >
                <Save size={14} />
                {isSaving ? "Saving..." : "Save Draft"}
              </button>
              <button
                type="submit"
                className="px-8 py-4 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-2xl shadow-lg shadow-indigo-100 transition duration-200 flex items-center justify-center gap-2"
              >
                Submit Application <ChevronRight size={14} />
              </button>
            </div>

          </form>
        )}

      </main>

    </div>
  );
}
