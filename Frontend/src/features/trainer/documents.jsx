"use client";

import React, { useState, useEffect } from "react";
import {
  Upload,
  CheckCircle,
  XCircle,
  AlertCircle,
  FileText,
  Clock,
  RefreshCw,
  Eye,
  ArrowUpRight,
  Download,
} from "lucide-react";
import useDocumentStore from "@/store/documentStore";
import documentService from "@/services/document.service";

const REQUIRED_DOCUMENTS = [
  { type: "AADHAR_CARD", name: "Aadhar Card", description: "Government issued identity proof containing your unique Aadhar number." },
  { type: "PAN_CARD", name: "PAN Card", description: "Permanent Account Number card issued by the Income Tax Department." },
  { type: "EXPERIENCE_CERTIFICATE", name: "Experience Certificate", description: "Certificates confirming your previous work/teaching experience." },
  { type: "PROFESSIONAL_CERTIFICATION", name: "Professional Certification", description: "Technical certifications, badges, or course accomplishment documents." },
  { type: "BANK_DETAILS", name: "Bank Details", description: "Cancelled cheque or passbook front page copy showing Account Number and IFSC code." },
];

const getStatusColor = (status) => {
  switch (status) {
    case "VERIFIED":
      return "text-emerald-700 bg-emerald-50 border-emerald-200";
    case "REJECTED":
      return "text-rose-700 bg-rose-50 border-rose-200";
    case "UNDER_REVIEW":
      return "text-amber-700 bg-amber-50 border-amber-200";
    case "RESUBMITTED":
      return "text-blue-700 bg-blue-50 border-blue-200";
    case "PENDING":
      return "text-indigo-700 bg-indigo-50 border-indigo-200";
    default:
      return "text-slate-500 bg-slate-50 border-slate-200";
  }
};

const getStatusIcon = (status) => {
  switch (status) {
    case "VERIFIED":
      return <CheckCircle className="text-emerald-600" size={18} />;
    case "REJECTED":
      return <XCircle className="text-rose-600" size={18} />;
    case "UNDER_REVIEW":
    case "PENDING":
      return <Clock className="text-amber-600 animate-pulse" size={18} />;
    case "RESUBMITTED":
      return <RefreshCw className="text-blue-600 animate-spin" size={18} />;
    default:
      return <Upload className="text-slate-400" size={18} />;
  }
};

