const { z } = require('zod');

const LEAVE_TYPES = [
  'SICK_LEAVE',
  'CASUAL_LEAVE',
  'EMERGENCY_LEAVE',
  'MEDICAL_LEAVE',
  'EXAM_LEAVE',
  'PERSONAL_LEAVE',
  'UNPAID_LEAVE',
];

const LEAVE_STATUSES = [
  'PENDING',
  'UNDER_REVIEW',
  'APPROVED',
  'REJECTED',
  'CLOSED',
];

const applyLeaveSchema = z.object({
  leaveType: z.enum(LEAVE_TYPES, {
    errorMap: () => ({ message: 'Invalid leave type selected.' }),
  }),
  startDate: z.string().transform((str) => new Date(str)),
  endDate: z.string().transform((str) => new Date(str)),
  reason: z.string().min(5, { message: 'Leave reason must be at least 5 characters long.' }),
  batchId: z.string().uuid().optional().nullable(),
  departmentId: z.string().optional().nullable(),
}).refine((data) => data.startDate <= data.endDate, {
  message: 'Start date must be on or before End date.',
  path: ['startDate'],
});

const reviewLeaveSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED', 'UNDER_REVIEW', 'CLOSED'], {
    errorMap: () => ({ message: 'Invalid review status.' }),
  }),
  remarks: z.string().optional().nullable(),
});

module.exports = {
  applyLeaveSchema,
  reviewLeaveSchema,
  LEAVE_TYPES,
  LEAVE_STATUSES,
};
