const { z } = require('zod');

// ============================================
// ASSIGNMENT SCHEMAS
// ============================================

const createAssignmentSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(255),
  description: z.string().trim().max(5000).optional(),
  instructions: z.string().trim().max(5000).optional(),
  courseId: z.string().uuid('Invalid course ID').optional(),
  batchId: z.string().uuid('Invalid batch ID'),
  dueDate: z.string().refine((val) => {
    const date = new Date(val);
    return !isNaN(date.getTime()) && date > new Date();
  }, { message: 'Due date must be a valid future date' }),
  maxMarks: z.coerce.number().min(1, 'Maximum marks must be greater than 0').max(1000).default(100),
  allowLateSubmission: z.coerce.boolean().default(false),
  status: z.enum(['Draft', 'Published']).default('Draft'),
});

const updateAssignmentSchema = z.object({
  title: z.string().trim().min(3).max(255).optional(),
  description: z.string().trim().max(5000).optional(),
  instructions: z.string().trim().max(5000).optional(),
  courseId: z.string().uuid('Invalid course ID').optional(),
  batchId: z.string().uuid('Invalid batch ID').optional(),
  dueDate: z.string().refine((val) => {
    const date = new Date(val);
    return !isNaN(date.getTime()) && date > new Date();
  }, { message: 'Due date must be a valid future date' }).optional(),
  maxMarks: z.coerce.number().min(1).max(1000).optional(),
  allowLateSubmission: z.coerce.boolean().optional(),
  status: z.enum(['Draft', 'Published', 'Archived']).optional(),
});

const listAssignmentsQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(10),
  search: z.string().trim().optional(),
  courseId: z.string().uuid().optional(),
  batchId: z.string().uuid().optional(),
  status: z.enum(['Draft', 'Published', 'Archived', 'Expired']).optional(),
  sortBy: z.enum(['title', 'dueDate', 'createdAt', 'maxMarks']).default('createdAt'),
  sortOrder: z.enum(['ASC', 'DESC']).default('DESC'),
});

// ============================================
// SUBMISSION SCHEMAS
// ============================================

const createSubmissionSchema = z.object({
  remarks: z.string().trim().max(2000).optional(),
});

const updateSubmissionSchema = z.object({
  remarks: z.string().trim().max(2000).optional(),
});

// ============================================
// EVALUATION SCHEMAS
// ============================================

const evaluateSubmissionSchema = z.object({
  marks: z.coerce.number().min(0, 'Marks cannot be negative'),
  feedback: z.string().trim().max(5000).optional(),
});

// ============================================
// PARAM SCHEMAS
// ============================================

const uuidParamSchema = z.object({
  id: z.string().uuid('Invalid ID format'),
});

module.exports = {
  createAssignmentSchema,
  updateAssignmentSchema,
  listAssignmentsQuerySchema,
  createSubmissionSchema,
  updateSubmissionSchema,
  evaluateSubmissionSchema,
  uuidParamSchema,
};
