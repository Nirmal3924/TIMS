const { z } = require('zod');

const sendMessageSchema = z.object({
  receiverId: z.string().uuid().optional().nullable(),
  batchId: z.string().uuid().optional().nullable(),
  courseId: z.string().uuid().optional().nullable(),
  type: z.enum(['announcement', 'reminder', 'chat', 'warning', 'fee_notice', 'schedule_update', 'event_notification', 'approval_request']),
  title: z.string().optional().nullable(),
  content: z.string().min(1, { message: 'Message content cannot be empty.' }),
  isBroadcast: z.boolean().default(false),
  scheduledAt: z.string().transform((str) => str ? new Date(str) : null).optional().nullable(),
  attachmentUrl: z.string().optional().nullable(),
});

const broadcastMessageSchema = z.object({
  targetType: z.enum(['ALL_STUDENTS', 'ALL_TRAINERS', 'BATCH', 'COURSE']),
  targetId: z.string().uuid().optional().nullable(), // batchId or courseId
  type: z.enum(['announcement', 'reminder', 'chat', 'warning', 'fee_notice']),
  title: z.string().min(3, { message: 'Broadcast title must be at least 3 characters long.' }),
  content: z.string().min(5, { message: 'Broadcast content must be at least 5 characters long.' }),
  scheduledAt: z.string().transform((str) => str ? new Date(str) : null).optional().nullable(),
  attachmentUrl: z.string().optional().nullable(),
});

module.exports = {
  sendMessageSchema,
  broadcastMessageSchema,
};
