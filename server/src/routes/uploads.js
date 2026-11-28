import { createRouter } from '../lib/router.js';
import multer from 'multer';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { requireAdmin } from '../lib/auth.js';

// Image uploads for the dashboard (team photos, accreditation badges). Files
// are stored in server/uploads under a random name and served back at
// /uploads/<name> (see express.static in src/index.js).
export const uploadsRouter = createRouter();

const UPLOADS_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../uploads');

const EXT_BY_MIME = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

// The browser declares a file's type, so the declared type is only a first
// filter. After saving, the file's opening bytes must match the format its
// extension claims; anything else is deleted.
const SIGNATURES = {
  '.jpg': (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  '.png': (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  '.webp': (b) => b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP',
};

async function hasExpectedSignature(filePath) {
  const handle = await fs.open(filePath, 'r');
  try {
    const { buffer, bytesRead } = await handle.read(Buffer.alloc(12), 0, 12, 0);
    const check = SIGNATURES[path.extname(filePath)];
    return bytesRead >= 12 && Boolean(check?.(buffer));
  } finally {
    await handle.close();
  }
}

const storage = multer.diskStorage({
  destination: UPLOADS_DIR,
  filename: (req, file, cb) => cb(null, `${crypto.randomUUID()}${EXT_BY_MIME[file.mimetype]}`),
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 5 },
  fileFilter: (req, file, cb) => cb(null, Object.hasOwn(EXT_BY_MIME, file.mimetype)),
});

// Our own wording for multer's limit errors — its messages are written for
// developers ("Unexpected field"), not for clinic staff.
const MULTER_MESSAGES = {
  LIMIT_FILE_SIZE: 'That image is too large. Please choose one under 5 MB.',
  LIMIT_FILE_COUNT: 'Please upload one image at a time.',
  LIMIT_UNEXPECTED_FILE: 'Please upload one image at a time.',
};

const NOT_AN_IMAGE = 'Only JPG, PNG or WebP images are accepted.';

// POST /api/admin/uploads — admin only. Returns the public URL of the image.
uploadsRouter.post('/', requireAdmin, (req, res, next) => {
  upload.single('file')(req, res, async (err) => {
    if (err instanceof multer.MulterError) {
      return res.status(422).json({ ok: false, error: MULTER_MESSAGES[err.code] || 'That file could not be uploaded.' });
    }
    if (err) return next(err);
    if (!req.file) return res.status(422).json({ ok: false, error: NOT_AN_IMAGE });

    try {
      if (!(await hasExpectedSignature(req.file.path))) {
        await fs.unlink(req.file.path).catch(() => {});
        return res.status(422).json({ ok: false, error: NOT_AN_IMAGE });
      }
    } catch (checkErr) {
      await fs.unlink(req.file.path).catch(() => {});
      return next(checkErr);
    }
    res.status(201).json({ ok: true, url: `/uploads/${req.file.filename}` });
  });
});
