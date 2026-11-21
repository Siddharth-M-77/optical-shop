'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Send, CheckCircle2 } from 'lucide-react';
import { submitEnquiry } from '@/lib/client-api';

export default function ContactForm({ source = 'contact-form' }) {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await submitEnquiry({ ...data, source });
      toast.success('Your message has been sent! Our store will contact you shortly.');
      setSubmitted(true);
      reset();
    } catch (err) {
      toast.error(err.message || 'Failed to send message. Please call our store directly.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-2xl p-8 text-center">
        <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-green-900 mb-1">Message Sent Successfully!</h3>
        <p className="text-xs text-green-700 mb-4">
          We appreciate you getting in touch. An optometrist or store representative will call you back shortly.
        </p>
        <button
          onClick={() => setSubmitted(false)}
          className="text-xs text-green-800 font-semibold underline underline-offset-2"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-xs font-semibold text-neutral-700 mb-1">
          Your Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          placeholder="Full Name"
          {...register('name', { required: 'Name is required' })}
          className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
        />
        {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
      </div>

      <div>
        <label className="block text-xs font-semibold text-neutral-700 mb-1">
          Phone Number <span className="text-red-500">*</span>
        </label>
        <input
          type="tel"
          placeholder="10-digit mobile number"
          {...register('phone', {
            required: 'Phone number is required',
            pattern: {
              value: /^[6-9]\d{9}$/,
              message: 'Enter a valid 10-digit Indian phone number',
            },
          })}
          className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
        />
        {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone.message}</p>}
      </div>

      <div>
        <label className="block text-xs font-semibold text-neutral-700 mb-1">
          Message / Requirement <span className="text-red-500">*</span>
        </label>
        <textarea
          rows={4}
          placeholder="Tell us what you are looking for (e.g. frame availability, lens replacement, eye exam)..."
          {...register('message', { required: 'Message is required' })}
          className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
        />
        {errors.message && <p className="text-xs text-red-500 mt-1">{errors.message.message}</p>}
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 bg-neutral-900 hover:bg-neutral-800 text-white font-semibold text-sm rounded-xl shadow transition-all flex items-center justify-center gap-2 disabled:opacity-50"
      >
        <Send className="w-4 h-4" />
        <span>{loading ? 'Sending...' : 'Send Message'}</span>
      </button>
    </form>
  );
}
