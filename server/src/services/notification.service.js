import env from '../config/env.js';
import { SiteSettings } from '../models/index.js';
import { escapeHtml } from '../utils/helpers.js';
import logger from '../utils/logger.js';
import sendEmail from '../utils/sendEmail.js';
import { sendWhatsAppText } from './whatsapp.service.js';

/** Builds a simple, email-client-safe HTML table from label/value rows. */
const emailTemplate = (title, rows, ctaUrl, ctaLabel) => `
<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#111">
  <h2 style="color:#0f4c81;margin-bottom:16px">${escapeHtml(title)}</h2>
  <table style="width:100%;border-collapse:collapse">
    ${rows
      .filter(([, v]) => v)
      .map(
        ([label, value]) => `<tr>
          <td style="padding:8px;border-bottom:1px solid #eee;font-weight:bold;width:35%">${escapeHtml(label)}</td>
          <td style="padding:8px;border-bottom:1px solid #eee">${escapeHtml(value)}</td>
        </tr>`
      )
      .join('')}
  </table>
  ${ctaUrl ? `<p style="margin-top:24px"><a href="${ctaUrl}" style="background:#0f4c81;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none">${escapeHtml(ctaLabel)}</a></p>` : ''}
</div>`;

const recipient = async () => {
  if (env.ADMIN_NOTIFY_EMAIL) return env.ADMIN_NOTIFY_EMAIL;
  const settings = await SiteSettings.findOne({ key: 'site' }).select('email').lean();
  return settings?.email || null;
};

const formatDate = (date) =>
  new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(date));

/** Fire-and-forget notifications; failures are logged and never break the request. */
export const notifyNewAppointment = async (appointment) => {
  const rows = [
    ['Name', appointment.name],
    ['Phone', appointment.phone],
    ['Email', appointment.email],
    ['Service', appointment.serviceName],
    ['Preferred date', formatDate(appointment.preferredDate)],
    ['Preferred time', appointment.preferredTime],
    ['Message', appointment.message],
  ];
  const tasks = [];
  const to = await recipient();
  if (to) {
    tasks.push(
      sendEmail({
        to,
        subject: `New appointment: ${appointment.name} – ${formatDate(appointment.preferredDate)}`,
        html: emailTemplate('New Appointment Request', rows, `${env.CLIENT_URL}/admin/appointments/${appointment._id}`, 'Open in admin'),
        text: rows.map(([k, v]) => `${k}: ${v || '-'}`).join('\n'),
        replyTo: appointment.email || undefined,
      })
    );
  }
  tasks.push(
    sendWhatsAppText(
      `📅 New appointment\n${rows
        .filter(([, v]) => v)
        .map(([k, v]) => `${k}: ${v}`)
        .join('\n')}`
    )
  );
  const results = await Promise.allSettled(tasks);
  results.filter((r) => r.status === 'rejected').forEach((r) => logger.error(`Appointment notification failed: ${r.reason?.message}`));
};

export const notifyNewEnquiry = async (enquiry) => {
  // WhatsApp/call click events are tracked silently — no notification spam
  if (['whatsapp-click', 'call-click'].includes(enquiry.source)) return;
  const rows = [
    ['Name', enquiry.name],
    ['Phone', enquiry.phone],
    ['Email', enquiry.email],
    ['Source', enquiry.source],
    ['Product', enquiry.productName],
    ['Page', enquiry.pageUrl],
    ['Message', enquiry.message],
  ];
  const tasks = [];
  const to = await recipient();
  if (to) {
    tasks.push(
      sendEmail({
        to,
        subject: `New enquiry from ${enquiry.name || enquiry.phone}`,
        html: emailTemplate('New Enquiry', rows, `${env.CLIENT_URL}/admin/enquiries/${enquiry._id}`, 'Open in admin'),
        text: rows.map(([k, v]) => `${k}: ${v || '-'}`).join('\n'),
        replyTo: enquiry.email || undefined,
      })
    );
  }
  tasks.push(
    sendWhatsAppText(
      `💬 New enquiry\n${rows
        .filter(([, v]) => v)
        .map(([k, v]) => `${k}: ${v}`)
        .join('\n')}`
    )
  );
  const results = await Promise.allSettled(tasks);
  results.filter((r) => r.status === 'rejected').forEach((r) => logger.error(`Enquiry notification failed: ${r.reason?.message}`));
};

export const sendPasswordResetEmail = async (admin, rawToken) => {
  const url = `${env.CLIENT_URL}/admin/reset-password?token=${rawToken}`;
  await sendEmail({
    to: admin.email,
    subject: 'Reset your admin password',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto">
        <h2 style="color:#0f4c81">Password reset</h2>
        <p>Hi ${escapeHtml(admin.name)},</p>
        <p>We received a request to reset your password. This link expires in 30 minutes.</p>
        <p><a href="${url}" style="background:#0f4c81;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none">Reset password</a></p>
        <p style="color:#666;font-size:13px">If you did not request this, you can ignore this email.</p>
      </div>`,
    text: `Reset your password (valid 30 minutes): ${url}`,
  });
};
