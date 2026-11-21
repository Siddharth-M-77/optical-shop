import { Admin, Blog, Media } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { buildListQuery, buildPagination } from '../utils/queryBuilder.js';

/** GET /admin/users */
export const listUsers = asyncHandler(async (req, res) => {
  const { filter, sort, page, limit, skip } = buildListQuery(req.query, {
    searchFields: ['name', 'email'],
    filterFields: ['role'],
    booleanFilters: ['isActive'],
    defaultSort: '-createdAt',
    defaultLimit: 20,
  });
  const [items, total] = await Promise.all([
    Admin.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Admin.countDocuments(filter),
  ]);
  return ApiResponse.ok(res, { items, pagination: buildPagination({ page, limit, total }) });
});

/** GET /admin/users/:id */
export const getUser = asyncHandler(async (req, res) => {
  const user = await Admin.findById(req.params.id).lean();
  if (!user) throw ApiError.notFound('User not found');
  return ApiResponse.ok(res, user);
});

/** POST /admin/users */
export const createUser = asyncHandler(async (req, res) => {
  const user = await Admin.create(req.body);
  return ApiResponse.created(res, user.toJSON(), 'User created');
});

/** Prevents locking everyone out by removing/demoting the last active superadmin. */
const assertNotLastSuperadmin = async (user, change = {}) => {
  if (user.role !== 'superadmin' || !user.isActive) return;
  const losesAccess = change.delete || change.role === 'editor' || change.isActive === false;
  if (!losesAccess) return;
  const others = await Admin.countDocuments({ role: 'superadmin', isActive: true, _id: { $ne: user._id } });
  if (others === 0) throw ApiError.badRequest('At least one active superadmin is required');
};

/** PATCH /admin/users/:id */
export const updateUser = asyncHandler(async (req, res) => {
  const user = await Admin.findById(req.params.id);
  if (!user) throw ApiError.notFound('User not found');

  if (user._id.equals(req.user._id) && (req.body.role || req.body.isActive === false)) {
    throw ApiError.badRequest('You cannot change your own role or disable your own account');
  }
  await assertNotLastSuperadmin(user, req.body);

  const { password, ...rest } = req.body;
  user.set(rest);
  if (password) {
    user.password = password;
    user.refreshTokenHash = undefined; // force re-login
  }
  if (req.body.isActive === false) user.refreshTokenHash = undefined;
  await user.save();
  return ApiResponse.ok(res, user.toJSON(), 'User updated');
});

/** DELETE /admin/users/:id */
export const deleteUser = asyncHandler(async (req, res) => {
  const user = await Admin.findById(req.params.id);
  if (!user) throw ApiError.notFound('User not found');
  if (user._id.equals(req.user._id)) throw ApiError.badRequest('You cannot delete your own account');
  await assertNotLastSuperadmin(user, { delete: true });

  // Keep authored content attributed to the acting admin
  await Promise.all([
    Blog.updateMany({ author: user._id }, { $set: { author: req.user._id } }),
    Media.updateMany({ uploadedBy: user._id }, { $set: { uploadedBy: req.user._id } }),
  ]);
  await user.deleteOne();
  return ApiResponse.ok(res, { id: user._id }, 'User deleted');
});
