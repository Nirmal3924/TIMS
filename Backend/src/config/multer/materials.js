const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../../../uploads/materials');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure Storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename: MATERIAL-timestamp.ext
    const timestamp = Date.now();
    const cleanExt = path.extname(file.originalname).toLowerCase();
    const cleanBase = path.basename(file.originalname, cleanExt)
      .replace(/[^a-zA-Z0-9]/g, '_')
      .substring(0, 50);
    cb(null, `MATERIAL-${cleanBase}-${timestamp}${cleanExt}`);
  },
});

// Configure File Filter - allow any file type since study materials can be of any type,
// but exclude executable files for security.
const fileFilter = (req, file, cb) => {
  const fileExt = path.extname(file.originalname).toLowerCase();
  const forbiddenExtensions = ['.exe', '.sh', '.bat', '.cmd', '.msi', '.com'];

  if (forbiddenExtensions.includes(fileExt)) {
    cb(new Error('Executable or scripts are not allowed for security reasons.'), false);
  } else {
    cb(null, true);
  }
};

// Multer Upload middleware instance
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
});

module.exports = upload;
