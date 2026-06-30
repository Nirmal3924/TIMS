const { z } = require('zod');

const createScheduleSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(255),
  topic: z.string().trim().max(255).optional(),
  description: z.string().trim().max(2000).optional(),
  batchId: z.string().uuid('Invalid batch ID'),
  startTime: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Start time must be a valid date'
  }),
  endTime: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'End time must be a valid date'
  }),
  type: z.enum(['Online', 'Offline']).default('Offline'),
  meetingLink: z.string().url('Invalid meeting link URL').optional().or(z.literal('')),
});

const updateScheduleSchema = z.object({
  title: z.string().trim().min(3).max(255).optional(),
  topic: z.string().trim().max(255).optional(),
  description: z.string().trim().max(2000).optional(),
  startTime: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Start time must be a valid date'
  }).optional(),
  endTime: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'End time must be a valid date'
  }).optional(),
  type: z.enum(['Online', 'Offline']).optional(),
  meetingLink: z.string().url('Invalid meeting link URL').optional().or(z.literal('')),
  status: z.enum(['Scheduled', 'Completed', 'Cancelled']).optional(),
  reason: z.string().trim().min(5, 'Reason is required for scheduling updates (min 5 chars)').optional(),
});

const bulkAttendanceSchema = z.object({
  scheduleId: z.string().uuid('Invalid schedule ID'),
  attendance: z.array(z.object({
    studentId: z.string().uuid('Invalid student ID'),
    status: z.enum(['Present', 'Absent', 'Late']),
  }))
});

const createNoteSchema = z.object({
  scheduleId: z.string().uuid('Invalid schedule ID'),
  notes: z.string().trim().max(10000).optional(),
  homework: z.string().trim().max(10000).optional(),
  attachments: z.string().trim().optional(),
});

module.exports = {
  createScheduleSchema,
  updateScheduleSchema,
  bulkAttendanceSchema,
  createNoteSchema,
};
