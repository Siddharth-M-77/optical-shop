'use client';

import { MessageCircle } from 'lucide-react';
import { buildWhatsAppLink } from '@/lib/utils';
import { trackLeadClick } from '@/lib/client-api';

export default function WhatsAppButton({ product, settings }) {
  const whatsappNumber = settings?.whatsapp;
  if (!whatsappNumber) return null;

  const handleClick = (e) => {
    // Build the message at click time so the URL is correct (window is unavailable during SSR)
    const message = `Hello ${settings?.shopName || 'Optical Shop'}, I am interested in:\n\n*${product.name}*\nPrice: ₹${
      product.salePrice || product.price
    }\nSKU: ${product.sku || 'N/A'}\nLink: ${window.location.href}\n\nIs this in stock and available for trial?`;
    e.currentTarget.href = buildWhatsAppLink(whatsappNumber, message);

    trackLeadClick('whatsapp-click', {
      productId: product._id,
      phone: whatsappNumber,
      message: `Product detail WhatsApp enquiry: ${product.name}`,
    });
  };

  return (
    <a
      href={buildWhatsAppLink(whatsappNumber, `Hi, I am interested in ${product.name}`)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      className="btn w-full bg-ink py-4 text-white hover:bg-[#25D366] hover:shadow-[0_12px_40px_-12px_rgba(37,211,102,.7)]"
    >
      <MessageCircle className="h-5 w-5" />
      Enquire on WhatsApp
    </a>
  );
}
