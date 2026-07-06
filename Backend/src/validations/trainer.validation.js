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

const emptyToNull = (val) => val === "" ? null : val;

const updateTrainerProfileSchema = z.object({
  phone: z.preprocess(emptyToNull, z.string().trim().min(10).max(20).nullable().optional()),
  dateOfBirth: z.preprocess(emptyToNull, z.coerce.date().max(new Date(), { message: "Date of Birth cannot be in the future." }).nullable().optional()),
  gender: z.preprocess(emptyToNull, z.enum(['Male', 'Female', 'Other']).nullable().optional()),
  address: z.preprocess(emptyToNull, z.string().trim().max(500).nullable().optional()),
  city: z.preprocess(emptyToNull, z.string().trim().max(100).nullable().optional()),
  state: z.preprocess(emptyToNull, z.string().trim().max(100).nullable().optional()),
  country: z.preprocess(emptyToNull, z.string().trim().max(100).nullable().optional()),
  pincode: z.preprocess(emptyToNull, z.string().trim().max(20).nullable().optional()),
  emergencyContact: z.preprocess(emptyToNull, z.string().trim().max(20).nullable().optional()),
  bloodGroup: z.preprocess(emptyToNull, z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).nullable().optional()),
  bio: z.preprocess(emptyToNull, z.string().trim().max(2000).nullable().optional()),
  photo: z.preprocess(emptyToNull, z.string().trim().nullable().optional()),
});

module.exports = {
  createTrainerSchema,
  updateTrainerSchema,
  updateTrainerProfileSchema,
};
