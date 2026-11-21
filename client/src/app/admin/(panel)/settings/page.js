'use client';

import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Loader2, Save } from 'lucide-react';
import { api } from '@/lib/admin-api';
import { cn } from '@/lib/utils';
import { Field, Label } from '@/components/admin/fields';
import { Card, PageHeader } from '@/components/admin/ui';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const SECTIONS = [
  {
    title: 'Shop details',
    fields: [
      { name: 'shopName', label: 'Shop name', type: 'text', required: true },
      { name: 'tagline', label: 'Tagline', type: 'text' },
      { name: 'phone', label: 'Phone', type: 'text', placeholder: '+91 98765 43210' },
      { name: 'whatsapp', label: 'WhatsApp number', type: 'text', placeholder: '+91 98765 43210' },
      { name: 'alternatePhone', label: 'Alternate phone', type: 'text' },
      { name: 'email', label: 'Email', type: 'email' },
      { name: 'legalName', label: 'Registered / legal name', type: 'text' },
      { name: 'whatsappDefaultMessage', label: 'Default WhatsApp message', type: 'text', span: 2 },
    ],
  },
  {
    title: 'हिंदी (Hindi)',
    description: 'Used on Hindi pages (/hi/…) and in Hindi meta titles like "चश्मे की दुकान बघौली".',
    fields: [
      { name: 'hiShopName', label: 'Shop name in Hindi', type: 'text', placeholder: 'मद्धेशिया चश्मा घर' },
      { name: 'hiLocality', label: 'Area / city in Hindi', type: 'text', placeholder: 'बघौली, खलीलाबाद' },
    ],
  },
  {
    title: 'Address & map',
    description: 'Shown in the footer, contact page and Google search results.',
    fields: [
      { name: 'address.streetAddress', label: 'Street address', type: 'text', span: 2 },
      { name: 'address.area', label: 'Area / locality', type: 'text' },
      { name: 'address.city', label: 'City', type: 'text' },
      { name: 'address.state', label: 'State', type: 'text' },
      { name: 'address.postalCode', label: 'PIN code', type: 'text' },
      {
        name: 'googleMapEmbed',
        label: 'Google Maps embed',
        type: 'textarea',
        rows: 2,
        span: 2,
        hint: 'Google Maps → Share → Embed a map → copy the HTML and paste it here.',
      },
      { name: 'googleMapLink', label: 'Google Maps link (directions)', type: 'url', span: 2 },
      { name: 'geo.lat', label: 'Latitude', type: 'number' },
      { name: 'geo.lng', label: 'Longitude', type: 'number' },
    ],
  },
  {
    title: 'Logo',
    fields: [
      { name: 'logo', label: 'Logo', type: 'image', folder: 'seed', altFrom: 'shopName', hint: 'Wide logo for the header' },
      { name: 'favicon', label: 'Icon (favicon)', type: 'image', folder: 'seed', altFrom: 'shopName', hint: 'Square image' },
    ],
  },
  {
    title: 'Announcement bar',
    description: 'The thin strip at the very top of the website.',
    fields: [
      { name: 'announcementBar.text', label: 'Text', type: 'text', span: 2 },
      { name: 'announcementBar.link', label: 'Link', type: 'text', placeholder: '/book-appointment' },
      { name: 'announcementBar.isActive', label: 'Show announcement bar', type: 'boolean' },
    ],
  },
  {
    title: 'Social & reviews',
    fields: [
      { name: 'social.instagram', label: 'Instagram', type: 'url', placeholder: 'https://instagram.com/…' },
      { name: 'social.facebook', label: 'Facebook', type: 'url', placeholder: 'https://facebook.com/…' },
      { name: 'social.youtube', label: 'YouTube', type: 'url' },
      { name: 'gbpReviewLink', label: 'Google review link', type: 'url', hint: 'Customers use this to leave a review' },
      { name: 'gbpProfileLink', label: 'Google Business profile link', type: 'url', span: 2 },
    ],
  },
  {
    title: 'Footer',
    fields: [{ name: 'footerText', label: 'Footer text', type: 'textarea', rows: 2, span: 2 }],
  },
];

const ALLOWED = [
  'shopName', 'legalName', 'tagline', 'hiShopName', 'hiLocality', 'logo', 'logoDark', 'favicon', 'phone', 'alternatePhone', 'whatsapp', 'email', 'address',
  'googleMapEmbed', 'googleMapLink', 'geo', 'openingHours', 'priceRange', 'currency', 'social', 'gbpReviewLink', 'gbpProfileLink',
  'theme', 'footerText', 'announcementBar', 'whatsappDefaultMessage',
];

