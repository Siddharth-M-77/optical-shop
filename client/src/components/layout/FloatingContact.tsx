import { Phone } from 'lucide-react';
import TrackedLink from '@/components/common/TrackedLink';
import WhatsAppIcon from '@/components/common/WhatsAppIcon';

/**
 * Sticky Call / WhatsApp bar on phones and a WhatsApp button on larger screens.
 * The footer reserves space for both, so nothing ends up hidden behind them.
 */
export default function FloatingContact() {
  return (
    <>
      <TrackedLink
        kind="whatsapp"
        location="floating_button"
        className="fixed bottom-6 right-6 z-30 hidden min-h-14 items-center gap-2 rounded-full bg-[#25D366] px-5 font-semibold text-ink shadow-lift transition-transform hover:scale-105 md:inline-flex"
      >
        <WhatsAppIcon className="h-6 w-6" />
        WhatsApp
      </TrackedLink>

      <nav
        aria-label="Call ya WhatsApp"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-coal pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <div className="grid h-16 grid-cols-2 gap-2 p-2">
          <TrackedLink kind="call" location="sticky_bar" className="flex items-center justify-center gap-2 rounded-xl bg-gold-300 font-semibold text-ink">
            <Phone className="h-5 w-5" aria-hidden="true" />
            Call
          </TrackedLink>
          <TrackedLink kind="whatsapp" location="sticky_bar" className="flex items-center justify-center gap-2 rounded-xl bg-[#25D366] font-semibold text-ink">
            <WhatsAppIcon className="h-5 w-5" />
            WhatsApp
          </TrackedLink>
        </div>
      </nav>
    </>
  );
}
