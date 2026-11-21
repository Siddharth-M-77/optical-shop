/**
 * Utility helpers
 */

/** Combine class names cleanly */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

/** Format currency as INR (₹) */
export function formatPrice(amount) {
  if (amount == null || isNaN(amount)) return '';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Converts a hex color (#0f4c81) to an RGB triplet ("15 76 129") for CSS variables */
export function hexToRgbTriplet(hex, defaultVal = '15 76 129') {
  if (!hex || typeof hex !== 'string') return defaultVal;
  const clean = hex.replace('#', '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return `${r} ${g} ${b}`;
  }
  if (clean.length === 6) {
    const r = parseInt(clean.substring(0, 2), 16);
    const g = parseInt(clean.substring(2, 4), 16);
    const b = parseInt(clean.substring(4, 6), 16);
    return `${r} ${g} ${b}`;
  }
  return defaultVal;
}

/** Clean phone number for tel: or wa.me/ links */
export function cleanPhoneNumber(phone) {
  if (!phone) return '';
  let cleaned = phone.replace(/[^0-9+]/g, '');
  if (!cleaned.startsWith('+') && cleaned.length === 10) {
    cleaned = '91' + cleaned;
  }
  return cleaned.replace('+', '');
}

/** Build WhatsApp chat link with optional prefilled text */
export function buildWhatsAppLink(phone, message = '') {
  const number = cleanPhoneNumber(phone);
  if (!number) return '#';
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${number}${encoded ? `?text=${encoded}` : ''}`;
}

/** Format date in Indian English e.g. "20 Nov 2026" */
export function formatDate(dateString) {
  if (!dateString) return '';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(dateString));
  } catch {
    return String(dateString);
  }
}

/** Truncate text */
export function truncate(str, max = 100) {
  if (!str || str.length <= max) return str;
  return str.slice(0, max) + '...';
}

/** "21:30" → "9:30 PM" */
export function formatTime(hhmm) {
  if (!hhmm || !/^\d{1,2}:\d{2}$/.test(hhmm)) return hhmm || '';
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}${m ? `:${String(m).padStart(2, '0')}` : ''} ${suffix}`;
}

/**
 * Groups consecutive days with identical hours:
 * [{ label: 'Mon – Fri', hours: '10 AM – 9 PM' }, { label: 'Sun', hours: 'Closed' }]
 */
export function summariseOpeningHours(openingHours = []) {
  const order = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const days = order.map((d) => openingHours.find((o) => o.day === d)).filter(Boolean);
  const groups = [];
  days.forEach((d) => {
    const hours = d.isOpen === false ? 'Closed' : `${formatTime(d.open)} – ${formatTime(d.close)}`;
    const last = groups[groups.length - 1];
    if (last && last.hours === hours) last.days.push(d.day);
    else groups.push({ hours, days: [d.day] });
  });
  return groups.map((g) => ({
    label: g.days.length > 1 ? `${g.days[0].slice(0, 3)} – ${g.days[g.days.length - 1].slice(0, 3)}` : g.days[0].slice(0, 3),
    hours: g.hours,
  }));
}
