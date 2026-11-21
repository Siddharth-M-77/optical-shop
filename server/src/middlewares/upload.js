import multer from 'multer';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';

// SVG is intentionally excluded: it can carry scripts and cannot be compressed by sharp
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']);

/** Multer configured with in-memory storage; files are compressed by storage.service. */
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.MAX_UPLOAD_MB * 1024 * 1024, files: 20 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME.has(file.mimetype)) return cb(null, true);
    return cb(ApiError.badRequest(`Unsupported file type: ${file.mimetype}. Use JPG, PNG, WebP, GIF or AVIF.`));
  },
});

export const uploadSingle = (field = 'file') => upload.single(field);
export const uploadMany = (field = 'files', max = 20) => upload.array(field, max);

export default upload;
