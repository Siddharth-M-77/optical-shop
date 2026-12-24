/** WhatsApp-style chat glyph (lucide has no brand icons). Decorative: pair it with visible text. */
export default function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M3 21l1.7-5A9 9 0 1 1 8 19.3L3 21z" />
      <path d="M9 9.2c0 3 2.8 5.8 5.8 5.8l1-1.6-2-1.1-.9.8a5 5 0 0 1-2-2l.8-.9-1.1-2L9 9.2z" fill="currentColor" stroke="none" />
    </svg>
  );
}
