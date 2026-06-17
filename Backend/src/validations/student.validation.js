const { z } = require('zod');

// Create Student Schema
const createStudentSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().email().trim(),
  phone: z.string().trim().min(10).max(20),
  college: z.string().trim().min(2).max(200),
  course: z.string().trim().min(2).max(200),
  batch: z.string().trim().min(2).max(100),
  status: z.enum(['Active', 'Inactive', 'Completed']).optional(),
  joiningDate: z.coerce.date().optional(),
  address: z.string().trim().max(500).optional(),
  city: z.string().trim().max(100).optional(),
  state: z.string().trim().max(100).optional(),
  pincode: z.string().trim().max(20).optional(),
  emergencyContact: z.string().trim().max(20).optional(),
  photo: z.string().url().optional().or(z.literal('')),
});

// Update Student Schema
const updateStudentSchema = createStudentSchema.partial();

// Create Project Schema
const createStudentProjectSchema = z.object({
  title: z.string().trim().min(3).max(200),
  description: z.string().trim().max(2000).optional(),
  technology: z.string().trim().max(500).optional(),
  githubUrl: z.string().url().optional().or(z.literal('')),
  liveUrl: z.string().url().optional().or(z.literal('')),
});

// Pagination Schema
const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional(),
  status: z.string().optional(),
  course: z.string().optional(),
  batch: z.string().optional(),
});

// Get Student Attendance Schema
const getStudentAttendanceSchema = z.object({
  year: z.coerce.number().int().optional(),
  month: z.coerce.number().int().min(1).max(12).optional(),
});

module.exports = {
  createStudentSchema,
  updateStudentSchema,
  createStudentProjectSchema,
  paginationSchema,
  getStudentAttendanceSchema,
};
