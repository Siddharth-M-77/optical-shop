/**
 * Copies every file in server/uploads into MongoDB (GridFS bucket "uploads").
 *
 *   npm run images:to-db
 *
 * Public URLs don't change (same /uploads/<path>). Local files are kept as a backup.
 * Safe to re-run: files already in GridFS with the same size are skipped.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { Media } from '../models/index.js';
import { UPLOAD_ROOT } from '../services/storage.service.js';
import { findFile, putFile } from '../services/gridfs.service.js';
import logger from '../utils/logger.js';

const TYPES = { '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.avif': 'image/avif' };

const walk = async (dir) => {
  const out = [];
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(full)));
    else if (TYPES[path.extname(e.name).toLowerCase()]) out.push(full);
  }
  return out;
};

const run = async () => {
  await connectDB();
  const files = await walk(UPLOAD_ROOT);
  let copied = 0;
  let skipped = 0;
  for (const full of files) {
    const rel = path.relative(UPLOAD_ROOT, full).split(path.sep).join('/');
    const buf = await fs.readFile(full);
    const existing = await findFile(rel);
    if (existing && existing.length === buf.length) {
      skipped += 1;
      continue;
    }
    await putFile(rel, buf, TYPES[path.extname(rel).toLowerCase()]);
    copied += 1;
  }
  const res = await Media.updateMany({ provider: 'local' }, { $set: { provider: 'gridfs' } });
  logger.info(`Images → MongoDB: ${copied} copied, ${skipped} already there (of ${files.length}). Media records updated: ${res.modifiedCount}`);
};

run()
  .catch((err) => {
    logger.error(`images:to-db failed: ${err.stack || err.message}`);
    process.exitCode = 1;
  })
  .finally(() => mongoose.connection.close());
