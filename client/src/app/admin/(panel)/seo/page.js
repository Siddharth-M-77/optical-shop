'use client';

import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Loader2, Save, ExternalLink, CheckCircle2, Circle } from 'lucide-react';
import { api } from '@/lib/admin-api';
import { cn } from '@/lib/utils';
import { Field } from '@/components/admin/fields';
import { Card, PageHeader } from '@/components/admin/ui';

const SECTIONS = [
  {
    title: 'Google Analytics 4',
    description: 'Tracks visits plus these conversion events: whatsapp_click, call_click, appointment_submit, direction_click.',
    fields: [
      { name: 'googleAnalyticsId', label: 'GA4 Measurement ID', type: 'text', placeholder: 'G-XXXXXXXXXX', hint: 'GA4 → Admin → Data streams → your website' },
    ],
  },
  {
    title: 'Google Search Console & Bing',
    description: 'Paste the verification code (just the content="…" value, or the whole <meta> tag).',
    fields: [
      { name: 'googleSearchConsoleVerification', label: 'Google Search Console verification', type: 'text', span: 2, placeholder: '<meta name="google-site-verification" content="…" />' },
      { name: 'bingVerification', label: 'Bing Webmaster verification', type: 'text', span: 2, placeholder: 'msvalidate.01 code' },
      { name: 'indexNowEnabled', label: 'Notify search engines when I publish (IndexNow)', type: 'boolean', hint: 'Bing, Yandex & others get new/changed URLs instantly' },
    ],
  },
  {
    title: 'Default titles & descriptions',
    description: 'Tokens: {shopName} {area} {city} {state}',
    fields: [
      { name: 'defaultMetaTitle', label: 'Homepage / default title', type: 'text', span: 2 },
      { name: 'titleTemplate', label: 'Title template', type: 'text', hint: 'Must contain %s, e.g. "%s | {shopName}"' },
      { name: 'defaultMetaDescription', label: 'Default description', type: 'textarea', rows: 2, span: 2 },
      { name: 'defaultKeywords', label: 'Default keywords', type: 'tags', span: 2 },
    ],
  },
  {
    title: 'Indexing',
    fields: [
      { name: 'robots.allowIndexing', label: 'Allow search engines to index the website', type: 'boolean', hint: 'Turn off only for a staging copy. /admin and /api are always blocked.' },
    ],
  },
];

const ALLOWED = [
  'defaultMetaTitle', 'titleTemplate', 'defaultMetaDescription', 'defaultKeywords', 'ogImage', 'twitterHandle',
  'googleAnalyticsId', 'googleTagManagerId', 'googleSearchConsoleVerification', 'bingVerification', 'facebookPixelId',
  'indexNowEnabled', 'robots', 'customHeadScripts',
];

export default function SeoSettingsPage() {
  const [form, setForm] = useState(null);
  const [initial, setInitial] = useState('');
  const [saving, setSaving] = useState(false);
  const site = typeof window !== 'undefined' ? window.location.origin : '';

  useEffect(() => {
    api
      .get('/admin/seo')
      .then((s) => {
        const v = { indexNowEnabled: true, ...(s || {}) };
        setForm(v);
        setInitial(JSON.stringify(v));
      })
      .catch((e) => toast.error(e.message));
  }, []);

  const dirty = useMemo(() => form && JSON.stringify(form) !== initial, [form, initial]);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = Object.fromEntries(ALLOWED.filter((k) => form[k] !== undefined && form[k] !== null).map((k) => [k, form[k]]));
      const saved = await api.put('/admin/seo', payload);
      const next = { ...form, ...(saved || {}) };
      setForm(next);
      setInitial(JSON.stringify(next));
      toast.success('SEO settings saved');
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

  const checklist = [
    { done: !!form.googleAnalyticsId, text: 'Add your GA4 Measurement ID (above)' },
    {
      done: false,
      text: 'In GA4 → Admin → Events, mark whatsapp_click, call_click, appointment_submit and direction_click as Key events (conversions) once they have fired at least once',
    },
    { done: !!form.googleSearchConsoleVerification, text: 'Verify your site in Google Search Console (paste the code above)' },
    { done: false, text: `In Search Console → Sitemaps, submit ${site}/sitemap.xml once — Google re-reads it automatically after that`, link: 'https://search.google.com/search-console/sitemaps' },
  ];

  return (
    <form onSubmit={save} className="pb-24">
      <PageHeader title="SEO & analytics" subtitle="Search engines, Google Analytics and default titles." />

      <Card title="Setup checklist" className="mb-4">
        <ul className="space-y-2 text-sm">
          {checklist.map((c) => (
            <li key={c.text} className="flex items-start gap-2">
              {c.done ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0 text-neutral-300" />}
              <span className={cn(c.done && 'text-neutral-400 line-through')}>
                {c.text}
                {c.link && (
                  <a href={c.link} target="_blank" rel="noopener noreferrer" className="ml-1 inline-flex items-center gap-0.5 font-semibold text-primary hover:underline">
                    Open <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 rounded-xl bg-neutral-50 px-4 py-3 text-xs text-neutral-500">
          Note: Google retired its automatic sitemap “ping” in 2023, so there is no reliable way to push to Google on every publish. Submitting the
          sitemap once in Search Console is Google’s recommended method. IndexNow (below) instantly notifies Bing and others.
          {form.indexNowKey && (
            <>
              {' '}
              Your IndexNow key is served at{' '}
              <a href="/indexnow-key.txt" target="_blank" className="font-mono text-primary hover:underline">
                /indexnow-key.txt
              </a>
              .
            </>
          )}
        </p>
      </Card>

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
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-neutral-200 bg-white/90 backdrop-blur lg:left-64">
        <div className="admin-container flex items-center justify-between gap-4 py-3">
          <span className="text-xs text-neutral-500">{dirty ? 'You have unsaved changes' : 'All changes saved'}</span>
          <button type="submit" disabled={saving || !dirty} className="btn-primary px-6 py-2.5">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save
          </button>
        </div>
      </div>
    </form>
  );
}
