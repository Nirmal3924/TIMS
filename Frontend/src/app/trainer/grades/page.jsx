"use client";

import { useState, useEffect } from "react";
import { 
  Award, Search, Plus, Trash2, Edit2, RefreshCw, X, AlertCircle, 
  Check, Play, ShieldAlert, BarChart2, FileSpreadsheet, Eye, UserPlus
} from "lucide-react";
import marksService from "@/services/marks.service";
import batchService from "@/services/batch.service";
import courseService from "@/services/course.service";
import studentService from "@/services/student.service";

export default function TrainerGradesPage() {
  const [assessments, setAssessments] = useState([]);
  const [batches, setBatches] = useState([]);
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [search, setSearch] = useState("");
  const [selectedBatch, setSelectedBatch] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("");

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isMarksModalOpen, setIsMarksModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [isAnalyticsModalOpen, setIsAnalyticsModalOpen] = useState(false);

  // Form states
  const [formAssessmentId, setFormAssessmentId] = useState(null);
  const [formTitle, setFormTitle] = useState("");
  const [formType, setFormType] = useState("Mid Exam");
  const [formBatchId, setFormBatchId] = useState("");
  const [formTotalMarks, setFormTotalMarks] = useState("100");
  const [formExamDate, setFormExamDate] = useState("");

  // Marks sheets
  const [activeAssessment, setActiveAssessment] = useState(null);
  const [marksList, setMarksList] = useState([]);
  const [sheetLoading, setSheetLoading] = useState(false);
  
  // Marks Entry Forms
  const [selectedStudent, setSelectedStudent] = useState("");
  const [obtainedMarks, setObtainedMarks] = useState("");
  const [remarks, setRemarks] = useState("");
  const [gradeEditMarkId, setGradeEditMarkId] = useState(null);
  const [gradeEditReason, setGradeEditReason] = useState("");

  // Bulk Upload Form
  const [bulkText, setBulkText] = useState("");

  // Analytics
  const [analyticsData, setAnalyticsData] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);

  const fetchAssessments = async () => {
    setLoading(true);
    try {
      const params = {
        search,
        batchId: selectedBatch || undefined,
        courseId: selectedCourse || undefined
      };
      const res = await marksService.getAssessments(params);
      if (res?.success) {
        setAssessments(res.assessments || []);
      }
    } catch (err) {
      setError("Failed to load assessments: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchFilters = async () => {
    try {
      const batchRes = await batchService.getAllBatches(1, 100);
      if (batchRes?.success) {
        setBatches(Array.isArray(batchRes.data) ? batchRes.data : batchRes.data?.batches || []);
      }
      const courseRes = await courseService.getAllCourses();
      if (courseRes?.success) {
        setCourses(courseRes.data || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAssessments();
  }, [search, selectedBatch, selectedCourse]);

  useEffect(() => {
    fetchFilters();
  }, []);

  const handleSaveAssessment = async (e) => {
    e.preventDefault();
    if (!formTitle || !formBatchId) {
      alert("Title and Batch selection are required.");
      return;
    }

    const payload = {
      title: formTitle,
      type: formType,
      batchId: formBatchId,
      totalMarks: Number(formTotalMarks),
      examDate: formExamDate ? new Date(formExamDate).toISOString() : new Date().toISOString()
    };

    try {
      let res;
      if (formAssessmentId) {
        res = await marksService.updateAssessment(formAssessmentId, payload);
      } else {
        res = await marksService.createAssessment(payload);
      }

      if (res?.success) {
        alert(formAssessmentId ? "Assessment updated" : "Assessment created");
        setIsCreateModalOpen(false);
        resetForm();
        fetchAssessments();
      } else {
        alert(res?.message || "Failed to save assessment");
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const resetForm = () => {
    setFormAssessmentId(null);
    setFormTitle("");
    setFormType("Mid Exam");
    setFormBatchId("");
    setFormTotalMarks("100");
    setFormExamDate("");
  };

  const openEditModal = (asg) => {
    setFormAssessmentId(asg.id);
    setFormTitle(asg.title);
    setFormType(asg.type);
    setFormBatchId(asg.batchId);
    setFormTotalMarks(String(asg.totalMarks));
    const d = new Date(asg.examDate);
    setFormExamDate(d.toISOString().slice(0, 16));
    setIsCreateModalOpen(true);
  };

  const handleDeleteAssessment = async (id) => {
    if (!confirm("Are you sure you want to delete this exam assessment?")) return;
    try {
      const res = await marksService.deleteAssessment(id);
      if (res?.success) {
        alert("Assessment deleted successfully");
        fetchAssessments();
      } else {
        alert(res?.message || "Failed to delete");
      }
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  const handlePublishToggle = async (asg) => {
    try {
      let res;
      if (asg.status === "Published") {
        res = await marksService.unpublishResult(asg.id);
      } else {
        res = await marksService.publishResult(asg.id);
      }
      if (res?.success) {
        fetchAssessments();
      } else {
        alert(res?.message || "Publish action failed");
      }
    } catch (err) {
      alert(err.message);
    }
  };

  // Open Marks Sheet
  const openMarksModal = async (asg) => {
    setActiveAssessment(asg);
    setIsMarksModalOpen(true);
    setSheetLoading(true);
    setSelectedStudent("");
    setObtainedMarks("");
    setRemarks("");
    setGradeEditMarkId(null);
    setGradeEditReason("");

    try {
      // Fetch students enrolled in this batch
      const stdRes = await studentService.getAllStudents(1, 100);
      if (stdRes?.success) {
        // filter students belonging to this batch
        const list = Array.isArray(stdRes.data) ? stdRes.data : stdRes.data?.students || [];
        // Match string-based batchId from batch relationship
        const matchedStudents = list.filter(s => s.batch === asg.batch?.batchCode || s.studentId === asg.batchId);
        setStudents(matchedStudents.length > 0 ? matchedStudents : list);
      }

      const list = await marksService.getMarksList(asg.id);
      setMarksList(list);
    } catch (err) {
      alert(err.message);
    } finally {
      setSheetLoading(false);
    }
  };

  // Add Student Grade Mark
  const handleAddMark = async (e) => {
    e.preventDefault();
    if (!selectedStudent || !obtainedMarks) {
      alert("Student and Marks are required.");
      return;
    }

    try {
      let res;
      if (gradeEditMarkId) {
        // Edit flow
        res = await marksService.updateMark(gradeEditMarkId, {
          obtainedMarks: Number(obtainedMarks),
          remarks,
          reason: gradeEditReason || "Correction"
        });
      } else {
        // Create flow
        res = await marksService.createMark({
          assessmentId: activeAssessment.id,
          studentId: selectedStudent,
          obtainedMarks: Number(obtainedMarks),
          remarks
        });
      }

      if (res?.success) {
        alert("Student marks recorded successfully");
        setObtainedMarks("");
        setRemarks("");
        setSelectedStudent("");
        setGradeEditMarkId(null);
        setGradeEditReason("");
        // Reload list
        const list = await marksService.getMarksList(activeAssessment.id);
        setMarksList(list);
      } else {
        alert(res?.message || "Failed to record mark");
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const startEditMark = (mark) => {
    setGradeEditMarkId(mark.id);
    setSelectedStudent(mark.studentId);
    setObtainedMarks(String(mark.obtainedMarks));
    setRemarks(mark.remarks || "");
    setGradeEditReason("");
  };

  const handleDeleteMark = async (markId) => {
    if (!confirm("Are you sure you want to delete this student's grade record?")) return;
    try {
      const res = await marksService.deleteMark(markId);
      if (res?.success) {
        const list = await marksService.getMarksList(activeAssessment.id);
        setMarksList(list);
      }
    } catch (err) {
      alert(err.message);
    }
  };

  // Bulk Upload Preview/Save
  const handleBulkUpload = async (e) => {
    e.preventDefault();
    if (!bulkText) return;

    try {
      // Expect CSV format: studentId,obtainedMarks,remarks
      const lines = bulkText.split("\n").map(l => l.trim()).filter(Boolean);
      const parsedMarks = lines.map(line => {
        const parts = line.split(",");
        return {
          studentId: parts[0]?.trim(),
          obtainedMarks: Number(parts[1]?.trim()) || 0,
          remarks: parts[2]?.trim() || ""
        };
      });

      const res = await marksService.bulkUpload({
        assessmentId: activeAssessment.id,
        marks: parsedMarks
      });

      if (res?.success) {
        alert(res.message);
        setIsBulkModalOpen(false);
        setBulkText("");
        // Reload list
        const list = await marksService.getMarksList(activeAssessment.id);
        setMarksList(list);
      } else {
        alert(res?.message || "Bulk upload failed");
      }
    } catch (err) {
      alert("Parsing or upload error: " + err.message);
    }
  };

  const openAnalyticsModal = async (asg) => {
    setActiveAssessment(asg);
    setIsAnalyticsModalOpen(true);
    setAnalyticsLoading(true);
    try {
      const data = await marksService.getAnalytics(asg.id);
      setAnalyticsData(data);
    } catch (err) {
      alert("Failed to load analytics details: " + err.message);
    } finally {
      setAnalyticsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 flex items-center gap-3">
            <Award className="text-pink-500" size={28} /> Marks & Grades Control Panel
          </h1>
          <p className="text-xs text-gray-500 font-bold uppercase tracking-tight mt-1">
            Conduct exams, log grade marks, and publish batch result sheets
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => { resetForm(); setIsCreateModalOpen(true); }}
            className="flex items-center gap-2 px-5 py-3 bg-pink-500 hover:bg-pink-600 text-white text-xs font-bold rounded-2xl shadow-lg shadow-pink-100 transition duration-200"
          >
            <Plus size={16} /> New Assessment
          </button>
        </div>
      </div>

      {/* Filter Options */}
      <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        {/* Search */}
        <div className="relative">
          <input
            type="text"
            placeholder="Search exam name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 hover:bg-gray-100/70 focus:bg-white border border-gray-200 focus:border-pink-300 focus:ring-2 focus:ring-pink-100 rounded-2xl transition duration-200 text-sm"
          />
          <Search className="absolute left-3.5 top-3.5 text-gray-400" size={16} />
        </div>

        {/* Batch */}
        <select
          value={selectedBatch}
          onChange={(e) => setSelectedBatch(e.target.value)}
          className="w-full bg-gray-50 px-4 py-2.5 border border-gray-200 focus:border-pink-300 rounded-2xl text-sm"
        >
          <option value="">Filter by Batch</option>
          {batches.map(b => (
            <option key={b.id} value={b.id}>{b.batchCode || b.name}</option>
          ))}
        </select>

        {/* Course */}
        <select
          value={selectedCourse}
          onChange={(e) => setSelectedCourse(e.target.value)}
          className="w-full bg-gray-50 px-4 py-2.5 border border-gray-200 focus:border-pink-300 rounded-2xl text-sm"
        >
          <option value="">Filter by Course</option>
          {courses.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* Listing Assessments */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-gray-100">
          <RefreshCw className="animate-spin text-pink-500 mb-4" size={32} />
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Loading Exam Assessments...</p>
        </div>
      ) : error ? (
        <div className="p-8 text-center bg-white rounded-3xl border border-gray-100">
          <AlertCircle className="text-rose-500 mx-auto mb-3" size={36} />
          <h3 className="text-sm font-bold text-gray-800">Something went wrong</h3>
          <p className="text-xs text-gray-500 mt-1">{error}</p>
        </div>
      ) : assessments.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-gray-100">
          <Award className="text-gray-300 mx-auto mb-3" size={40} />
          <h3 className="text-sm font-bold text-gray-800">No Assessments Listed</h3>
          <p className="text-xs text-gray-500 mt-1">Start by adding your first exam session.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {assessments.map((asg) => (
            <div 
              key={asg.id}
              className="bg-white rounded-3xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition duration-200 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase text-pink-600 bg-pink-50 px-2 py-0.5 rounded-md">
                    {asg.type}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    asg.status === "Published" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-gray-50 text-gray-600 border border-gray-200"
                  }`}>
                    {asg.status}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-black text-gray-900 line-clamp-1">{asg.title}</h3>
                  <p className="text-xs text-gray-500 mt-1">Batch: {asg.batch?.batchCode || "General"}</p>
                </div>

                <div className="pt-2 border-t border-gray-50 space-y-1 text-xs text-gray-600">
                  <div className="flex justify-between">
                    <span>Total marks limit:</span>
                    <span className="font-semibold text-gray-850">{asg.totalMarks}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Exam Date:</span>
                    <span className="font-semibold text-gray-850">
                      {asg.examDate ? new Date(asg.examDate).toLocaleDateString() : "N/A"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Toolbar */}
              <div className="mt-5 pt-3 border-t border-gray-50 flex items-center justify-between gap-1">
                <button
                  onClick={() => openMarksModal(asg)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 hover:bg-pink-50 hover:text-pink-600 text-gray-600 text-[11px] font-bold rounded-xl border border-gray-100 transition"
                >
                  <Eye size={13} /> Enter Marks
                </button>

                <div className="flex items-center gap-1">
                  <button 
                    onClick={() => openAnalyticsModal(asg)}
                    className="p-2 hover:bg-gray-50 text-gray-500 rounded-xl"
                    title="View Statistics"
                  >
                    <BarChart2 size={15} />
                  </button>
                  <button 
                    onClick={() => handlePublishToggle(asg)}
                    className={`p-2 rounded-xl ${asg.status === 'Published' ? 'text-emerald-600 hover:bg-emerald-50' : 'text-gray-400 hover:bg-gray-50'}`}
                    title={asg.status === 'Published' ? "Unpublish Result" : "Publish Result"}
                  >
                    <Check size={15} />
                  </button>
                  <button 
                    onClick={() => openEditModal(asg)}
                    className="p-2 hover:bg-gray-50 text-blue-500 rounded-xl"
                    title="Edit"
                  >
                    <Edit2 size={15} />
                  </button>
                  <button 
                    onClick={() => handleDeleteAssessment(asg.id)}
                    className="p-2 hover:bg-rose-50 text-rose-500 rounded-xl"
                    title="Delete"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 1. CREATE / EDIT ASSESSMENT DIALOG */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveAssessment} className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl border border-gray-100">
            <div className="p-5 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
              <h3 className="text-sm font-black text-gray-900">
                {formAssessmentId ? "Edit Exam Session" : "Create Exam Session"}
              </h3>
              <button type="button" onClick={() => setIsCreateModalOpen(false)} className="p-1.5 hover:bg-gray-100 rounded-xl text-gray-400"><X size={18} /></button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-gray-500 uppercase">Assessment Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mid-term Quiz 1"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full bg-gray-50 px-4 py-2.5 border border-gray-200 rounded-2xl focus:bg-white text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-500 uppercase">Assessment Type</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value)}
                    className="w-full bg-gray-50 px-3 py-2.5 border border-gray-200 rounded-2xl"
                  >
                    <option value="Mid Exam">Mid Exam</option>
                    <option value="Final Exam">Final Exam</option>
                    <option value="Quiz">Quiz</option>
                    <option value="Project">Project</option>
                    <option value="Practical">Practical</option>
                    <option value="Viva">Viva</option>
                    <option value="Assignment">Assignment</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-500 uppercase">Assign to Batch</label>
                  <select
                    required
                    value={formBatchId}
                    onChange={(e) => setFormBatchId(e.target.value)}
                    className="w-full bg-gray-50 px-3 py-2.5 border border-gray-200 rounded-2xl"
                  >
                    <option value="">Select Batch</option>
                    {batches.map(b => (
                      <option key={b.id} value={b.id}>{b.batchCode || b.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-500 uppercase">Total Marks</label>
                  <input
                    type="number"
                    required
                    value={formTotalMarks}
                    onChange={(e) => setFormTotalMarks(e.target.value)}
                    className="w-full bg-gray-50 px-3 py-2.5 border border-gray-200 rounded-2xl focus:bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-500 uppercase">Exam Date</label>
                  <input
                    type="datetime-local"
                    required
                    value={formExamDate}
                    onChange={(e) => setFormExamDate(e.target.value)}
                    className="w-full bg-gray-50 px-3 py-2.5 border border-gray-200 rounded-2xl focus:bg-white"
                  />
                </div>
              </div>
            </div>

            <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
              <button type="button" onClick={() => setIsCreateModalOpen(false)} className="px-4 py-2 border border-gray-200 rounded-xl font-bold text-gray-600">Cancel</button>
              <button type="submit" className="px-5 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-xl font-bold shadow-md shadow-pink-100">Save Assessment</button>
            </div>
          </form>
        </div>
      )}

      {/* 2. ENTER MARKS & EDIT SHEET MODAL */}
      {isMarksModalOpen && activeAssessment && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-5xl rounded-3xl overflow-hidden shadow-2xl border border-gray-100 max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
              <div>
                <h3 className="text-base font-black text-gray-900">Marks Entry & Evaluation Sheet</h3>
                <p className="text-[10px] text-gray-500 font-bold uppercase mt-0.5">{activeAssessment.title} (Max {activeAssessment.totalMarks} Marks)</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsBulkModalOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl transition"
                >
                  <FileSpreadsheet size={13} /> Bulk Upload
                </button>
                <button onClick={() => setIsMarksModalOpen(false)} className="p-1.5 hover:bg-gray-100 rounded-xl text-gray-400"><X size={18} /></button>
              </div>
            </div>

            {/* Split layout: Form on Left, Table on Right */}
            <div className="flex-1 overflow-y-auto p-6 flex flex-col lg:flex-row gap-6">
              
              {/* Form Entry */}
              <form onSubmit={handleAddMark} className="w-full lg:w-1/3 bg-gray-50/50 p-5 rounded-2xl border border-gray-100 space-y-4 text-xs self-start">
                <h4 className="font-black text-gray-900 border-b border-gray-100 pb-2">
                  {gradeEditMarkId ? "Modify Grade Details" : "Add Student Grade"}
                </h4>

                <div className="space-y-1">
                  <label className="font-bold text-gray-500 uppercase">Select Student</label>
                  <select
                    required
                    value={selectedStudent}
                    onChange={(e) => setSelectedStudent(e.target.value)}
                    className="w-full bg-white px-3 py-2.5 border border-gray-200 rounded-2xl"
                    disabled={!!gradeEditMarkId}
                  >
                    <option value="">Choose Student</option>
                    {students.map(s => (
                      <option key={s.id} value={s.id}>{s.fullName} ({s.studentId})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-500 uppercase">Obtained Marks</label>
                  <input
                    type="number"
                    step="any"
                    required
                    placeholder="e.g. 78"
                    value={obtainedMarks}
                    onChange={(e) => setObtainedMarks(e.target.value)}
                    className="w-full bg-white px-4 py-2.5 border border-gray-200 rounded-2xl focus:bg-white text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-500 uppercase">Remarks (Optional)</label>
                  <textarea
                    placeholder="Notes e.g. Excellent work..."
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    className="w-full bg-white p-3 border border-gray-200 rounded-2xl focus:bg-white text-xs min-h-[70px]"
                  />
                </div>

                {gradeEditMarkId && (
                  <div className="space-y-1 bg-amber-55/10 p-3.5 border border-amber-100 rounded-2xl">
                    <label className="font-bold text-amber-800 uppercase flex items-center gap-1">
                      <ShieldAlert size={13} /> Update Reason
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Total marks correction"
                      value={gradeEditReason}
                      onChange={(e) => setGradeEditReason(e.target.value)}
                      className="w-full bg-white px-3 py-2 border border-gray-200 rounded-xl mt-1 text-xs"
                    />
                  </div>
                )}

                <div className="pt-2 flex gap-2">
                  {gradeEditMarkId && (
                    <button
                      type="button"
                      onClick={() => {
                        setGradeEditMarkId(null);
                        setSelectedStudent("");
                        setObtainedMarks("");
                        setRemarks("");
                        setGradeEditReason("");
                      }}
                      className="flex-1 py-2.5 border border-gray-200 rounded-xl font-bold text-gray-600 bg-white"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-pink-500 hover:bg-pink-600 text-white font-bold rounded-2xl shadow-md shadow-pink-100 transition"
                  >
                    {gradeEditMarkId ? "Update Grade" : "Add Grade"}
                  </button>
                </div>
              </form>

              {/* Data Table */}
              <div className="flex-1 overflow-x-auto">
                {sheetLoading ? (
                  <div className="flex justify-center py-12"><RefreshCw className="animate-spin text-pink-500" size={24} /></div>
                ) : marksList.length === 0 ? (
                  <p className="text-center text-xs text-gray-400 py-12">No student marks registered yet.</p>
                ) : (
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-gray-100 text-gray-400 font-bold uppercase tracking-wider">
                        <th className="pb-3">Student</th>
                        <th className="pb-3">Roll ID</th>
                        <th className="pb-3">Obtained Marks</th>
                        <th className="pb-3">Percentage</th>
                        <th className="pb-3">Grade</th>
                        <th className="pb-3">Result</th>
                        <th className="pb-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {marksList.map((m) => (
                        <tr key={m.id} className="hover:bg-gray-50/30">
                          <td className="py-3 font-bold text-gray-800">{m.student?.fullName}</td>
                          <td className="py-3 text-gray-450">{m.student?.studentId}</td>
                          <td className="py-3 font-bold">{m.obtainedMarks}</td>
                          <td className="py-3">{m.percentage}%</td>
                          <td className="py-3 font-bold text-pink-600">{m.grade}</td>
                          <td className={`py-3 font-black ${m.result === 'Pass' ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {m.result}
                          </td>
                          <td className="py-3 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button 
                                onClick={() => startEditMark(m)}
                                className="p-1.5 hover:bg-gray-50 text-blue-500 rounded-lg"
                                title="Edit mark"
                              >
                                <Edit2 size={13} />
                              </button>
                              <button 
                                onClick={() => handleDeleteMark(m.id)}
                                className="p-1.5 hover:bg-rose-50 text-rose-500 rounded-lg"
                                title="Delete mark"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. BULK UPLOAD MODAL */}
      {isBulkModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleBulkUpload} className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border border-gray-100">
            <div className="p-5 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
              <h3 className="text-sm font-black text-gray-900">Bulk Upload Student Marks</h3>
              <button type="button" onClick={() => setIsBulkModalOpen(false)} className="p-1.5 hover:bg-gray-100 rounded-xl text-gray-400"><X size={18} /></button>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <div className="bg-pink-50 p-4 rounded-2xl text-[11px] text-pink-800 leading-relaxed border border-pink-100/50">
                <p className="font-bold">Instructions:</p>
                <p className="mt-1">Enter marks in comma-separated values (CSV) format. One student per line:</p>
                <code className="block mt-2 bg-white/70 p-2 rounded border border-pink-200/50 text-gray-800">
                  student_id_uuid, obtained_marks, remarks<br />
                  e.g.<br />
                  81e6805c-a0c8-4a10-ab26-b6a88d148ecb, 85, Excellent work<br />
                  a5c8-1031-412f-91df-31e6805cba2b, 42, Needs improvements
                </code>
              </div>

              <textarea
                placeholder="student_id, marks, remarks..."
                required
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl focus:bg-white text-xs outline-none focus:border-pink-300 min-h-[160px]"
              />
            </div>

            <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
              <button type="button" onClick={() => setIsBulkModalOpen(false)} className="px-4 py-2 border border-gray-200 rounded-xl font-bold text-gray-600">Cancel</button>
              <button type="submit" className="px-5 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-xl font-bold shadow-md shadow-pink-100">Upload & Save</button>
            </div>
          </form>
        </div>
      )}

      {/* 4. ANALYTICS DIALOG */}
      {isAnalyticsModalOpen && activeAssessment && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border border-gray-100">
            <div className="p-5 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
              <h3 className="text-base font-black text-gray-900">Exam Results Analytics</h3>
              <button onClick={() => setIsAnalyticsModalOpen(false)} className="p-1.5 hover:bg-gray-100 rounded-xl text-gray-400"><X size={18} /></button>
            </div>

            <div className="p-6">
              {analyticsLoading ? (
                <div className="flex justify-center py-10"><RefreshCw className="animate-spin text-pink-500" size={24} /></div>
              ) : !analyticsData ? (
                <p className="text-center text-xs text-gray-400">No grades registered for this assessment yet.</p>
              ) : (
                <div className="space-y-4 text-xs">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-pink-50 rounded-2xl border border-pink-100/50 text-center">
                      <p className="text-[10px] text-pink-600 font-bold uppercase">Pass Percentage</p>
                      <p className="text-2xl font-black text-pink-900 mt-1">{analyticsData.passPercentage}%</p>
                    </div>
                    <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100/50 text-center">
                      <p className="text-[10px] text-emerald-600 font-bold uppercase">Average Score</p>
                      <p className="text-2xl font-black text-emerald-900 mt-1">{analyticsData.averageMarks}</p>
                    </div>
                  </div>

                  <div className="border border-gray-100 rounded-2xl p-4 space-y-2">
                    <div className="flex justify-between py-1 border-b border-gray-50">
                      <span className="text-gray-400">Total Appeared Students:</span>
                      <span className="font-bold text-gray-800">{analyticsData.totalStudents}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-gray-50">
                      <span className="text-gray-400">Passed Students count:</span>
                      <span className="font-bold text-emerald-600">{analyticsData.pass}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-gray-50">
                      <span className="text-gray-400">Failed Students count:</span>
                      <span className="font-bold text-rose-600">{analyticsData.fail}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-gray-50">
                      <span className="text-gray-400">Highest Score:</span>
                      <span className="font-bold text-gray-900">{analyticsData.highestMarks}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-gray-400">Lowest Score:</span>
                      <span className="font-bold text-gray-900">{analyticsData.lowestMarks}</span>
                    </div>
                  </div>

                  {analyticsData.gradeDistribution && Object.keys(analyticsData.gradeDistribution).length > 0 && (
                    <div>
                      <h4 className="font-bold text-gray-400 uppercase tracking-wider mb-2">Grade Distribution</h4>
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(analyticsData.gradeDistribution).map(([grade, count]) => (
                          <div key={grade} className="px-3 py-1.5 bg-gray-50 border border-gray-100 rounded-xl flex items-center gap-2">
                            <span className="font-black text-pink-500">{grade}</span>
                            <span className="font-bold text-gray-700">({count} students)</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
