import { Offer } from '../models/index.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { createCrudController } from './factory.js';

const crud = createCrudController(Offer, {
  resource: 'offers',
  searchFields: ['title', 'subtitle', 'couponCode'],
  defaultSort: 'order,-createdAt',
  slugField: '_id',
});

export const { list, getById, create, update, toggle, remove, bulkRemove } = crud;

/** GET /offers (public) — only offers that are active and inside their date window */
export const publicList = asyncHandler(async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit, 10) || 10, 20);
  const offers = await Offer.find(Offer.liveFilter()).sort({ order: 1, createdAt: -1 }).limit(limit).lean();
  return ApiResponse.ok(res, offers);
});
