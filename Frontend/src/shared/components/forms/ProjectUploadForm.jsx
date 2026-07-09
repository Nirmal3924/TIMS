"use client";

import React, { useState, useEffect } from "react";
import {
  AlertCircle,
  CheckCircle,
  FileCode,
  Folder,
  Link2,
  Upload,
  X,
  Trash2,
  Plus,
  ChevronRight,
} from "lucide-react";
import Button from "@/shared/components/common/Button";
import Input from "@/shared/components/common/Input";

const ProjectUploadForm = ({
  onSubmit,
  onSuccess,
  onCancel,
  initialData = {},
  isEditMode = false,
}) => {
  // Form State
  const [formData, setFormData] = useState({
    title: initialData.title || "",
    description: initialData.description || "",
    course: initialData.course || "",
    batch: initialData.batch || "",
    githubRepo: initialData.githubRepo || "",
    liveDemo: initialData.liveDemo || "",
    tags: initialData.tags || [],
    taskScopes: initialData.taskScopes || [
      { id: "1", description: "", completed: false },
    ],
    files: initialData.files || [],
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newTag, setNewTag] = useState("");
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

  // Tag Options
  const predefinedTags = [
    "React",
    "Node.js",
    "Python",
    "JavaScript",
    "TypeScript",
    "MongoDB",
    "Express",
    "Next.js",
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

  // Textarea Change Handler
  const handleTextareaChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  // Blur Handler
  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  // Add Tag
  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData((prev) => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()],
      }));
      setNewTag("");
      setErrors((prev) => ({ ...prev, tag: undefined }));
    }
  };

  // Remove Tag
  const removeTag = (tagToRemove) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }));
  };

  // Add Task Scope
  const addTaskScope = () => {
    setFormData((prev) => ({
      ...prev,
      taskScopes: [
        ...prev.taskScopes,
        { id: Date.now().toString(), description: "", completed: false },
      ],
    }));
  };

  // Remove Task Scope
  const removeTaskScope = (id) => {
    if (formData.taskScopes.length > 1) {
      setFormData((prev) => ({
        ...prev,
        taskScopes: prev.taskScopes.filter((task) => task.id !== id),
      }));
    }
  };

  // Update Task Scope
  const updateTaskScope = (id, description) => {
    setFormData((prev) => ({
      ...prev,
      taskScopes: prev.taskScopes.map((task) =>
        task.id === id ? { ...task, description } : task,
      ),
    }));
  };

  // File Upload Handler
  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || []);
    setFormData((prev) => ({
      ...prev,
      files: [...prev.files, ...files],
    }));
  };

  // Remove File
  const removeFile = (fileName) => {
    setFormData((prev) => ({
      ...prev,
      files: prev.files.filter((file) => file.name !== fileName),
    }));
  };

  // Reset Form
  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      course: "",
      batch: "",
      githubRepo: "",
      liveDemo: "",
      tags: [],
      taskScopes: [{ id: "1", description: "", completed: false }],
      files: [],
    });
    setErrors({});
    setTouched({});
    setFeedback(null);
    setNewTag("");
  };

  // Validate Field
  const validateField = (name, value) => {
    let error = "";
    switch (name) {
      case "title":
        if (!value.trim()) {
          error = "Project title is required";
        } else if (value.length < 5) {
          error = "Title must be at least 5 characters";
        }
        break;
      case "description":
        if (!value.trim()) {
          error = "Project description is required";
        } else if (value.length < 20) {
          error = "Description must be at least 20 characters";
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
      case "githubRepo":
        if (!value.trim()) {
          error = "GitHub repository URL is required";
        } else if (
          !/^(https?:\/\/)?(www\.)?github\.com\/[^\/]+\/[^\/]+/.test(value)
        ) {
          error = "Invalid GitHub repository URL";
        }
        break;
      case "liveDemo":
        if (value.trim() && !/^(https?:\/\/)?[^\s]+$/.test(value)) {
          error = "Invalid live demo URL";
        }
        break;
      case "taskScopes":
        if (value.some((task) => !task.description.trim())) {
          error = "All task scopes must have descriptions";
        }
        break;
    }
    return error;
  };

  // Validate Form
  const validateForm = () => {
    const newErrors = {};
    // Validate main fields
    [
      "title",
      "description",
      "course",
      "batch",
      "githubRepo",
      "taskScopes",
    ].forEach((key) => {
      const error = validateField(key, formData[key]);
      if (error) {
        newErrors[key] = error;
      }
    });
    // Validate task scopes
    if (formData.taskScopes.some((task) => !task.description.trim())) {
      newErrors.taskScope = "All task scopes must have descriptions";
    }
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
        await new Promise((resolve) => setTimeout(resolve, 1500));
      }
      // Success feedback
      setFeedback({
        type: "success",
        message: isEditMode
          ? "Project updated successfully!"
          : "Project published successfully!",
      });
      if (onSuccess) {
        onSuccess(formData);
      }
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
    <div className="w-full max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          {isEditMode ? "Edit Project" : "Publish Project"}
        </h2>
        <p className="text-gray-600">
          {isEditMode
            ? "Update your project details below"
            : "Fill in all the required fields to publish your project"}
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
        {/* Project Basics */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <FileCode size={20} />
            Project Details
          </h3>

          <div className="space-y-6">
            <Input
              label="Project Title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.title ? errors.title : undefined}
              placeholder="Enter your project title"
            />

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={(e) =>
                  handleTextareaChange("description", e.target.value)
                }
                onBlur={handleBlur}
                rows={5}
                className={`input-field resize-y ${
                  touched.description && errors.description
                    ? "border-red-500 focus:ring-red-500"
                    : ""
                }`}
                placeholder="Describe your project in detail..."
              />

              {touched.description && errors.description && (
                <div className="flex items-center gap-1 text-red-600 text-sm">
                  <AlertCircle size={14} />
                  <span>{errors.description}</span>
                </div>
              )}
            </div>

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
        </div>

        {/* Repository & Links */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Link2 size={20} />
            Repository & Links
          </h3>

          <div className="space-y-6">
            <Input
              label="GitHub Repository URL"
              name="githubRepo"
              value={formData.githubRepo}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.githubRepo ? errors.githubRepo : undefined}
              placeholder="https://github.com/username/project"
              leftIcon={<FileCode size={16} className="text-gray-400" />}
            />

            <Input
              label="Live Demo URL (Optional)"
              name="liveDemo"
              value={formData.liveDemo}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.liveDemo ? errors.liveDemo : undefined}
              placeholder="https://your-project-demo.com"
              leftIcon={<Link2 size={16} className="text-gray-400" />}
            />
          </div>
        </div>

        {/* Task Scopes */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <ChevronRight size={20} />
              Task Scopes / Milestones
            </h3>
            <Button
              variant="secondary"
              size="sm"
              onClick={addTaskScope}
              leftIcon={<Plus size={16} />}
            >
              Add Task
            </Button>
          </div>

          <div className="space-y-3">
            {formData.taskScopes.map((task, index) => (
              <div key={task.id} className="flex gap-3 items-start">
                <div className="flex-1">
                  <input
                    type="text"
                    value={task.description}
                    onChange={(e) => updateTaskScope(task.id, e.target.value)}
                    className="input-field"
                    placeholder={`Task ${index + 1}: Describe this milestone`}
                  />
                </div>
                {formData.taskScopes.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeTaskScope(task.id)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
            {errors.taskScope && (
              <div className="flex items-center gap-1 text-red-600 text-sm">
                <AlertCircle size={14} />
                <span>{errors.taskScope}</span>
              </div>
            )}
          </div>
        </div>

        {/* Tags */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Tags</h3>

          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {formData.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="hover:text-blue-600"
                  >
                    <X size={14} />
                  </button>
                </span>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) =>
                  e.key === "Enter" && (e.preventDefault(), addTag())
                }
                className="input-field flex-1"
                placeholder="Add a tag..."
              />

              <Button
                variant="secondary"
                onClick={addTag}
                disabled={!newTag.trim()}
              >
                Add Tag
              </Button>
            </div>

            <div className="pt-2">
              <p className="text-sm text-gray-600 mb-2">Quick tags:</p>
              <div className="flex flex-wrap gap-2">
                {predefinedTags
                  .filter((tag) => !formData.tags.includes(tag))
                  .map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        setFormData((prev) => ({
                          ...prev,
                          tags: [...prev.tags, tag],
                        }));
                      }}
                      className="px-3 py-1 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-full text-sm transition-colors"
                    >
                      {tag}
                    </button>
                  ))}
              </div>
            </div>
          </div>
        </div>

        {/* File Upload */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Folder size={20} />
            Attachments (Optional)
          </h3>

          <div className="space-y-4">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
              <Upload size={40} className="mx-auto text-gray-400 mb-3" />
              <p className="text-gray-600 mb-2">Drag and drop files here, or</p>
              <label className="cursor-pointer">
                <input
                  type="file"
                  multiple
                  className="hidden"
                  onChange={handleFileUpload}
                />

                <Button variant="secondary" size="sm">
                  Browse Files
                </Button>
              </label>
            </div>

            {formData.files.length > 0 && (
              <div className="space-y-2">
                {formData.files.map((file) => (
                  <div
                    key={file.name}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <span className="text-sm text-gray-700">{file.name}</span>
                    <button
                      type="button"
                      onClick={() => removeFile(file.name)}
                      className="text-red-500 hover:text-red-600"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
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
            {isEditMode ? "Update Project" : "Publish Project"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default ProjectUploadForm;
