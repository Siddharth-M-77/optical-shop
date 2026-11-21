import { Admin } from '../models/index.js';
import { ACCESS_COOKIE, verifyAccessToken } from '../services/token.service.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

/** Reads the access token from the httpOnly cookie, falling back to a Bearer header (API clients). */
const extractToken = (req) => {
  if (req.cookies?.[ACCESS_COOKIE]) return req.cookies[ACCESS_COOKIE];
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) return header.slice(7);
  return null;
};

/** Requires a valid, active admin session. Attaches req.user. */
export const protect = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) throw ApiError.unauthorized('Please log in to continue');

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch (err) {
    throw ApiError.unauthorized(err.name === 'TokenExpiredError' ? 'Session expired' : 'Invalid session');
  }

  const admin = await Admin.findById(payload.sub).select('+passwordChangedAt');
  if (!admin || !admin.isActive) throw ApiError.unauthorized('Account not found or disabled');
  if (admin.changedPasswordAfter(payload.iat)) throw ApiError.unauthorized('Password changed, please log in again');

  req.user = admin;
  next();
});
