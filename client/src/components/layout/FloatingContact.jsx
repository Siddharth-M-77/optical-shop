'use client';

import { Phone, MessageCircle, Calendar } from 'lucide-react';
import Link from 'next/link';
import { cleanPhoneNumber, buildWhatsAppLink } from '@/lib/utils';
import { trackLeadClick } from '@/lib/client-api';

export default function FloatingContact({ settings }) {
  const phone = settings?.phone;
  const whatsapp = settings?.whatsapp;
  const defaultMsg =
    settings?.whatsappDefaultMessage || 'Hi, I would like to inquire about your eyewear and eye testing services.';

  const handleWhatsAppClick = () => {
    trackLeadClick('whatsapp-click', { phone: whatsapp, message: 'Floating WhatsApp CTA clicked' });
  };
  const handleCallClick = () => {
    trackLeadClick('call-click', { phone, message: 'Mobile Call CTA clicked' });
  };

  return (
    <>
      {/* Floating WhatsApp button (tablet/desktop) */}
      {whatsapp && (
        <a
          href={buildWhatsAppLink(whatsapp, defaultMsg)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleWhatsAppClick}
          className="group fixed bottom-6 right-6 z-40 hidden items-center rounded-full bg-[#25D366] p-4 text-white shadow-[0_12px_40px_-8px_rgba(37,211,102,.6)] transition-all duration-300 hover:scale-105 sm:flex"
          aria-label="Chat with us on WhatsApp"
        >
          <span className="absolute inset-0 animate-ping rounded-full bg-[#25D366] opacity-20 [animation-duration:2.5s]" />
          <MessageCircle className="relative h-6 w-6 fill-white" />
          <span className="relative max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold transition-all duration-500 group-hover:max-w-xs group-hover:pl-2">
            Chat with us
          </span>
        </a>
      )}

      {/* Mobile dock */}
      <div className="fixed inset-x-3 bottom-3 z-30 sm:hidden">
        <div className="grid grid-cols-3 overflow-hidden rounded-2xl border border-white/10 bg-ink/95 text-[11px] font-semibold text-white shadow-2xl backdrop-blur-xl">
          {phone ? (
            <a
              href={`tel:${cleanPhoneNumber(phone)}`}
              onClick={handleCallClick}
              className="flex flex-col items-center gap-1 py-2.5 active:bg-white/10"
            >
              <Phone className="h-4 w-4 text-gold-300" />
              Call
            </a>
          ) : (
            <span />
          )}
          <Link href="/book-appointment" className="flex flex-col items-center gap-1 bg-gold-300 py-2.5 text-ink">
            <Calendar className="h-4 w-4" />
            Book Test
          </Link>
          {whatsapp ? (
            <a
              href={buildWhatsAppLink(whatsapp, defaultMsg)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleWhatsAppClick}
              className="flex flex-col items-center gap-1 py-2.5 active:bg-white/10"
            >
              <MessageCircle className="h-4 w-4 text-[#25D366]" />
              WhatsApp
            </a>
          ) : (
            <span />
          )}
        </div>
      </div>
    </>
  );
}
