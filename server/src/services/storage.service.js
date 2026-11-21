import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import env from '../config/env.js';
import cloudinary from '../config/cloudinary.js';
import slugify from '../utils/slugify.js';
import logger from '../utils/logger.js';
import { putFile, deleteFile } from './gridfs.service.js';

export const UPLOAD_ROOT = path.resolve(process.cwd(), 'uploads');

const MAX_DIMENSION = 2000; // px — larger images are downscaled
const WEBP_QUALITY = 80;

/** Compresses any raster image to WebP, preserving aspect ratio. */
const toWebp = (buffer) =>
  sharp(buffer, { failOn: 'error' })
    .rotate() // respect EXIF orientation
    .resize({ width: MAX_DIMENSION, height: MAX_DIMENSION, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: WEBP_QUALITY, effort: 4 })
    .toBuffer({ resolveWithObject: true });

const uploadLocal = async (buffer, originalName, folder) => {
  const { data, info } = await toWebp(buffer);
  const now = new Date();
  const dir = path.join(folder, String(now.getFullYear()), String(now.getMonth() + 1).padStart(2, '0'));
  const base = slugify(path.parse(originalName).name) || 'image';
  const filename = `${base}-${crypto.randomBytes(4).toString('hex')}.webp`;
  const relative = path.posix.join(dir.split(path.sep).join('/'), filename);

  await fs.mkdir(path.join(UPLOAD_ROOT, dir), { recursive: true });
  await fs.writeFile(path.join(UPLOAD_ROOT, relative), data);

  return {
    url: `${env.UPLOADS_BASE_URL.replace(/\/$/, '')}/${relative}`,
    publicId: relative,
    provider: 'local',
    width: info.width,
    height: info.height,
    size: info.size,
    mimeType: 'image/webp',
    filename,
  };
};

/** Same naming as the local driver, but the bytes live in MongoDB (GridFS). */
const uploadGridfs = async (buffer, originalName, folder) => {
  const { data, info } = await toWebp(buffer);
  const now = new Date();
  const dir = `${folder}/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}`;
  const base = slugify(path.parse(originalName).name) || 'image';
  const filename = `${base}-${crypto.randomBytes(4).toString('hex')}.webp`;
  const relative = `${dir}/${filename}`;
  await putFile(relative, data, 'image/webp');
  return {
    url: `${env.UPLOADS_BASE_URL.replace(/\/$/, '')}/${relative}`,
    publicId: relative,
    provider: 'gridfs',
    width: info.width,
    height: info.height,
    size: info.size,
    mimeType: 'image/webp',
    filename,
  };
};

const uploadCloudinary = async (buffer, originalName, folder) => {
  const { data } = await toWebp(buffer);
  const base = slugify(path.parse(originalName).name) || 'image';
  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `${env.CLOUDINARY_FOLDER}/${folder}`,
        public_id: `${base}-${crypto.randomBytes(4).toString('hex')}`,
        resource_type: 'image',
        format: 'webp',
      },
      (err, res) => (err ? reject(err) : resolve(res))
    );
    stream.end(data);
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    provider: 'cloudinary',
    width: result.width,
    height: result.height,
    size: result.bytes,
    mimeType: 'image/webp',
    filename: `${base}.webp`,
  };
};

/**
 * Stores an uploaded image (compressed to WebP) using the configured driver.
 * @returns {Promise<{url, publicId, provider, width, height, size, mimeType, filename}>}
 */
export const uploadImage = (buffer, originalName = 'image', folder = 'general') => {
  const safeFolder = slugify(folder) || 'general';
  if (env.UPLOAD_DRIVER === 'cloudinary') return uploadCloudinary(buffer, originalName, safeFolder);
  if (env.UPLOAD_DRIVER === 'gridfs') return uploadGridfs(buffer, originalName, safeFolder);
  return uploadLocal(buffer, originalName, safeFolder);
};

/** Deletes a stored image. Errors are logged, not thrown (the DB record is the source of truth). */
export const deleteImage = async (publicId, provider) => {
  try {
    if (provider === 'cloudinary') {
      await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
      return;
    }
    if (provider === 'gridfs') {
      await deleteFile(publicId);
      // also remove a leftover local copy from before the migration, if any
    }
    const target = path.resolve(UPLOAD_ROOT, publicId);
    // Guard against path traversal
    if (!target.startsWith(UPLOAD_ROOT + path.sep)) return;
    await fs.unlink(target);
  } catch (err) {
    if (err.code !== 'ENOENT') logger.warn(`Failed to delete image ${publicId}: ${err.message}`);
  }
};
