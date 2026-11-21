import { z } from 'zod';
import { APPOINTMENT_STATUS, ENQUIRY_SOURCES, ENQUIRY_STATUS } from '../config/constants.js';
import { todayInShopTz } from '../utils/helpers.js';
import { nullableObjectId, objectId, optionalEmail, optionalPhone, optionalText, phone } from './common.js';

const dateOnly = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format');

// Hidden "website" field: humans leave it empty, bots usually fill it in
const honeypot = z.string().max(200).optional();

export const createAppointmentSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(100),
  phone,
  email: optionalEmail,
  service: z.preprocess((v) => (v === '' ? undefined : v), objectId.optional()),
  preferredDate: dateOnly.refine((d) => d >= todayInShopTz(), 'Please choose today or a future date'),
  preferredTime: optionalText(40),
  message: optionalText(1000),
  pageUrl: optionalText(500),
  website: honeypot,
});

export const updateAppointmentSchema = z.object({
  status: z.enum(APPOINTMENT_STATUS).optional(),
  adminNotes: optionalText(2000),
  preferredDate: dateOnly.optional(),
  preferredTime: optionalText(40),
  service: nullableObjectId.optional(),
});

export const createEnquirySchema = z
  .object({
    name: optionalText(100),
    phone: optionalPhone,
    email: optionalEmail,
    message: optionalText(2000),
    source: z.enum(ENQUIRY_SOURCES).default('contact-form'),
    product: z.preprocess((v) => (v === '' ? undefined : v), objectId.optional()),
    pageUrl: optionalText(500),
    website: honeypot,
  })
  .superRefine((d, ctx) => {
    // Forms must include contact details; click-tracking events need nothing
    const isForm = d.source === 'contact-form' || d.source === 'product-enquiry';
    if (isForm && !d.name) ctx.addIssue({ code: 'custom', path: ['name'], message: 'Please enter your name' });
    if (isForm && !d.phone) ctx.addIssue({ code: 'custom', path: ['phone'], message: 'Please enter your phone number' });
  });

export const updateEnquirySchema = z.object({
  status: z.enum(ENQUIRY_STATUS).optional(),
  adminNotes: optionalText(2000),
});

export const bulkStatusSchema = (statuses) =>
  z.object({
    ids: z.array(objectId).min(1).max(500),
    status: z.enum(statuses),
  });
