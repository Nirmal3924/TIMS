const { z } = require('zod');

// Create Batch Schema
const createBatchSchema = z.object({
  name: z.string({
    required_error: 'Batch Name is required',
  }).trim().min(2, 'Batch Name must be at least 2 characters').max(100),
  batchCode: z.string({
    required_error: 'Batch Code is required',
  }).trim().toUpperCase().min(2, 'Batch Code must be at least 2 characters').max(50),
  courseId: z.string({
    required_error: 'Course ID is required',
  }).uuid('Invalid Course ID format'),
  trainerId: z.string().uuid('Invalid Trainer ID format').optional().nullable(),
  startDate: z.preprocess((val) => new Date(val), z.date({
    required_error: 'Start Date is required',
  })),
  endDate: z.preprocess((val) => new Date(val), z.date({
    required_error: 'End Date is required',
  })),
  maxStudents: z.preprocess((val) => Number(val), z.number().int().min(1, 'Capacity must be greater than 0').default(30)),
  status: z.enum(['Active', 'Upcoming', 'Completed', 'Cancelled']).default('Active'),
  timing: z.string().trim().max(100).optional().nullable(),
  daysOfWeek: z.string().trim().min(2).max(100).default('Mon-Fri'),
  roomNumber: z.string().trim().max(50).optional().nullable(),
  description: z.string().trim().max(2000).optional().nullable(),
});

// Update Batch Schema
const updateBatchSchema = createBatchSchema.partial();

// Assign Trainer Schema
const assignTrainerSchema = z.object({
  trainerId: z.string().uuid('Invalid Trainer ID format').nullable(),
});

// Assign Students Schema
const assignStudentsSchema = z.object({
  studentIds: z.array(z.string().uuid('Invalid Student ID format'), {
    required_error: 'Student IDs array is required',
  }),
});

module.exports = {
  createBatchSchema,
  updateBatchSchema,
  assignTrainerSchema,
  assignStudentsSchema,
};
