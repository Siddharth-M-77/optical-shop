import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import env from '../config/env.js';

export const ACCESS_COOKIE = 'accessToken';
export const REFRESH_COOKIE = 'refreshToken';

/** Parses "15m", "7d", "3600" into milliseconds for cookie maxAge. */
const durationToMs = (value) => {
  const match = /^(\d+)([smhd])?$/.exec(String(value).trim());
  if (!match) return 15 * 60 * 1000;
  const n = Number(match[1]);
  const unit = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 }[match[2] || 's'];
  return n * unit;
};

export const signAccessToken = (admin) =>
  jwt.sign({ sub: String(admin._id), role: admin.role }, env.JWT_ACCESS_SECRET, { expiresIn: env.JWT_ACCESS_EXPIRES });

export const signRefreshToken = (admin) =>
  jwt.sign({ sub: String(admin._id), jti: crypto.randomUUID() }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES,
  });

export const verifyAccessToken = (token) => jwt.verify(token, env.JWT_ACCESS_SECRET);
export const verifyRefreshToken = (token) => jwt.verify(token, env.JWT_REFRESH_SECRET);

/** Refresh tokens are stored hashed so a DB leak cannot be used to mint sessions. */
export const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

const baseCookie = () => ({
  httpOnly: true,
  secure: env.isProd,
  sameSite: 'lax',
  path: '/',
  ...(env.COOKIE_DOMAIN && { domain: env.COOKIE_DOMAIN }),
});

export const setAuthCookies = (res, { accessToken, refreshToken }) => {
  res.cookie(ACCESS_COOKIE, accessToken, { ...baseCookie(), maxAge: durationToMs(env.JWT_ACCESS_EXPIRES) });
  res.cookie(REFRESH_COOKIE, refreshToken, { ...baseCookie(), maxAge: durationToMs(env.JWT_REFRESH_EXPIRES) });
};

export const clearAuthCookies = (res) => {
  res.clearCookie(ACCESS_COOKIE, baseCookie());
  res.clearCookie(REFRESH_COOKIE, baseCookie());
};

/** Issues a fresh token pair, persists the refresh hash and sets cookies. */
export const issueSession = async (res, admin) => {
  const accessToken = signAccessToken(admin);
  const refreshToken = signRefreshToken(admin);
  admin.refreshTokenHash = hashToken(refreshToken);
  await admin.save({ validateBeforeSave: false });
  setAuthCookies(res, { accessToken, refreshToken });
  return { accessToken, refreshToken };
};
