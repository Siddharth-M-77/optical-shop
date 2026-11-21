import ApiError from '../utils/ApiError.js';

/**
 * Restricts a route to specific roles. Must run after `protect`.
 * Usage: router.put('/settings', protect, authorize('superadmin'), handler)
 */
export const authorize =
  (...roles) =>
  (req, _res, next) => {
    if (!req.user) return next(ApiError.unauthorized());
    if (!roles.includes(req.user.role)) return next(ApiError.forbidden());
    return next();
  };

export const superadminOnly = authorize('superadmin');
