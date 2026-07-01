const { z } = require('zod');

// Create Course Schema
const createCourseSchema = z.object({
  name: z.string({
    required_error: 'Course Name is required',
  }).trim().min(2, 'Course Name must be at least 2 characters').max(200),
  code: z.string({
    required_error: 'Course Code is required',
  }).trim().toUpperCase().min(2, 'Course Code must be at least 2 characters').max(50),
  description: z.string().trim().max(2000).optional().nullable(),
  duration: z.string().trim().max(100).optional().nullable(),
  fees: z.preprocess((val) => (val === '' || val === null ? undefined : Number(val)), z.number().nonnegative().optional()),
  category: z.string().trim().max(100).optional().nullable(),
  status: z.enum(['Active', 'Inactive']).default('Active'),
  syllabus: z.string().trim().optional().nullable(),
  prerequisites: z.string().trim().optional().nullable(),
  imageUrl: z.string().trim().optional().nullable(),
  technologies: z.string().trim().optional().nullable(),
  modules: z.string().trim().optional().nullable(),
  learningOutcomes: z.string().trim().optional().nullable(),
  trainerId: z.string().trim().optional().nullable(),
  projectTitle: z.string().trim().optional().nullable(),
  projectDescription: z.string().trim().optional().nullable(),
  projectTechnology: z.string().trim().optional().nullable(),
  projects: z.array(z.object({
    title: z.string(),
    description: z.string().optional().nullable(),
    technology: z.string().optional().nullable()
  })).optional().nullable(),
  batchStartDate: z.string().trim().optional().nullable(),
  batchEndDate: z.string().trim().optional().nullable(),
  batchTiming: z.string().trim().optional().nullable(),
  batchDaysOfWeek: z.string().trim().optional().nullable(),
  batchRoomNumber: z.string().trim().optional().nullable(),
});

// Update Course Schema
const updateCourseSchema = createCourseSchema.partial();

// Query Filters Schema
const courseQuerySchema = z.object({
  page: z.preprocess((val) => (val === undefined ? 1 : Number(val)), z.number().int().min(1).default(1)),
  limit: z.preprocess((val) => (val === undefined ? 10 : Number(val)), z.number().int().min(1).max(100).default(10)),
  search: z.string().trim().default(''),
  status: z.string().trim().default(''),
  category: z.string().trim().default(''),
  enrolledOnly: z.preprocess((val) => val === 'true' || val === true, z.boolean().optional().default(false)),
});

module.exports = {
  createCourseSchema,
  updateCourseSchema,
  courseQuerySchema,
};
