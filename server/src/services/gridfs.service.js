import mongoose from 'mongoose';

/**
 * Images stored inside MongoDB (GridFS bucket "uploads").
 * Each file's GridFS `filename` is its public path under /uploads, e.g.
 * "products/2026/11/rb-3025-1-ab12cd34.webp" — so URLs are identical to the local driver.
 */
let bucket = null;
export const getBucket = () => {
  if (!bucket) {
    if (mongoose.connection.readyState !== 1) throw new Error('MongoDB is not connected');
    bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: 'uploads' });
  }
  return bucket;
};

export const findFile = async (filename) => (await getBucket().find({ filename }).limit(1).toArray())[0] || null;

/** Stores a buffer (replacing any previous file with the same name). */
export const putFile = async (filename, buffer, contentType) => {
  const b = getBucket();
  const old = await b.find({ filename }).toArray();
  await new Promise((resolve, reject) => {
    const up = b.openUploadStream(filename, { metadata: { contentType } });
    up.on('error', reject).on('finish', resolve);
    up.end(buffer);
  });
  // Remove older copies only after the new one is safely written
  await Promise.all(old.map((f) => b.delete(f._id).catch(() => {})));
};

export const deleteFile = async (filename) => {
  const files = await getBucket().find({ filename }).toArray();
  await Promise.all(files.map((f) => getBucket().delete(f._id)));
  return files.length;
};

/** Express handler for GET /uploads/* — streams from GridFS, falls through to disk if absent. */
export const serveFromGridfs = async (req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  let filename;
  try {
    filename = decodeURIComponent(req.path.replace(/^\/+/, ''));
  } catch {
    return next();
  }
  if (!filename || filename.includes('..')) return next();
  try {
    const file = await findFile(filename);
    if (!file) return next();
    const etag = `"${file._id}"`;
    res.set({
      'Content-Type': file.metadata?.contentType || 'application/octet-stream',
      'Content-Length': String(file.length),
      'Cache-Control': 'public, max-age=31536000, immutable', // filenames contain a random hash
      ETag: etag,
      'Last-Modified': file.uploadDate.toUTCString(),
    });
    if (req.headers['if-none-match'] === etag) return res.status(304).end();
    if (req.method === 'HEAD') return res.status(200).end();
    getBucket()
      .openDownloadStream(file._id)
      .on('error', (err) => next(err))
      .pipe(res);
  } catch (err) {
    next(err);
  }
};
