import { Enquiry, Product } from '../models/index.js';
import { notifyNewEnquiry } from '../services/notification.service.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { toCsv } from '../utils/csv.js';
import { todayInShopTz } from '../utils/helpers.js';
import logger from '../utils/logger.js';
import { buildListQuery, buildPagination } from '../utils/queryBuilder.js';

/**
 * POST /enquiries (public)
 * Handles contact form, product enquiry form and WhatsApp/call click tracking.
 */
export const createEnquiry = asyncHandler(async (req, res) => {
  const { website, product: productId, ...data } = req.body;
  if (website) return ApiResponse.created(res, null, 'Thank you! We will get back to you soon.');

  let product = null;
  if (productId) product = await Product.findById(productId).select('name').lean();

  const enquiry = await Enquiry.create({
    ...data,
    product: product?._id || null,
    productName: product?.name,
    meta: { ip: req.ip, userAgent: req.get('user-agent')?.slice(0, 300) },
  });

  notifyNewEnquiry(enquiry).catch((err) => logger.error(`notifyNewEnquiry: ${err.message}`));

  const isClick = ['whatsapp-click', 'call-click'].includes(enquiry.source);
  return ApiResponse.created(res, { id: enquiry._id }, isClick ? 'Tracked' : 'Thank you! We will get back to you soon.');
});

const adminFilter = (query) =>
  buildListQuery(query, {
    searchFields: ['name', 'phone', 'email', 'message', 'productName'],
    filterFields: ['status', 'source'],
    defaultSort: '-createdAt',
    defaultLimit: 20,
  });

/** GET /admin/enquiries */
export const listEnquiries = asyncHandler(async (req, res) => {
  const { filter, sort, page, limit, skip } = adminFilter(req.query);
  const [items, total, statusCounts] = await Promise.all([
    Enquiry.find(filter).select('-meta').sort(sort).skip(skip).limit(limit).populate('product', 'name slug').lean(),
    Enquiry.countDocuments(filter),
    Enquiry.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);
  return ApiResponse.ok(res, {
    items,
    pagination: buildPagination({ page, limit, total }),
    statusCounts: Object.fromEntries(statusCounts.map((s) => [s._id, s.count])),
  });
});

/** GET /admin/enquiries/:id */
export const getEnquiry = asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.findById(req.params.id).populate('product', 'name slug images sku').lean();
  if (!enquiry) throw ApiError.notFound('Enquiry not found');
  return ApiResponse.ok(res, enquiry);
});

/** PATCH /admin/enquiries/:id */
export const updateEnquiry = asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.findById(req.params.id);
  if (!enquiry) throw ApiError.notFound('Enquiry not found');
  enquiry.set(req.body);
  await enquiry.save();
  return ApiResponse.ok(res, enquiry, 'Enquiry updated');
});

/** PATCH /admin/enquiries/bulk-status */
export const bulkUpdateStatus = asyncHandler(async (req, res) => {
  const result = await Enquiry.updateMany({ _id: { $in: req.body.ids } }, { $set: { status: req.body.status } });
  return ApiResponse.ok(res, { modifiedCount: result.modifiedCount }, `${result.modifiedCount} enquiry(s) updated`);
});

/** DELETE /admin/enquiries/:id */
export const deleteEnquiry = asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.findByIdAndDelete(req.params.id);
  if (!enquiry) throw ApiError.notFound('Enquiry not found');
  return ApiResponse.ok(res, { id: enquiry._id }, 'Enquiry deleted');
});

/** POST /admin/enquiries/bulk-delete */
export const bulkDeleteEnquiries = asyncHandler(async (req, res) => {
  const result = await Enquiry.deleteMany({ _id: { $in: req.body.ids } });
  return ApiResponse.ok(res, { deletedCount: result.deletedCount }, `${result.deletedCount} enquiry(s) deleted`);
});

/** GET /admin/enquiries/export */
export const exportEnquiries = asyncHandler(async (req, res) => {
  const { filter, sort } = adminFilter(req.query);
  const rows = await Enquiry.find(filter).sort(sort).limit(10000).lean();
  const csv = toCsv(
    [
      { header: 'Name', value: (r) => r.name },
      { header: 'Phone', value: (r) => r.phone },
      { header: 'Email', value: (r) => r.email },
      { header: 'Source', value: (r) => r.source },
      { header: 'Product', value: (r) => r.productName },
      { header: 'Message', value: (r) => r.message },
      { header: 'Status', value: (r) => r.status },
      { header: 'Admin Notes', value: (r) => r.adminNotes },
      { header: 'Page URL', value: (r) => r.pageUrl },
      { header: 'Submitted At', value: (r) => r.createdAt },
    ],
    rows
  );
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="enquiries-${todayInShopTz()}.csv"`);
  return res.send(csv);
});