export default function TrainerDocumentsPage() {
  const {
    documents,
    isLoading,
    isSubmitting,
    submitError,
    fetchDocuments,
    uploadDocument,
    reuploadDocument,
    refreshData,
  } = useDocumentStore();

  const [mounted, setMounted] = useState(false);
  const [selectedFile, setSelectedFile] = useState({});
  const [dragActive, setDragActive] = useState({});

  useEffect(() => {
    setMounted(true);
    fetchDocuments(1);
  }, []);

  if (!mounted) return null;

  // Find document status for each required type
  const getUploadedDoc = (type) => {
    return documents.find((doc) => doc.documentType === type);
  };

  const handleFileChange = (e, type) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("File size exceeds 5MB limit.");
        return;
      }
      setSelectedFile((prev) => ({ ...prev, [type]: file }));
    }
  };

  const handleUpload = async (type, existingDocId = null) => {
    const file = selectedFile[type];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("documentType", type);

    try {
      if (existingDocId) {
        await reuploadDocument(existingDocId, formData);
      } else {
        await uploadDocument(formData);
      }
      // Reset local selected file state
      setSelectedFile((prev) => {
        const next = { ...prev };
        delete next[type];
        return next;
      });
      alert("Document uploaded successfully!");
    } catch (err) {
      alert(submitError || "Failed to upload document.");
    }
  };

  const handleDownload = async (doc) => {
    try {
      const blob = await documentService.downloadDocument(doc.id);
      documentService.downloadFile(blob, doc.fileName);
    } catch (err) {
      alert("Failed to download file.");
    }
  };

  const handleDrag = (e, type, active) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive((prev) => ({ ...prev, [type]: active }));
  };

  const handleDrop = (e, type) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive((prev) => ({ ...prev, [type]: false }));

    const file = e.dataTransfer.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("File size exceeds 5MB limit.");
        return;
      }
      setSelectedFile((prev) => ({ ...prev, [type]: file }));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50 text-gray-800">
      {/* Header */}
      <div className="px-6 py-8 bg-white/70 backdrop-blur-md border-b border-purple-100">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-extrabold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
              Trainer Credentials
            </h1>
            <p className="text-sm font-semibold text-gray-600 mt-2">
              Upload your verification credentials. Supported formats: PDF, JPG, PNG (Max 5MB)
            </p>
          </div>
          <button
            onClick={() => fetchDocuments(1)}
            className="p-3 rounded-2xl bg-white border border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition shadow-sm"
            disabled={isLoading}
          >
            <RefreshCw size={18} className={isLoading ? "animate-spin text-purple-600" : "text-gray-600"} />
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 gap-6">
          {REQUIRED_DOCUMENTS.map((reqDoc) => {
            const doc = getUploadedDoc(reqDoc.type);
            const isSelected = selectedFile[reqDoc.type];
            const isDragActive = dragActive[reqDoc.type];

            return (
              <div
                key={reqDoc.type}
                className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all duration-300 grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
              >
                {/* Description & Icon */}
                <div className="md:col-span-5 space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-2xl bg-purple-50 text-purple-600">
                      <FileText size={22} />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900">{reqDoc.name}</h3>
                  </div>
                  <p className="text-xs font-medium text-gray-500 leading-relaxed">{reqDoc.description}</p>
                </div>

                {/* Upload Status / Action Panel */}
                <div className="md:col-span-7 flex flex-col justify-center">
                  {doc ? (
                    <div className="space-y-4">
                      {/* Status row */}
                      <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                        <div className="flex items-center gap-2.5">
                          {getStatusIcon(doc.status)}
                          <div>
                            <p className="text-sm font-semibold text-gray-900 truncate max-w-[200px]" title={doc.fileName}>
                              {doc.fileName}
                            </p>
                            <p className="text-[10px] text-gray-500 font-medium">
                              Uploaded At: {new Date(doc.uploadedAt).toLocaleDateString("en-IN")}
                            </p>
                          </div>
                        </div>
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${getStatusColor(doc.status)}`}>
                          {doc.status}
                        </span>
                      </div>

                      {/* Remarks if under review or rejected */}
                      {doc.remarks && (
                        <div className="p-3 bg-rose-50/50 border border-rose-100 text-rose-800 rounded-2xl text-xs font-medium">
                          <span className="font-bold">Remarks:</span> {doc.remarks}
                        </div>
                      )}

                      {/* View / Download / Reupload */}
                      <div className="flex flex-wrap gap-2.5">
                        <a
                          href={`http://localhost:5000${doc.fileUrl}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-4 py-2 rounded-xl bg-white border border-gray-200 hover:bg-slate-50 hover:border-gray-300 text-xs font-bold text-gray-700 flex items-center gap-1.5 transition"
                        >
                          View Document <ArrowUpRight size={14} />
                        </a>
                        <button
                          onClick={() => handleDownload(doc)}
                          className="px-4 py-2 rounded-xl bg-white border border-gray-200 hover:bg-slate-50 hover:border-gray-300 text-xs font-bold text-gray-700 flex items-center gap-1.5 transition"
                        >
                          Download <Download size={14} />
                        </button>

                        {/* Re-upload interface if rejected or requested */}
                        {(doc.status === "REJECTED" || doc.status === "UNDER_REVIEW") && (
                          <div className="w-full mt-3 pt-3 border-t border-gray-100 space-y-3">
                            <p className="text-xs font-bold text-amber-700">Re-upload required:</p>
                            <div className="flex gap-2 items-center">
                              <input
                                type="file"
                                accept="application/pdf,image/*"
                                onChange={(e) => handleFileChange(e, reqDoc.type)}
                                className="hidden"
                                id={`reupload-${reqDoc.type}`}
                              />
                              <label
                                htmlFor={`reupload-${reqDoc.type}`}
                                className="px-4 py-2 rounded-xl border border-dashed border-gray-300 hover:border-purple-500 cursor-pointer text-xs font-bold text-purple-600 bg-purple-50/30 hover:bg-purple-50/70 transition"
                              >
                                {isSelected ? isSelected.name : "Select Replacement File"}
                              </label>
                              {isSelected && (
                                <button
                                  onClick={() => handleUpload(reqDoc.type, doc.id)}
                                  disabled={isSubmitting}
                                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition flex items-center gap-1"
                                >
                                  Submit Reupload
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    /* Initial Upload Panel */
                    <div className="space-y-3">
                      <div
                        onDragEnter={(e) => handleDrag(e, reqDoc.type, true)}
                        onDragLeave={(e) => handleDrag(e, reqDoc.type, false)}
                        onDragOver={(e) => handleDrag(e, reqDoc.type, true)}
                        onDrop={(e) => handleDrop(e, reqDoc.type)}
                        className={`border-2 border-dashed rounded-2xl p-6 text-center transition ${
                          isDragActive ? "border-purple-500 bg-purple-50/50" : "border-gray-200 hover:border-purple-400 bg-slate-50/30"
                        }`}
                      >
                        <input
                          type="file"
                          accept="application/pdf,image/*"
                          onChange={(e) => handleFileChange(e, reqDoc.type)}
                          className="hidden"
                          id={`upload-${reqDoc.type}`}
                        />
                        <label htmlFor={`upload-${reqDoc.type}`} className="cursor-pointer block space-y-2">
                          <Upload className="mx-auto text-gray-400" size={24} />
                          <div className="text-xs font-semibold text-gray-600">
                            {isSelected ? (
                              <span className="text-purple-600 font-bold">{isSelected.name}</span>
                            ) : (
                              <span>Drag & Drop or <span className="text-purple-600 underline">Browse File</span></span>
                            )}
                          </div>
                          <p className="text-[10px] text-gray-400">PDF, JPEG or PNG up to 5MB</p>
                        </label>
                      </div>

                      {isSelected && (
                        <button
                          onClick={() => handleUpload(reqDoc.type)}
                          disabled={isSubmitting}
                          className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-sm hover:shadow-md transition flex items-center justify-center gap-1.5"
                        >
                          {isSubmitting ? (
                            <>Uploading...</>
                          ) : (
                            <>Upload Document</>
                          )}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
