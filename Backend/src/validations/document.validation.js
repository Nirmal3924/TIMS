const { z } = require('zod');

const documentTypes = [
  'AADHAR',
  'PAN',
  'PASSPORT_PHOTO',
  'EDUCATIONAL_CERTIFICATE',
  'DEGREE_CERTIFICATE',
  'MARK_SHEET',
  'RESUME',
  'ADDRESS_PROOF',
  'EXPERIENCE_CERTIFICATE',
  'PROFESSIONAL_CERTIFICATION',
  'BANK_DETAILS',
];

const uploadDocumentSchema = z.object({
  documentType: z.enum(documentTypes, {
    required_error: 'Document Type is required',
  }),
});

const verifyDocumentSchema = z.object({
  remarks: z.string().trim().max(1000).optional().nullable(),
});

const rejectDocumentSchema = z.object({
  remarks: z.string({
    required_error: 'Remarks are required for rejecting a document',
  }).trim().min(3, 'Rejection remarks must be at least 3 characters').max(1000),
});

const requestReuploadSchema = z.object({
  remarks: z.string({
    required_error: 'Remarks/instructions are required for requesting a re-upload',
  }).trim().min(3, 'Instructions must be at least 3 characters').max(1000),
});

module.exports = {
  uploadDocumentSchema,
  verifyDocumentSchema,
  rejectDocumentSchema,
  requestReuploadSchema,
};
