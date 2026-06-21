const { z } = require('zod');

const PAYMENT_METHODS = [
  'Cash',
  'UPI',
  'Bank Transfer',
  'Credit Card',
  'Debit Card',
  'Cheque',
  'Online Payment Gateway',
];

const feeStructureSchema = z.object({
  courseId: z.string().uuid({ message: 'Invalid Course ID format' }),
  totalFee: z.number().positive({ message: 'Total fee must be positive' }),
  registrationFee: z.number().nonnegative({ message: 'Registration fee cannot be negative' }),
  installmentAllowed: z.boolean().default(true),
  numberOfInstallments: z.number().int().min(1).default(3),
});

const studentFeeSchema = z.object({
  studentId: z.string().uuid({ message: 'Invalid Student ID format' }),
  courseId: z.string().uuid({ message: 'Invalid Course ID format' }),
  batchId: z.string().uuid({ message: 'Invalid Batch ID format' }).optional().nullable(),
  discountAmount: z.number().nonnegative().default(0),
  scholarshipAmount: z.number().nonnegative().default(0),
});

const applyDiscountSchema = z.object({
  discountAmount: z.number().nonnegative().optional(),
  scholarshipAmount: z.number().nonnegative().optional(),
});

const paymentSchema = z.object({
  studentId: z.string().uuid({ message: 'Invalid Student ID format' }),
  feeRecordId: z.string().uuid({ message: 'Invalid Fee Record ID format' }),
  amount: z.number().positive({ message: 'Payment amount must be positive' }),
  paymentMethod: z.enum(PAYMENT_METHODS, {
    errorMap: () => ({ message: 'Invalid payment method' }),
  }),
  transactionId: z.string().optional().nullable(),
  remarks: z.string().optional().nullable(),
});

const refundRequestSchema = z.object({
  studentId: z.string().uuid({ message: 'Invalid Student ID' }),
  paymentId: z.string().uuid({ message: 'Invalid Payment ID' }),
  refundAmount: z.number().positive({ message: 'Refund amount must be positive' }),
  reason: z.string().min(5, { message: 'Reason must be at least 5 characters long' }),
});

module.exports = {
  feeStructureSchema,
  studentFeeSchema,
  applyDiscountSchema,
  paymentSchema,
  refundRequestSchema,
  PAYMENT_METHODS,
};
