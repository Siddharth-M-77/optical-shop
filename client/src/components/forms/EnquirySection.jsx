import { Toaster } from 'sonner';
import ContactForm from './ContactForm';

/** Enquiry form block for the contact page (CMS only). */
export default function EnquirySection() {
  return (
    <section lang="en" className="pb-14 sm:pb-20">
      <Toaster position="top-right" richColors closeButton />
      <div className="container mx-auto">
        <div className="card max-w-3xl p-6 sm:p-8">
          <h2 className="mb-6 text-2xl font-medium">Send an enquiry</h2>
          <ContactForm source="contact-form" />
        </div>
      </div>
    </section>
  );
}
