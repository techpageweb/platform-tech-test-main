import { config } from 'dotenv';
import express from 'express';
import { body, validationResult } from 'express-validator';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';

const dir = path.dirname(fileURLToPath(import.meta.url));

config({ path: path.join(dir, '../../.env') });
const { BACKEND_PORT } = process.env;

// Ensure the uploads directory exists before multer tries to write to it
const uploadsDir = path.join(dir, '../uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

// Prefix each stored file with a timestamp to avoid name collisions
const storage = multer.diskStorage({
  destination: uploadsDir,
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'application/pdf',
  'text/plain',
];

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
  // Reject any file whose MIME type isn't on the allowlist
  fileFilter: (req, file, cb) => {
    if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('File type not allowed. Accepted: images, PDF, plain text.'));
    }
  },
});

// Field validation rules — mirrored on the frontend for immediate feedback
const fieldValidators = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2 })
    .withMessage('Name must be at least 2 characters')
    .isLength({ max: 100 })
    .withMessage('Name must be 100 characters or fewer'),
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ min: 5 })
    .withMessage('Message must be at least 5 characters')
    .isLength({ max: 500 })
    .withMessage('Message must be 500 characters or fewer'),
];

const app = express();

app.use(express.json());

app.post('/api/submit', upload.single('file'), fieldValidators, (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    // 422 Unprocessable Entity — the request was well-formed but failed validation
    return res.status(422).json({ errors: errors.array() });
  }

  return res.json({
    name: req.body.name,
    message: req.body.message,
    filePath: req.file ? path.relative(process.cwd(), req.file.path) : null,
  });
});

// Handle multer errors (file too large, wrong type) separately from Express errors
// so we can return a clean JSON response rather than crashing
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError || err.message?.startsWith('File type')) {
    return res.status(400).json({ error: err.message });
  }
  return next(err);
});

// eslint-disable-next-line no-console
app.listen(BACKEND_PORT, () => console.log(`Server running on port ${BACKEND_PORT}`));
