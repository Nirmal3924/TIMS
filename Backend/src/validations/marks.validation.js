const { z } = require('zod');

const createAssessmentSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(255),
  type: z.enum(['Assignment', 'Quiz', 'Practical', 'Viva', 'Project', 'Mid Exam', 'Final Exam']),
  courseId: z.string().uuid('Invalid course ID').optional(),
  batchId: z.string().uuid('Invalid batch ID'),
  totalMarks: z.coerce.number().min(1, 'Total marks must be greater than 0').max(1000).default(100),
  examDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Exam date must be a valid date'
  }).optional(),
});

const updateAssessmentSchema = z.object({
  title: z.string().trim().min(3).max(255).optional(),
  type: z.enum(['Assignment', 'Quiz', 'Practical', 'Viva', 'Project', 'Mid Exam', 'Final Exam']).optional(),
  courseId: z.string().uuid('Invalid course ID').optional(),
  batchId: z.string().uuid('Invalid batch ID').optional(),
  totalMarks: z.coerce.number().min(1).max(1000).optional(),
  examDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Exam date must be a valid date'
  }).optional(),
  status: z.enum(['Draft', 'Published']).optional()
});

const createMarkSchema = z.object({
  assessmentId: z.string().uuid('Invalid assessment ID'),
  studentId: z.string().uuid('Invalid student ID'),
  obtainedMarks: z.coerce.number().min(0, 'Obtained marks cannot be negative'),
  remarks: z.string().trim().max(2000).optional(),
});

const updateMarkSchema = z.object({
  obtainedMarks: z.coerce.number().min(0, 'Obtained marks cannot be negative'),
  remarks: z.string().trim().max(2000).optional(),
  reason: z.string().trim().min(5, 'Reason for grade update is required (min 5 chars)'),
});

const bulkMarksSchema = z.object({
  assessmentId: z.string().uuid('Invalid assessment ID'),
  marks: z.array(z.object({
    studentId: z.string().uuid('Invalid student ID'),
    obtainedMarks: z.coerce.number().min(0, 'Obtained marks cannot be negative'),
    remarks: z.string().trim().max(2000).optional()
  }))
});

module.exports = {
  createAssessmentSchema,
  updateAssessmentSchema,
  createMarkSchema,
  updateMarkSchema,
  bulkMarksSchema,
};
