import crypto from 'node:crypto';
import { Admin } from '../models/index.js';
import { sendPasswordResetEmail } from '../services/notification.service.js';
import {
  REFRESH_COOKIE,
  clearAuthCookies,
  hashToken,
  issueSession,
  verifyRefreshToken,
} from '../services/token.service.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import logger from '../utils/logger.js';

/** POST /auth/login */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const admin = await Admin.findOne({ email }).select('+password');

  // Same message for unknown email and wrong password (no account enumeration)
  if (!admin || !(await admin.comparePassword(password))) throw ApiError.unauthorized('Invalid email or password');
  if (!admin.isActive) throw ApiError.forbidden('Your account has been disabled');

  admin.lastLogin = new Date();
  await issueSession(res, admin);
  return ApiResponse.ok(res, { user: admin.toJSON() }, 'Logged in successfully');
});

/** POST /auth/refresh — rotates the refresh token (reuse of an old token revokes the session) */
export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE] || req.body?.refreshToken;
  if (!token) throw ApiError.unauthorized('No refresh token');

  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch {
    clearAuthCookies(res);
    throw ApiError.unauthorized('Session expired, please log in again');
  }

  const admin = await Admin.findById(payload.sub).select('+refreshTokenHash');
  if (!admin || !admin.isActive) {
    clearAuthCookies(res);
    throw ApiError.unauthorized('Account not found or disabled');
  }

  if (admin.refreshTokenHash !== hashToken(token)) {
    // Token reuse detected: invalidate every session for this account
    admin.refreshTokenHash = undefined;
    await admin.save({ validateBeforeSave: false });
    clearAuthCookies(res);
    logger.warn(`Refresh token reuse detected for admin ${admin.email}`);
    throw ApiError.unauthorized('Session invalidated, please log in again');
  }

  await issueSession(res, admin);
  return ApiResponse.ok(res, { user: admin.toJSON() }, 'Session refreshed');
});

/** POST /auth/logout */
export const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (token) {
    try {
      const payload = verifyRefreshToken(token);
      await Admin.updateOne({ _id: payload.sub }, { $unset: { refreshTokenHash: 1 } });
    } catch {
      // Expired/invalid token: nothing to revoke
    }
  }
  clearAuthCookies(res);
  return ApiResponse.ok(res, null, 'Logged out');
});

/** GET /auth/me */
export const me = asyncHandler(async (req, res) => ApiResponse.ok(res, { user: req.user.toJSON() }));

/** PATCH /auth/me */
export const updateProfile = asyncHandler(async (req, res) => {
  req.user.set(req.body);
  await req.user.save();
  return ApiResponse.ok(res, { user: req.user.toJSON() }, 'Profile updated');
});

/** POST /auth/forgot-password — always responds 200 to avoid account enumeration */
export const forgotPassword = asyncHandler(async (req, res) => {
  const admin = await Admin.findOne({ email: req.body.email, isActive: true });
  if (admin) {
    const raw = admin.createPasswordResetToken();
    await admin.save({ validateBeforeSave: false });
    try {
      await sendPasswordResetEmail(admin, raw);
    } catch (err) {
      admin.passwordResetToken = undefined;
      admin.passwordResetExpires = undefined;
      await admin.save({ validateBeforeSave: false });
      logger.error(`Password reset email failed: ${err.message}`);
      throw new ApiError(500, 'Could not send reset email. Please try again later.');
    }
  }
  return ApiResponse.ok(res, null, 'If that email exists, a reset link has been sent');
});

/** POST /auth/reset-password */
export const resetPassword = asyncHandler(async (req, res) => {
  const hashed = crypto.createHash('sha256').update(req.body.token).digest('hex');
  const admin = await Admin.findOne({ passwordResetToken: hashed, passwordResetExpires: { $gt: new Date() } }).select(
    '+passwordResetToken +passwordResetExpires'
  );
  if (!admin) throw ApiError.badRequest('Reset link is invalid or has expired');

  admin.password = req.body.password;
  admin.passwordResetToken = undefined;
  admin.passwordResetExpires = undefined;
  admin.refreshTokenHash = undefined; // log out all other sessions
  await admin.save();

  clearAuthCookies(res);
  return ApiResponse.ok(res, null, 'Password reset successfully. Please log in.');
});

/** POST /auth/change-password */
export const changePassword = asyncHandler(async (req, res) => {
  const admin = await Admin.findById(req.user._id).select('+password');
  if (!(await admin.comparePassword(req.body.currentPassword))) {
    throw ApiError.badRequest('Current password is incorrect');
  }
  admin.password = req.body.newPassword;
  await admin.save();
  // Re-issue tokens so the current session survives the passwordChangedAt check
  await issueSession(res, admin);
  return ApiResponse.ok(res, null, 'Password changed successfully');
});
