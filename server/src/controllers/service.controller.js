import { Appointment, Service } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { createCrudController } from './factory.js';

const crud = createCrudController(Service, {
  resource: 'services',
  searchFields: ['title', 'slug'],
  booleanFilters: ['isActive', 'isFeatured', 'isBookable'],
  defaultSort: 'order,title',
  publicSelect: 'title slug icon image shortDescription price priceLabel duration isBookable isFeatured order updatedAt',
  pathFor: (doc) => (doc?.slug ? `/services/${doc.slug}` : null),
  beforeDelete: async (docs) => {
    // Appointments keep the serviceName snapshot
    await Appointment.updateMany({ service: { $in: docs.map((d) => d._id) } }, { $set: { service: null } });
  },
});

export const { list, publicList, getById, create, update, toggle, remove, bulkRemove } = crud;

/** GET /services/slug/:slug (public) — service plus a few other services for internal linking */
export const getBySlug = asyncHandler(async (req, res) => {
  const service = await Service.findOne({ slug: req.params.slug, isActive: true }).lean();
  if (!service) throw ApiError.notFound('Service not found');
  const others = await Service.find({ _id: { $ne: service._id }, isActive: true })
    .select('title slug icon image shortDescription priceLabel')
    .sort({ order: 1 })
    .limit(4)
    .lean();
  return ApiResponse.ok(res, { ...service, others });
});
