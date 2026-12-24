import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

// Treat empty strings from .env as "not set"
const optionalString = z.preprocess((v) => (v === '' ? undefined : v), z.string().optional());
const bool = (def) =>
  z.preprocess((v) => (v === undefined || v === '' ? def : String(v).toLowerCase() === 'true'), z.boolean());

const schema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(5050),
  TRUST_PROXY: z.coerce.number().int().min(0).default(1),
  APP_TIMEZONE: z.string().default('Asia/Kolkata'),

  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),

  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be at least 32 characters'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be at least 32 characters'),
  JWT_ACCESS_EXPIRES: z.string().default('15m'),
  JWT_REFRESH_EXPIRES: z.string().default('7d'),
  COOKIE_DOMAIN: optionalString,

  CORS_ORIGINS: z.string().default('http://localhost:3000'),
  CLIENT_URL: z.string().url().default('http://localhost:3000'),
  REVALIDATE_URL: optionalString,
  REVALIDATE_SECRET: z.string().min(16, 'REVALIDATE_SECRET must be at least 16 characters'),

  UPLOAD_DRIVER: z.enum(['local', 'gridfs', 'cloudinary']).default('local'),
  UPLOADS_BASE_URL: z.string().url().default('http://localhost:5050/uploads'),
  MAX_UPLOAD_MB: z.coerce.number().positive().default(5),
  CLOUDINARY_CLOUD_NAME: optionalString,
  CLOUDINARY_API_KEY: optionalString,
  CLOUDINARY_API_SECRET: optionalString,
  CLOUDINARY_FOLDER: z.string().default('optical-shop'),

  SMTP_HOST: optionalString,
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: bool(false),
  SMTP_USER: optionalString,
  SMTP_PASS: optionalString,
  MAIL_FROM: z.string().default('Optical Shop <no-reply@example.com>'),
  ADMIN_NOTIFY_EMAIL: optionalString,

  WHATSAPP_TOKEN: optionalString,
  WHATSAPP_PHONE_NUMBER_ID: optionalString,
  WHATSAPP_NOTIFY_TO: optionalString,
  WHATSAPP_API_VERSION: z.string().default('v21.0'),

  // Optional: automatic photo descriptions in the admin panel
  GEMINI_API_KEY: optionalString,
  GEMINI_MODEL: z.string().default('gemini-3.5-flash-lite'),

  REDIS_URL: optionalString,
  CACHE_TTL_SECONDS: z.coerce.number().int().min(0).default(300),

  SEED_ADMIN_NAME: z.string().default('Super Admin'),
  SEED_ADMIN_EMAIL: z.string().email().default('admin@example.com'),
  SEED_ADMIN_PASSWORD: z.string().min(8).default('Admin@12345'),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  // Logger is not available yet (it depends on env), so use console here
  console.error('Invalid environment configuration:');
  for (const issue of parsed.error.issues) {
    console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
  }
  process.exit(1);
}

const env = {
  ...parsed.data,
  isProd: parsed.data.NODE_ENV === 'production',
  isDev: parsed.data.NODE_ENV === 'development',
  corsOrigins: parsed.data.CORS_ORIGINS.split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  revalidateUrl: parsed.data.REVALIDATE_URL || `${parsed.data.CLIENT_URL}/api/revalidate`,
};

if (env.UPLOAD_DRIVER === 'cloudinary' && !(env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET)) {
  console.error('UPLOAD_DRIVER=cloudinary requires CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET');
  process.exit(1);
}

export default env;
