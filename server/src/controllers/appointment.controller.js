import { Appointment, Service } from '../models/index.js';
import { notifyNewAppointment } from '../services/notification.service.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { toCsv } from '../utils/csv.js';
import { dateOnlyToUTC, todayInShopTz } from '../utils/helpers.js';
import logger from '../utils/logger.js';
import { buildListQuery, buildPagination } from '../utils/queryBuilder.js';

/** POST /appointments (public) */
export const createAppointment = asyncHandler(async (req, res) => {
  const { website, pageUrl, service: serviceId, preferredDate, ...data } = req.body;

  // Honeypot filled → silently accept without saving (bots get no signal)
  if (website) return ApiResponse.created(res, null, 'Appointment request received');

  let service = null;
  if (serviceId) {
    service = await Service.findOne({ _id: serviceId, isActive: true }).select('title').lean();
    if (!service) throw ApiError.badRequest('Selected service is not available');
  }

  const appointment = await Appointment.create({
    ...data,
    preferredDate: dateOnlyToUTC(preferredDate),
    service: service?._id || null,
    serviceName: service?.title || 'Eye Test / Consultation',
    meta: { ip: req.ip, userAgent: req.get('user-agent')?.slice(0, 300), pageUrl },
  });

  notifyNewAppointment(appointment).catch((err) => logger.error(`notifyNewAppointment: ${err.message}`));

  return ApiResponse.created(
    res,
    { id: appointment._id, preferredDate, preferredTime: appointment.preferredTime },
    'Thank you! Your appointment request has been received. We will call you shortly to confirm.'
  );
});

/** Builds the admin filter shared by the list and the CSV export. */
const adminFilter = (query) => {
  const { filter, sort, page, limit, skip } = buildListQuery(query, {
    searchFields: ['name', 'phone', 'email', 'serviceName'],
    filterFields: ['status', 'service'],
    defaultSort: '-createdAt',
    defaultLimit: 20,
  });
  // ?date=today | YYYY-MM-DD filters by preferred visit date
  if (query.date) {
    const day = query.date === 'today' ? todayInShopTz() : String(query.date);
    if (/^\d{4}-\d{2}-\d{2}$/.test(day)) filter.preferredDate = dateOnlyToUTC(day);
  }
  // ?upcoming=true → visits from today onwards
  if (query.upcoming === 'true') filter.preferredDate = { $gte: dateOnlyToUTC(todayInShopTz()) };
  return { filter, sort, page, limit, skip };
};

/** GET /admin/appointments */
export const listAppointments = asyncHandler(async (req, res) => {
  const { filter, sort, page, limit, skip } = adminFilter(req.query);
  const [items, total, statusCounts] = await Promise.all([
    Appointment.find(filter).select('-meta').sort(sort).skip(skip).limit(limit).lean(),
    Appointment.countDocuments(filter),
    Appointment.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);
  return ApiResponse.ok(res, {
    items,
    pagination: buildPagination({ page, limit, total }),
    statusCounts: Object.fromEntries(statusCounts.map((s) => [s._id, s.count])),
  });
});

/** GET /admin/appointments/:id */
export const getAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id).populate('service', 'title slug').lean();
  if (!appointment) throw ApiError.notFound('Appointment not found');
  return ApiResponse.ok(res, appointment);
});

/** PATCH /admin/appointments/:id — status, notes, reschedule */
export const updateAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) throw ApiError.notFound('Appointment not found');

  const { preferredDate, service: serviceId, ...rest } = req.body;
  appointment.set(rest);
  if (preferredDate) appointment.preferredDate = dateOnlyToUTC(preferredDate);
  if (serviceId !== undefined) {
    const service = serviceId ? await Service.findById(serviceId).select('title').lean() : null;
    if (serviceId && !service) throw ApiError.badRequest('Service not found');
    appointment.service = service?._id || null;
    if (service) appointment.serviceName = service.title;
  }
  await appointment.save();
  return ApiResponse.ok(res, appointment, 'Appointment updated');
});

/** PATCH /admin/appointments/bulk-status { ids, status } */
export const bulkUpdateStatus = asyncHandler(async (req, res) => {
  const result = await Appointment.updateMany({ _id: { $in: req.body.ids } }, { $set: { status: req.body.status } });
  return ApiResponse.ok(res, { modifiedCount: result.modifiedCount }, `${result.modifiedCount} appointment(s) updated`);
});

/** DELETE /admin/appointments/:id */
export const deleteAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findByIdAndDelete(req.params.id);
  if (!appointment) throw ApiError.notFound('Appointment not found');
  return ApiResponse.ok(res, { id: appointment._id }, 'Appointment deleted');
});

/** POST /admin/appointments/bulk-delete */
export const bulkDeleteAppointments = asyncHandler(async (req, res) => {
  const result = await Appointment.deleteMany({ _id: { $in: req.body.ids } });
  return ApiResponse.ok(res, { deletedCount: result.deletedCount }, `${result.deletedCount} appointment(s) deleted`);
});

/** GET /admin/appointments/export — CSV of the current filter (max 10k rows) */
export const exportAppointments = asyncHandler(async (req, res) => {
  const { filter, sort } = adminFilter(req.query);
  const rows = await Appointment.find(filter).sort(sort).limit(10000).lean();
  const csv = toCsv(
    [
      { header: 'Name', value: (r) => r.name },
      { header: 'Phone', value: (r) => r.phone },
      { header: 'Email', value: (r) => r.email },
      { header: 'Service', value: (r) => r.serviceName },
      { header: 'Preferred Date', value: (r) => r.preferredDate?.toISOString().slice(0, 10) },
      { header: 'Preferred Time', value: (r) => r.preferredTime },
      { header: 'Status', value: (r) => r.status },
      { header: 'Message', value: (r) => r.message },
      { header: 'Admin Notes', value: (r) => r.adminNotes },
      { header: 'Submitted At', value: (r) => r.createdAt },
    ],
    rows
  );
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="appointments-${todayInShopTz()}.csv"`);
  return res.send(csv);
});