function Hours({ value, onChange }) {
  const byDay = Object.fromEntries((value || []).map((d) => [d.day, d]));
  const rows = DAYS.map((day) => byDay[day] || { day, isOpen: true, open: '10:00', close: '21:00' });
  const set = (day, patch) => onChange(rows.map((r) => (r.day === day ? { ...r, ...patch } : r)));
  const inputCls = 'rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-sm focus:border-ink focus:outline-none disabled:opacity-40';

  return (
    <div className="divide-y divide-neutral-100">
      {rows.map((r) => (
        <div key={r.day} className="flex flex-wrap items-center gap-3 py-2.5">
          <span className="w-28 text-sm font-medium text-ink">{r.day}</span>
          <button
            type="button"
            onClick={() => set(r.day, { isOpen: !r.isOpen })}
            className={cn(
              'rounded-full px-3 py-1 text-xs font-semibold',
              r.isOpen ? 'bg-emerald-50 text-emerald-700' : 'bg-neutral-100 text-neutral-500'
            )}
          >
            {r.isOpen ? 'Open' : 'Closed'}
          </button>
          <input type="time" value={r.open} disabled={!r.isOpen} onChange={(e) => set(r.day, { open: e.target.value })} className={inputCls} />
          <span className="text-xs text-neutral-400">to</span>
          <input type="time" value={r.close} disabled={!r.isOpen} onChange={(e) => set(r.day, { close: e.target.value })} className={inputCls} />
        </div>
      ))}
    </div>
  );
}

export default function SettingsPage() {
  const [form, setForm] = useState(null);
  const [initial, setInitial] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get('/admin/settings')
      .then((s) => {
        setForm(s || {});
        setInitial(JSON.stringify(s || {}));
      })
      .catch((e) => toast.error(e.message));
  }, []);

  const dirty = useMemo(() => form && JSON.stringify(form) !== initial, [form, initial]);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = Object.fromEntries(ALLOWED.filter((k) => form[k] !== undefined).map((k) => [k, form[k]]));
      const saved = await api.put('/admin/settings', payload);
      const next = saved || form;
      setForm(next);
      setInitial(JSON.stringify(next));
      toast.success('Settings saved — the website updates in a few seconds');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!form) {
    return (
      <div className="flex justify-center py-32 text-neutral-400">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  return (
    <form onSubmit={save} className="pb-24">
      <PageHeader title="Shop settings" subtitle="Your shop's details as shown across the website." />
      <div className="gap-4 space-y-4 xl:columns-2 xl:space-y-0 [&>*]:mb-4 [&>*]:break-inside-avoid">
        {SECTIONS.map((section) => (
          <Card key={section.title} title={section.title} description={section.description}>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {section.fields.map((field) => (
                <div key={field.name} className={cn(field.span === 2 && 'md:col-span-2')}>
                  <Field field={field} form={form} setForm={setForm} />
                </div>
              ))}
            </div>
          </Card>
        ))}

        <Card title="Opening hours">
          <Hours value={form.openingHours} onChange={(v) => setForm((f) => ({ ...f, openingHours: v }))} />
        </Card>

        <Card title="Brand colours" description="Used for buttons and highlights.">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              ['primaryColor', 'Primary'],
              ['secondaryColor', 'Secondary'],
              ['accentColor', 'Accent'],
            ].map(([k, label]) => (
              <Label key={k} label={label}>
                <span className="flex items-center gap-2">
                  <input
                    type="color"
                    value={form.theme?.[k] || '#0f4c81'}
                    onChange={(e) => setForm((f) => ({ ...f, theme: { ...(f.theme || {}), [k]: e.target.value } }))}
                    className="h-10 w-12 cursor-pointer rounded-lg border border-neutral-200 bg-white p-1"
                  />
                  <code className="text-xs text-neutral-500">{form.theme?.[k] || '—'}</code>
                </span>
              </Label>
            ))}
          </div>
        </Card>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-neutral-200 bg-white/90 backdrop-blur lg:left-64">
        <div className="admin-container flex items-center justify-between gap-4 py-3">
          <span className="text-xs text-neutral-500">{dirty ? 'You have unsaved changes' : 'All changes saved'}</span>
          <button type="submit" disabled={saving || !dirty} className="btn-primary px-6 py-2.5">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save settings
          </button>
        </div>
      </div>
    </form>
  );
}
