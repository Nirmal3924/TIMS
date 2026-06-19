const { z } = require('zod');

const createTrainerSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().email().trim(),
  phone: z.string().trim().min(10).max(20),
  specialization: z.string().trim().min(2).max(200),
  experience: z.coerce.number().int().nonnegative(),
  qualification: z.string().trim().max(200).optional().or(z.literal('')),
  bio: z.string().trim().max(2000).optional().or(z.literal('')),
  status: z.enum(['Active', 'Inactive']).optional(),
  joiningDate: z.coerce.date().optional(),
});

const updateTrainerSchema = createTrainerSchema.partial();

module.exports = {
  createTrainerSchema,
  updateTrainerSchema,
};
