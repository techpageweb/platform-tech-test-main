import { config } from 'dotenv';
import express from 'express';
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

const upload = multer({ storage });

const app = express();

app.use(express.json());

// upload.single('file') parses the multipart body and writes the file to disk.
// req.file is undefined if no file was attached.
app.post('/api/submit', upload.single('file'), (req, res) => {
  res.json({
    ...req.body,
    filePath: req.file ? path.relative(process.cwd(), req.file.path) : null,
  });
});

// eslint-disable-next-line no-console
app.listen(BACKEND_PORT, () => console.log(`Server running on port ${BACKEND_PORT}`));
