"use client";

import React, { useState, useEffect } from "react";
import {
  AlertCircle,
  CheckCircle,
  Eye,
  EyeOff,
  User,
  Mail,
  Phone,
  Home,
  BookOpen,
  Users,
} from "lucide-react";
import Button from "@/shared/components/common/Button";
import Input from "@/shared/components/common/Input";

const StudentRegistrationForm = ({
  onSubmit,
  onSuccess,
  onCancel,
  initialData = {},
  isEditMode = false,
}) => {
  // Form State
  const [formData, setFormData] = useState({
    fullName: initialData.fullName || "",
    email: initialData.email || "",
    phone: initialData.phone || "",
    password: "",
    confirmPassword: "",
    college: initialData.college || "",
    course: initialData.course || "",
    batch: initialData.batch || "",
    role: initialData.role || "student",
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [feedback, setFeedback] = useState(null);

  // Course and Batch Options
  const courses = [
    "Full Stack Development",
    "Data Science",
    "UI/UX Design",
    "Mobile App Development",
    "Cloud Computing",
    "Cyber Security",
    "Machine Learning",
    "DevOps",
  ];

  const batches = [
    "BATCH-2025-01",
    "BATCH-2025-02",
    "BATCH-2025-03",
    "BATCH-2025-04",
    "BATCH-2025-05",
  ];

  // Reset form on initialData change
  useEffect(() => {
    if (Object.keys(initialData).length > 0) {
      setFormData((prev) => ({
        ...prev,
        ...initialData,
      }));
    }
  }, [initialData]);

  // Input Change Handler
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  // Blur Handler (for touched state)
  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  // Reset Form
  const resetForm = () => {
    setFormData({
      fullName: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      college: "",
      course: "",
      batch: "",
      role: "student",
    });
    setErrors({});
    setTouched({});
    setFeedback(null);
  };

  // Validate Individual Field
  const validateField = (name, value) => {
    let error = "";
    switch (name) {
      case "fullName":
        if (!value.trim()) {
          error = "Full Name is required";
        } else if (value.length < 3) {
          error = "Name must be at least 3 characters";
        }
        break;
      case "email":
        if (!value.trim()) {
          error = "Email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          error = "Invalid email format";
        }
        break;
      case "phone":
        if (!value.trim()) {
          error = "Phone number is required";
        } else if (!/^[+]?[\d\s-]{10,}$/.test(value)) {
          error = "Invalid phone number (10+ digits)";
        }
        break;
      case "password":
        if (!isEditMode) {
          if (!value) {
            error = "Password is required";
          } else if (value.length < 8) {
            error = "Password must be at least 8 characters";
          } else if (!/[A-Z]/.test(value)) {
            error = "Password must contain at least one uppercase letter";
          } else if (!/[a-z]/.test(value)) {
            error = "Password must contain at least one lowercase letter";
          } else if (!/[0-9]/.test(value)) {
            error = "Password must contain at least one number";
          }
        }
        break;
      case "confirmPassword":
        if (!isEditMode) {
          if (!value) {
            error = "Please confirm your password";
          } else if (value !== formData.password) {
            error = "Passwords do not match";
          }
        }
        break;
      case "college":
        if (!value.trim()) {
          error = "College name is required";
        }
        break;
      case "course":
        if (!value) {
          error = "Please select a course";
        }
        break;
      case "batch":
        if (!value) {
          error = "Please select a batch";
        }
        break;
    }
    return error;
  };

  // Validate Entire Form
  const validateForm = () => {
    const newErrors = {};
    Object.keys(formData).forEach((key) => {
      const error = validateField(key, formData[key]);
      if (error) {
        newErrors[key] = error;
      }
    });
    setErrors(newErrors);
    // Mark all fields as touched
    const allTouched = Object.keys(formData).reduce((acc, key) => {
      acc[key] = true;
      return acc;
    }, {});
    setTouched(allTouched);
    return Object.keys(newErrors).length === 0;
  };

  // Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);
    if (!validateForm()) {
      return;
    }
    setIsSubmitting(true);
    try {
      // Simulate API call
      if (onSubmit) {
        await onSubmit(formData);
      } else {
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
      // Success feedback
      setFeedback({
        type: "success",
        message: isEditMode
          ? "Student information updated successfully!"
          : "Student registered successfully!",
      });
      // Call onSuccess
      if (onSuccess) {
        onSuccess(formData);
      }
      // Reset form if not edit mode
      if (!isEditMode) {
        resetForm();
      }
    } catch (error) {
      setFeedback({
        type: "error",
        message: "Something went wrong. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          {isEditMode ? "Edit Student" : "Student Registration"}
        </h2>
        <p className="text-gray-600">
          {isEditMode
            ? "Update the student information below"
            : "Fill in all the required fields to register a new student"}
        </p>
      </div>

      {/* Feedback Message */}
      {feedback && (
        <div
          className={`mb-6 p-4 rounded-lg flex items-center gap-3 ${
            feedback.type === "success"
              ? "bg-green-50 border border-green-200"
              : "bg-red-50 border border-red-200"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle size={20} className="text-green-600 flex-shrink-0" />
          ) : (
            <AlertCircle size={20} className="text-red-600 flex-shrink-0" />
          )}
          <p
            className={`font-medium ${
              feedback.type === "success" ? "text-green-800" : "text-red-800"
            }`}
          >
            {feedback.message}
          </p>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Personal Information */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <User size={20} />
            Personal Information
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Full Name"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.fullName ? errors.fullName : undefined}
              placeholder="Enter full name"
              leftIcon={<User size={16} className="text-gray-400" />}
            />

            <Input
              label="Email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.email ? errors.email : undefined}
              placeholder="student@example.com"
              leftIcon={<Mail size={16} className="text-gray-400" />}
            />

            <Input
              label="Phone Number"
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.phone ? errors.phone : undefined}
              placeholder="+91 9876543210"
              leftIcon={<Phone size={16} className="text-gray-400" />}
            />

            <Input
              label="College Name"
              name="college"
              value={formData.college}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.college ? errors.college : undefined}
              placeholder="Enter college name"
              leftIcon={<Home size={16} className="text-gray-400" />}
            />
          </div>
        </div>

        {/* Account Security */}
        {!isEditMode && (
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <User size={20} />
              Account Security
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-gray-700">
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`input-field pr-10 ${
                      touched.password && errors.password
                        ? "border-red-500 focus:ring-red-500"
                        : ""
                    }`}
                    placeholder="Create a password"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {touched.password && errors.password && (
                  <div className="flex items-center gap-1 text-red-600 text-sm">
                    <AlertCircle size={14} />
                    <span>{errors.password}</span>
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-gray-700">
                  Confirm Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`input-field pr-10 ${
                      touched.confirmPassword && errors.confirmPassword
                        ? "border-red-500 focus:ring-red-500"
                        : ""
                    }`}
                    placeholder="Confirm your password"
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={16} />
                    ) : (
                      <Eye size={16} />
                    )}
                  </button>
                </div>
                {touched.confirmPassword && errors.confirmPassword && (
                  <div className="flex items-center gap-1 text-red-600 text-sm">
                    <AlertCircle size={14} />
                    <span>{errors.confirmPassword}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Course & Batch */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <BookOpen size={20} />
            Course & Batch
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">
                Course <span className="text-red-500">*</span>
              </label>
              <select
                name="course"
                value={formData.course}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`input-field ${
                  touched.course && errors.course
                    ? "border-red-500 focus:ring-red-500"
                    : ""
                }`}
              >
                <option value="">Select a course</option>
                {courses.map((course) => (
                  <option key={course} value={course}>
                    {course}
                  </option>
                ))}
              </select>
              {touched.course && errors.course && (
                <div className="flex items-center gap-1 text-red-600 text-sm">
                  <AlertCircle size={14} />
                  <span>{errors.course}</span>
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">
                Batch <span className="text-red-500">*</span>
              </label>
              <select
                name="batch"
                value={formData.batch}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`input-field ${
                  touched.batch && errors.batch
                    ? "border-red-500 focus:ring-red-500"
                    : ""
                }`}
              >
                <option value="">Select a batch</option>
                {batches.map((batch) => (
                  <option key={batch} value={batch}>
                    {batch}
                  </option>
                ))}
              </select>
              {touched.batch && errors.batch && (
                <div className="flex items-center gap-1 text-red-600 text-sm">
                  <AlertCircle size={14} />
                  <span>{errors.batch}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Role Selection (Only for Admin) */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Users size={20} />
            Role
          </h3>
          <div className="space-y-1.5">
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="input-field"
            >
              <option value="student">Student</option>
              <option value="trainer">Trainer</option>
            </select>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 pt-4">
          {onCancel && (
            <Button
              variant="secondary"
              onClick={onCancel}
              disabled={isSubmitting}
              className="flex-1"
            >
              Cancel
            </Button>
          )}
          <Button
            variant="primary"
            type="submit"
            isLoading={isSubmitting}
            className="flex-1"
            onClick={() => {}}
          >
            {isEditMode ? "Update Student" : "Register Student"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default StudentRegistrationForm;
