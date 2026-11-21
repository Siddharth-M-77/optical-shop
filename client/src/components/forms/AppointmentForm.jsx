'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Calendar, Clock, User, Phone, Mail, Sparkles, CheckCircle2 } from 'lucide-react';
import { submitAppointment } from '@/lib/client-api';
import { trackEvent } from '@/lib/analytics';

const TIME_SLOTS = [
  '10:30 AM - 11:30 AM',
  '11:30 AM - 12:30 PM',
  '12:30 PM - 01:30 PM',
  '02:30 PM - 03:30 PM',
  '03:30 PM - 04:30 PM',
  '04:30 PM - 05:30 PM',
  '05:30 PM - 06:30 PM',
  '06:30 PM - 07:30 PM',
  '07:30 PM - 08:30 PM',
];

export default function AppointmentForm({ services: allServices = [] }) {
  // Only services that can be booked online; the API expects the service _id
  const services = allServices.filter((s) => s?._id && s.isBookable !== false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      service: services[0]?._id || '',
      preferredTime: TIME_SLOTS[0],
    },
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await submitAppointment({ ...data, service: data.service || undefined });
      trackEvent('appointment_submit', { service: services.find((s) => s._id === data.service)?.title || 'General eye test' });
      toast.success('Appointment request submitted! We will call you shortly to confirm.');
      setSubmitted(true);
      reset();
    } catch (err) {
      toast.error(err.message || 'Could not submit appointment. Please call our store directly.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-2xl p-8 text-center max-w-lg mx-auto">
        <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-green-900 mb-2">Appointment Request Received!</h3>
        <p className="text-sm text-green-700 leading-relaxed mb-6">
          Thank you! Our optical team has received your eye test request and will call you to confirm your exact appointment slot.
        </p>
        <button
          onClick={() => setSubmitted(false)}
          className="bg-green-700 hover:bg-green-800 text-white font-semibold text-xs px-5 py-2.5 rounded-xl transition-all"
        >
          Book Another Appointment
        </button>
      </div>
    );
  }

  // Get tomorrow's date formatted as YYYY-MM-DD for the min date
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 bg-white p-6 sm:p-8 rounded-2xl border border-neutral-200 shadow-sm max-w-xl mx-auto">
      <div className="border-b border-neutral-100 pb-4 mb-2">
        <h3 className="text-lg sm:text-xl font-bold text-neutral-900 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-primary" />
          <span>Book an In-Store Eye Test</span>
        </h3>
        <p className="text-xs text-neutral-500 mt-1">
          Book a slot for a computerised eye test & frame consultation.
        </p>
      </div>

      {/* Name */}
      <div>
        <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
          Full Name <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <User className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="e.g. Ramesh Kumar"
            {...register('name', { required: 'Name is required' })}
            className="w-full pl-10 pr-4 py-2.5 text-sm border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
        {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
      </div>

      {/* Phone & Email */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
            Phone Number <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Phone className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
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
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>
          {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
            Email (Optional)
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              placeholder="name@example.com"
              {...register('email')}
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>
        </div>
      </div>

      {/* Service picker */}
      <div>
        <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
          Select Service
        </label>
        <select
          {...register('service')}
          className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white cursor-pointer"
        >
          {services.map((s) => (
            <option key={s._id} value={s._id}>
              {s.title} {s.priceLabel ? `(${s.priceLabel})` : ''}
            </option>
          ))}
          {/* No specific service → saved as "Eye Test / Consultation" */}
          <option value="">General eye test / consultation</option>
        </select>
      </div>

      {/* Date & Time Slot */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
            Preferred Date <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            min={minDate}
            {...register('preferredDate', { required: 'Please select a date' })}
            className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white"
          />
          {errors.preferredDate && (
            <p className="text-xs text-red-500 mt-1">{errors.preferredDate.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
            Preferred Time Slot
          </label>
          <select
            {...register('preferredTime')}
            className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white cursor-pointer"
          >
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Message */}
      <div>
        <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
          Special Notes or Symptoms (Optional)
        </label>
        <textarea
          rows={2}
          placeholder="e.g. Experiencing digital eye strain or looking for bifocals..."
          {...register('message')}
          className="w-full px-3.5 py-2 text-sm border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3.5 bg-primary hover:bg-primary/95 text-white font-bold rounded-xl shadow-lg transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 text-sm sm:text-base flex items-center justify-center gap-2"
      >
        {loading ? (
          <span>Scheduling Appointment...</span>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            <span>Confirm Appointment</span>
          </>
        )}
      </button>

      <p className="text-[11px] text-neutral-400 text-center">
        * No upfront payment required. We will confirm your slot via phone or WhatsApp.
      </p>
    </form>
  );
}
