import { Media } from '../models/index.js';
import { describeImage } from '../services/ai.service.js';
import { deleteImage, uploadImage } from '../services/storage.service.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { buildListQuery, buildPagination } from '../utils/queryBuilder.js';
import logger from '../utils/logger.js';

/**
 * POST /admin/media — multipart "files" (multiple). Optional body: folder, alt,
 * describe=true (write alt text with Gemini, when GEMINI_API_KEY is set)
 * Images are compressed to WebP before storage.
 */
export const uploadMedia = asyncHandler(async (req, res) => {
  const files = req.files?.length ? req.files : req.file ? [req.file] : [];
  if (!files.length) throw ApiError.badRequest('Please choose at least one image');

  const folder = typeof req.body.folder === 'string' ? req.body.folder.slice(0, 50) : 'general';
  const alt = typeof req.body.alt === 'string' ? req.body.alt.trim().slice(0, 200) : '';

  const describe = req.body.describe === 'true';

  const results = await Promise.allSettled(
    files.map(async (f) => {
      const [image, ai] = await Promise.all([
        uploadImage(f.buffer, f.originalname, folder),
        describe ? describeImage(f.buffer) : { alt: '', error: '' },
      ]);
      return { image, ai };
    })
  );
  const stored = [];
  const failed = [];
  results.forEach((r, i) => {
    if (r.status === 'fulfilled') stored.push(r.value);
    else {
      logger.warn(`Upload failed for ${files[i].originalname}: ${r.reason?.message}`);
      failed.push({ file: files[i].originalname, message: 'Could not process image' });
    }
  });
  if (!stored.length) throw ApiError.badRequest('None of the images could be processed', failed);

  const docs = await Media.insertMany(
    stored.map(({ image, ai }) => ({ ...image, folder, alt: ai.alt || alt, uploadedBy: req.user._id }))
  );
  const items = docs.map((d, i) => ({ ...d.toObject(), aiAlt: stored[i].ai.alt }));
  const aiError = stored.find((s) => s.ai.error)?.ai.error || '';
  return ApiResponse.created(res, { items, failed, aiError }, `${docs.length} image(s) uploaded`);
});

/** GET /admin/media */
export const listMedia = asyncHandler(async (req, res) => {
  const { filter, sort, page, limit, skip } = buildListQuery(req.query, {
    searchFields: ['filename', 'alt'],
    filterFields: ['folder', 'provider'],
    defaultSort: '-createdAt',
    defaultLimit: 40,
  });
  const [items, total] = await Promise.all([
    Media.find(filter).sort(sort).skip(skip).limit(limit).populate('uploadedBy', 'name').lean(),
    Media.countDocuments(filter),
  ]);
  return ApiResponse.ok(res, { items, pagination: buildPagination({ page, limit, total }) });
});

/** GET /admin/media/folders */
export const listFolders = asyncHandler(async (_req, res) => {
  const folders = await Media.distinct('folder');
  return ApiResponse.ok(res, folders.sort());
});

/** PATCH /admin/media/:id — edit alt text / folder */
export const updateMedia = asyncHandler(async (req, res) => {
  const media = await Media.findById(req.params.id);
  if (!media) throw ApiError.notFound('Media not found');
  media.set(req.body);
  await media.save();
  return ApiResponse.ok(res, media, 'Media updated');
});

/** DELETE /admin/media/:id */
export const deleteMedia = asyncHandler(async (req, res) => {
  const media = await Media.findById(req.params.id);
  if (!media) throw ApiError.notFound('Media not found');
  await deleteImage(media.publicId, media.provider);
  await media.deleteOne();
  return ApiResponse.ok(res, { id: media._id }, 'Media deleted');
});

/** POST /admin/media/bulk-delete */
export const bulkDeleteMedia = asyncHandler(async (req, res) => {
  const items = await Media.find({ _id: { $in: req.body.ids } });
  await Promise.all(items.map((m) => deleteImage(m.publicId, m.provider)));
  const result = await Media.deleteMany({ _id: { $in: items.map((m) => m._id) } });
  return ApiResponse.ok(res, { deletedCount: result.deletedCount }, `${result.deletedCount} image(s) deleted`);
});
