const { z } = require('zod');

// Evaluation Schema for project evaluation
const evaluateProjectSchema = z.object({
  projectId: z.string().uuid('Invalid project ID'),
  marks: z.number().min(0).max(100).optional(),
  feedback: z.string().trim().max(1000).optional(),
  status: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'EVALUATED']).optional(),
});

// Create Project Schema
const createProjectSchema = z.object({
  title: z.string().trim().min(3).max(200),
  description: z.string().trim().max(2000).optional(),
  technology: z.string().trim().max(500).optional(),
  githubUrl: z.string().url().optional().or(z.literal('')),
  liveUrl: z.string().url().optional().or(z.literal('')),
  courseId: z.string().uuid().optional(),
});

module.exports = {
  evaluateProjectSchema,
  createProjectSchema,
};
