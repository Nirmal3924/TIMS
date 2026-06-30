const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../../uploads/submissions');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `submission-${timestamp}-${safeName}`);
  },
});

// Allowed MIME types for submission files
const ALLOWED_MIMES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/zip',
  'application/x-zip-compressed',
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/gif',
  'text/x-java-source',
  'text/x-java',
  'text/x-c',
  'text/x-c++src',
  'text/javascript',
  'application/javascript',
  'application/x-javascript',
  'text/typescript',
  'application/typescript',
  'text/plain',
  'application/octet-stream',
];

const ALLOWED_EXTENSIONS = [
  '.pdf', '.doc', '.docx', '.zip',
  '.png', '.jpg', '.jpeg', '.gif',
  '.java', '.c', '.cpp', '.h', '.hpp',
  '.js', '.ts', '.jsx', '.tsx',
  '.py', '.txt',
];

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (ALLOWED_MIMES.includes(file.mimetype) || ALLOWED_EXTENSIONS.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Allowed: PDF, DOCX, ZIP, Images, Java, C++, JavaScript, TypeScript.'), false);
  }
};

const submissionUpload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50 MB
    files: 10,
  },
});

module.exports = submissionUpload;
