import env from '../config/env.js';
import { Appointment, Blog, Enquiry, Product } from '../models/index.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { dateOnlyToUTC, todayInShopTz } from '../utils/helpers.js';

const WEEKS = 8;
const DAY_MS = 86_400_000;

/** Returns the Monday (YYYY-MM-DD) of the week containing the given YYYY-MM-DD date. */
const mondayOf = (yyyyMmDd) => {
  const d = dateOnlyToUTC(yyyyMmDd);
  const offset = (d.getUTCDay() + 6) % 7;
  return new Date(d.getTime() - offset * DAY_MS).toISOString().slice(0, 10);
};

/** Converts [{ _id: 'YYYY-MM-DD', count }] into [{ week, count }] for the last `weeks` weeks. */
const buildWeeklySeries = (dailyCounts, today, weeks) => {
  const currentMonday = dateOnlyToUTC(mondayOf(today));
  const series = [];
  for (let i = weeks - 1; i >= 0; i -= 1) {
    series.push({ week: new Date(currentMonday.getTime() - i * 7 * DAY_MS).toISOString().slice(0, 10), count: 0 });
  }
  const index = new Map(series.map((s, i) => [s.week, i]));
  for (const { _id: day, count } of dailyCounts) {
    const i = index.get(mondayOf(day));
    if (i !== undefined) series[i].count += count;
  }
  return series;
};

/** GET /admin/dashboard — headline counts, recent leads and weekly appointment chart */
export const getDashboard = asyncHandler(async (_req, res) => {
  const today = dateOnlyToUTC(todayInShopTz());
  const since = new Date(Date.now() - WEEKS * 7 * 24 * 60 * 60 * 1000);

  const [
    totalProducts,
    activeProducts,
    appointmentsToday,
    pendingAppointments,
    newEnquiries,
    publishedBlogs,
    recentAppointments,
    recentEnquiries,
    weekly,
    enquiriesBySource,
  ] = await Promise.all([
    Product.countDocuments(),
    Product.countDocuments({ isActive: true }),
    Appointment.countDocuments({ preferredDate: today, status: { $ne: 'cancelled' } }),
    Appointment.countDocuments({ status: 'pending' }),
    Enquiry.countDocuments({ status: 'new', source: { $in: ['contact-form', 'product-enquiry'] } }),
    Blog.countDocuments({ status: 'published' }),
    Appointment.find().select('name phone serviceName preferredDate preferredTime status createdAt').sort({ createdAt: -1 }).limit(6).lean(),
    Enquiry.find({ source: { $in: ['contact-form', 'product-enquiry'] } })
      .select('name phone message source productName status createdAt')
      .sort({ createdAt: -1 })
      .limit(6)
      .lean(),
    Appointment.aggregate([
      { $match: { createdAt: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: env.APP_TIMEZONE } }, count: { $sum: 1 } } },
    ]),
    Enquiry.aggregate([{ $match: { createdAt: { $gte: since } } }, { $group: { _id: '$source', count: { $sum: 1 } } }]),
  ]);

  // Bucket daily counts (shop timezone) into Monday-starting weeks, zero-filling gaps
  const appointmentsPerWeek = buildWeeklySeries(weekly, todayInShopTz(), WEEKS);

  return ApiResponse.ok(res, {
    counts: { totalProducts, activeProducts, appointmentsToday, pendingAppointments, newEnquiries, publishedBlogs },
    recentAppointments,
    recentEnquiries,
    appointmentsPerWeek,
    enquiriesBySource: Object.fromEntries(enquiriesBySource.map((e) => [e._id, e.count])),
  });
});
