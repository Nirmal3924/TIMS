const { z } = require('zod');

const createStudyMaterialSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(255),
  description: z.string().trim().max(5000).optional(),
  courseId: z.string().uuid('Invalid course ID').optional(),
  batchId: z.string().uuid('Invalid batch ID'),
  topic: z.string().trim().max(255).optional(),
  status: z.enum(['Draft', 'Published', 'Archived']).default('Draft'),
  visibility: z.enum(['Batch', 'Public']).default('Batch'),
});

const updateStudyMaterialSchema = z.object({
  title: z.string().trim().min(3).max(255).optional(),
  description: z.string().trim().max(5000).optional(),
  courseId: z.string().uuid('Invalid course ID').optional(),
  batchId: z.string().uuid('Invalid batch ID').optional(),
  topic: z.string().trim().max(255).optional(),
  status: z.enum(['Draft', 'Published', 'Archived']).optional(),
  visibility: z.enum(['Batch', 'Public']).optional(),
});

const listStudyMaterialsQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(10),
  search: z.string().trim().optional(),
  courseId: z.string().uuid().optional(),
  batchId: z.string().uuid().optional(),
  status: z.enum(['Draft', 'Published', 'Archived']).optional(),
  sortBy: z.enum(['title', 'createdAt', 'totalDownloads', 'totalViews']).default('createdAt'),
  sortOrder: z.enum(['ASC', 'DESC']).default('DESC'),
});

module.exports = {
  createStudyMaterialSchema,
  updateStudyMaterialSchema,
  listStudyMaterialsQuerySchema,
};
