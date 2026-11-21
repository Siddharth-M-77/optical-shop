import { v2 as cloudinary } from 'cloudinary';
import env from './env.js';

// Configure Cloudinary only when it is the active upload driver
if (env.UPLOAD_DRIVER === 'cloudinary') {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export default cloudinary;
