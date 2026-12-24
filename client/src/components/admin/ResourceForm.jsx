'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ArrowLeft, Loader2, Save, Trash2, ExternalLink } from 'lucide-react';
import { api } from '@/lib/admin-api';
import { cn } from '@/lib/utils';
import { Field, getIn, altProblem, withAutoAlt } from './fields';
import AreaQuality from './AreaQuality';
import { Card, PageHeader } from './ui';

/** Section titles that render in the right-hand sidebar on wide screens (override with `side: true/false`). */
const SIDE_SECTION = /^(Visibility|Publishing|Image|Logo|Cover image|Photo \(optional\)|SEO \(Google\))$/;

/** Top-level keys this form is allowed to send (derived from the configured fields). */
const fieldRoots = (sections) => [...new Set(sections.flatMap((s) => s.fields.map((f) => f.name.split('.')[0])))];

/** Relation fields arrive populated ({ _id, name }) — the API expects plain ids. */
const relationNames = (sections) => sections.flatMap((s) => s.fields.filter((f) => f.type === 'relation').map((f) => f.name));

function buildPayload(form, sections) {
  const roots = fieldRoots(sections);
  const payload = {};
  roots.forEach((k) => {
    if (form[k] !== undefined) payload[k] = form[k];
  });
  relationNames(sections).forEach((name) => {
    const v = payload[name];
    if (v && typeof v === 'object') payload[name] = v._id;
    if (v === '') payload[name] = null;
  });
  // Strip derived fields the API doesn't accept on nested objects
  if (Array.isArray(payload.specifications)) payload.specifications = payload.specifications.filter((s) => s.key?.trim() && s.value?.trim());
  if (Array.isArray(payload.colorVariants)) payload.colorVariants = payload.colorVariants.filter((c) => c.name?.trim());
  return payload;
}

