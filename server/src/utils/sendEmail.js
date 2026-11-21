import nodemailer from 'nodemailer';
import env from '../config/env.js';
import logger from './logger.js';

let transporter = null;

const getTransporter = () => {
  if (!env.SMTP_HOST) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
    });
  }
  return transporter;
};

/**
 * Sends an email. When SMTP is not configured the email is logged instead,
 * so development and seed flows never fail because of missing mail settings.
 */
const sendEmail = async ({ to, subject, html, text, replyTo }) => {
  const tx = getTransporter();
  if (!tx) {
    logger.info(`[email disabled] To: ${to} | Subject: ${subject}`);
    if (env.isDev && text) logger.debug(text);
    return { skipped: true };
  }
  const info = await tx.sendMail({ from: env.MAIL_FROM, to, subject, html, text, replyTo });
  logger.info(`Email sent to ${to}: ${info.messageId}`);
  return info;
};

export default sendEmail;