export default function ResourceForm({ rkey, config, id }) {
  const router = useRouter();
  const isNew = id === 'new';
  const [form, setForm] = useState(isNew ? { ...(config.defaults || {}) } : null);
  const [initial, setInitial] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isNew) {
      setInitial(JSON.stringify(config.defaults || {}));
      return;
    }
    api
      .get(`${config.endpoint}/${id}`)
      .then((doc) => {
        setForm(doc);
        setInitial(JSON.stringify(doc));
      })
      .catch((e) => {
        toast.error(e.message);
        router.push(`/admin/${rkey}`);
      });
  }, [id, isNew, config.endpoint, config.defaults, rkey, router]);

  const dirty = useMemo(() => form && initial !== null && JSON.stringify(form) !== initial, [form, initial]);

  // Warn before leaving with unsaved changes
  useEffect(() => {
    const onBeforeUnload = (e) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  const save = async (e) => {
    e?.preventDefault();
    const data = config.sections.flatMap((s) => s.fields).reduce(withAutoAlt, form);
    if (data !== form) setForm(data);
    // Block save when any image has a filename / too-short alt text
    for (const sec of config.sections) {
      for (const f of sec.fields) {
        const v = getIn(data, f.name);
        const imgs = f.type === 'image' ? [v] : f.type === 'images' ? v || [] : [];
        const bad = imgs.map(altProblem).find(Boolean);
        if (bad) {
          setError(`${f.label}: ${bad}`);
          toast.error(bad);
          return;
        }
      }
    }
    setSaving(true);
    setError('');
    try {
      const payload = buildPayload(data, config.sections);
      const saved = isNew ? await api.post(config.endpoint, payload) : await api.patch(`${config.endpoint}/${id}`, payload);
      toast.success(`${config.singular} ${isNew ? 'created' : 'saved'}`);
      if (isNew) {
        setInitial(JSON.stringify(data)); // avoid the unsaved-changes prompt on redirect
        router.replace(`/admin/${rkey}/${saved?._id || ''}`);
      } else {
        // Re-fetch so populated relations (brand/category names) are fresh
        const fresh = await api.get(`${config.endpoint}/${id}`);
        setForm(fresh);
        setInitial(JSON.stringify(fresh));
      }
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!window.confirm(`Delete this ${config.singular.toLowerCase()}? This cannot be undone.`)) return;
    try {
      await api.del(`${config.endpoint}/${id}`);
      setInitial(JSON.stringify(form));
      toast.success(`${config.singular} deleted`);
      router.push(`/admin/${rkey}`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (!form) {
    return (
      <div className="flex items-center justify-center py-32 text-neutral-400">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  // Settings-like sections go to the right-hand sidebar on wide screens
  const isSide = (s) => s.side ?? SIDE_SECTION.test(s.title);
  const mainSections = config.sections.filter((s) => !isSide(s));
  const sideSections = config.sections.filter(isSide);

  const renderSection = (section, narrow) => (
    <Card key={section.title} title={section.title} description={section.description}>
      <div className={cn('grid grid-cols-1 gap-4', !narrow && 'md:grid-cols-2 2xl:gap-5')}>
        {section.fields.map((field) => (
          <div key={field.name} className={cn(!narrow && field.span === 2 && 'md:col-span-2')}>
            <Field field={field} form={form} setForm={setForm} />
          </div>
        ))}
      </div>
    </Card>
  );

  const title = isNew ? `New ${config.singular.toLowerCase()}` : getIn(form, config.titleKey) || config.singular;
  const publicUrl = !isNew && config.publicPath && form.slug ? config.publicPath(form) : null;

  return (
    <form onSubmit={save} className="pb-24">
      <PageHeader
        back={
          <Link href={`/admin/${rkey}`} className="mb-2 inline-flex items-center gap-1 text-xs font-medium text-neutral-500 hover:text-ink">
            <ArrowLeft className="h-3.5 w-3.5" /> {config.label}
          </Link>
        }
        title={title}
        action={
          <>
            {publicUrl && (
              <a href={publicUrl} target="_blank" rel="noopener noreferrer" className="btn-outline px-4 py-2.5">
                <ExternalLink className="h-4 w-4" /> View
              </a>
            )}
            {!isNew && (
              <button type="button" onClick={remove} className="btn border border-red-200 bg-white px-4 py-2.5 text-red-600 hover:bg-red-50">
                <Trash2 className="h-4 w-4" /> Delete
              </button>
            )}
          </>
        }
      />

      {config.intro && <p className="mb-4 rounded-xl border border-gold-200 bg-gold-50 px-4 py-3 text-sm text-gold-700">{config.intro}</p>}
      {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      {config.qualityCheck && <AreaQuality form={form} id={id} />}

      {/* Wide screens: content on the left, settings-type sections in a sticky sidebar */}
      <div className={cn('grid grid-cols-1 gap-4', sideSections.length > 0 && 'xl:grid-cols-[minmax(0,1fr)_360px] xl:items-start 2xl:grid-cols-[minmax(0,1fr)_400px]')}>
        <div className="min-w-0 space-y-4">{mainSections.map((s) => renderSection(s, false))}</div>
        {sideSections.length > 0 && <aside className="min-w-0 space-y-4 xl:sticky xl:top-6">{sideSections.map((s) => renderSection(s, true))}</aside>}
      </div>

      {/* Sticky save bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-neutral-200 bg-white/90 backdrop-blur lg:left-64">
        <div className="admin-container flex items-center justify-between gap-4 py-3">
          <span className="text-xs text-neutral-500">{dirty ? 'You have unsaved changes' : isNew ? '' : 'All changes saved'}</span>
          <button type="submit" disabled={saving || (!dirty && !isNew)} className="btn-primary px-6 py-2.5">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {isNew ? `Create ${config.singular.toLowerCase()}` : 'Save changes'}
          </button>
        </div>
      </div>
    </form>
  );
}
