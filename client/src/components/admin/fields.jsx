'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { toast } from 'sonner';
import {
  Bold, Italic, Heading2, Heading3, List, ListOrdered, Link2, Undo2, ImagePlus, X, Plus, Trash2, Loader2, GripVertical, Star,
} from 'lucide-react';
import { api, uploadImages } from '@/lib/admin-api';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ helpers */

export const getIn = (obj, path) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
export const setIn = (obj, path, value) => {
  const keys = path.split('.');
  const out = Array.isArray(obj) ? [...obj] : { ...(obj || {}) };
  let cur = out;
  keys.forEach((k, i) => {
    if (i === keys.length - 1) cur[k] = value;
    else {
      cur[k] = { ...(cur[k] || {}) };
      cur = cur[k];
    }
  });
  return out;
};

/** Returns an error message when an image's alt text is a file name or too short, else null. */
export function altProblem(img) {
  if (!img?.url) return null;
  const alt = (img.alt || '').trim();
  if (alt.length < 5) return 'Alt text must be at least 5 characters — describe the photo';
  const base = (v = '') => String(v).split('?')[0].split('/').pop().replace(/\.[a-z0-9]{2,5}$/i, '').toLowerCase();
  const names = [img.url, img.publicId].filter(Boolean).map(base);
  const all = [...names, ...names.map((n) => n.replace(/-[0-9a-f]{8}$/, ''))];
  const a = alt.toLowerCase();
  if (/\.(webp|jpe?g|png|gif|avif|svg)$/i.test(a) || all.some((n) => n && (a === n || a === n.replace(/[-_]+/g, ' '))))
    return 'Alt text cannot be the file name — describe what the photo shows';
  return null;
}

/**
 * Fills in missing or too-short alt text from the caption and the field's altFallback(form).
 * Fields without altFallback are returned unchanged, so their description stays mandatory.
 */
export function withAutoAlt(form, field) {
  const img = getIn(form, field.name);
  if (field.type !== 'image' || !field.altFallback || !img?.url) return form;
  const own = (img.alt || '').trim();
  if (own.length >= 5) return form;
  const caption = (getIn(form, field.altFrom) || '').trim();
  const alt = caption.length >= 5 ? caption : field.altFallback(form, own || caption);
  return setIn(form, field.name, { ...img, alt: alt.slice(0, 200) });
}

const inputCls =
  'w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-neutral-400 transition focus:border-ink focus:outline-none focus:ring-4 focus:ring-ink/5';

export function Label({ label, required, hint, children, className }) {
  return (
    <label className={cn('block', className)}>
      <span className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-neutral-600">
        {label}
        {required && <span className="text-red-500">*</span>}
      </span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-neutral-400">{hint}</span>}
    </label>
  );
}

/* ------------------------------------------------------------------ basic inputs */

function TextInput({ value, onChange, field }) {
  return (
    <input
      type={field.inputType || 'text'}
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder={field.placeholder}
      className={inputCls}
    />
  );
}

function NumberInput({ value, onChange, field }) {
  return (
    <div className="relative">
      {field.prefix && (
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-neutral-400">
          {field.prefix}
        </span>
      )}
      <input
        type="number"
        inputMode="decimal"
        step={field.step || 'any'}
        min={field.min}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value === '' ? (field.nullable ? null : '') : Number(e.target.value))}
        placeholder={field.placeholder}
        className={cn(inputCls, field.prefix && 'pl-8')}
      />
    </div>
  );
}

function TextArea({ value, onChange, field }) {
  return (
    <textarea
      rows={field.rows || 3}
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder={field.placeholder}
      className={cn(inputCls, 'resize-y')}
    />
  );
}

function DateInput({ value, onChange }) {
  const v = value ? String(value).slice(0, 10) : '';
  return <input type="date" value={v} onChange={(e) => onChange(e.target.value || null)} className={inputCls} />;
}

function Select({ value, onChange, field }) {
  const options = field.options || [];
  return (
    <select
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value === '' ? (field.nullable ? null : '') : e.target.value)}
      className={cn(inputCls, 'cursor-pointer')}
    >
      {(field.nullable || field.placeholder) && <option value="">{field.placeholder || '— None —'}</option>}
      {options.map((o) => {
        const opt = typeof o === 'object' ? o : { value: o, label: String(o).replace(/-/g, ' ') };
        return (
          <option key={opt.value} value={opt.value} className="capitalize">
            {opt.label}
          </option>
        );
      })}
    </select>
  );
}

/** Select whose options come from another admin resource (e.g. categories). */
function RelationSelect({ value, onChange, field }) {
  const [options, setOptions] = useState([]);
  const id = value && typeof value === 'object' ? value._id : value;

  useEffect(() => {
    let alive = true;
    api
      .get(field.endpoint, { limit: 100, sort: field.sort || 'name' })
      .then((d) => alive && setOptions(d?.items || []))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [field.endpoint, field.sort]);

  return (
    <select
      value={id ?? ''}
      onChange={(e) => onChange(e.target.value || null)}
      className={cn(inputCls, 'cursor-pointer')}
    >
      <option value="">{field.placeholder || '— None —'}</option>
      {options.map((o) => (
        <option key={o._id} value={o._id}>
          {o.parent?.name ? `${o.parent.name} › ` : ''}
          {o[field.labelKey || 'name'] || o.title}
        </option>
      ))}
    </select>
  );
}

export function Toggle({ value, onChange, label, hint }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      className="flex w-full items-center justify-between gap-4 rounded-xl border border-neutral-200 bg-white px-4 py-3 text-left transition hover:border-neutral-300"
    >
      <span>
        <span className="block text-sm font-medium text-ink">{label}</span>
        {hint && <span className="block text-[11px] text-neutral-400">{hint}</span>}
      </span>
      <span className={cn('relative h-6 w-11 shrink-0 rounded-full transition-colors', value ? 'bg-emerald-500' : 'bg-neutral-300')}>
        <span
          className={cn(
            'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform',
            value ? 'translate-x-[22px]' : 'translate-x-0.5'
          )}
        />
      </span>
    </button>
  );
}

function Rating({ value, onChange }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" onClick={() => onChange(n)} aria-label={`${n} stars`}>
          <Star className={cn('h-6 w-6', n <= (value || 0) ? 'fill-amber-400 text-amber-400' : 'text-neutral-300')} />
        </button>
      ))}
    </div>
  );
}

function Tags({ value, onChange, field }) {
  const text = Array.isArray(value) ? value.join(', ') : value || '';
  return (
    <input
      type="text"
      defaultValue={text}
      onBlur={(e) =>
        onChange(
          e.target.value
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean)
        )
      }
      placeholder={field.placeholder || 'comma, separated, tags'}
      className={inputCls}
    />
  );
}

/* ------------------------------------------------------------------ rich text */

/** Lightweight WYSIWYG: contentEditable + a small toolbar. Output is sanitized server-side. */
function RichText({ value, onChange }) {
  const ref = useRef(null);
  const [html, setHtml] = useState(false);

  // Only push external value into the editor when it differs (keeps the caret stable)
  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== (value || '')) ref.current.innerHTML = value || '';
  }, [value, html]);

  const exec = (cmd, arg) => {
    ref.current?.focus();
    document.execCommand(cmd, false, arg);
    onChange(ref.current?.innerHTML || '');
  };

  const tools = [
    { icon: Bold, run: () => exec('bold'), label: 'Bold' },
    { icon: Italic, run: () => exec('italic'), label: 'Italic' },
    { icon: Heading2, run: () => exec('formatBlock', '<h2>'), label: 'Heading' },
    { icon: Heading3, run: () => exec('formatBlock', '<h3>'), label: 'Sub-heading' },
    { icon: List, run: () => exec('insertUnorderedList'), label: 'Bullet list' },
    { icon: ListOrdered, run: () => exec('insertOrderedList'), label: 'Numbered list' },
    {
      icon: Link2,
      run: () => {
        const url = window.prompt('Link URL (e.g. https://… or /contact)');
        if (url) exec('createLink', url);
      },
      label: 'Link',
    },
    { icon: Undo2, run: () => exec('undo'), label: 'Undo' },
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white focus-within:border-ink focus-within:ring-4 focus-within:ring-ink/5">
      <div className="flex flex-wrap items-center gap-0.5 border-b border-neutral-100 bg-neutral-50 px-2 py-1.5">
        {!html &&
          tools.map(({ icon: Icon, run, label }) => (
            <button
              key={label}
              type="button"
              title={label}
              onMouseDown={(e) => e.preventDefault()}
              onClick={run}
              className="rounded-lg p-1.5 text-neutral-600 hover:bg-white hover:text-ink"
            >
              <Icon className="h-4 w-4" />
            </button>
          ))}
        <button
          type="button"
          onClick={() => setHtml((v) => !v)}
          className="ml-auto rounded-lg px-2 py-1 text-[11px] font-semibold text-neutral-500 hover:bg-white hover:text-ink"
        >
          {html ? 'Visual editor' : 'HTML'}
        </button>
      </div>
      {html ? (
        <textarea
          rows={10}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          className="block w-full resize-y px-4 py-3 font-mono text-xs text-ink focus:outline-none"
        />
      ) : (
        <div
          ref={ref}
          contentEditable
          suppressContentEditableWarning
          onInput={(e) => onChange(e.currentTarget.innerHTML)}
          className="prose prose-sm prose-neutral min-h-[140px] max-w-none px-4 py-3 focus:outline-none prose-headings:font-heading prose-p:my-2"
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ images */

function Thumb({ img, onRemove, onAlt, main, autoAlt }) {
  // With autoAlt, a short description is completed on save, so it is not an error
  const problem = autoAlt && (img.alt || '').trim().length < 5 ? null : altProblem(img);
  return (
    <div className="group relative">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-neutral-100 ring-1 ring-neutral-200">
        <Image src={img.url} alt={img.alt || ''} fill sizes="160px" className="object-cover" />
        {main && (
          <span className="absolute left-1.5 top-1.5 rounded-full bg-ink/80 px-2 py-0.5 text-[10px] font-semibold text-white">
            Main
          </span>
        )}
        <button
          type="button"
          onClick={onRemove}
          className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-red-600 opacity-0 shadow transition group-hover:opacity-100 max-md:opacity-100"
          aria-label="Remove image"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      {onAlt && (
        <>
          <input
            value={img.alt || ''}
            onChange={(e) => onAlt(e.target.value)}
            placeholder={autoAlt ? 'Description (optional)' : 'Describe the photo (alt text)'}
            className={cn(
              'mt-1.5 w-full rounded-lg border px-2 py-1 text-[11px] focus:outline-none',
              problem ? 'border-red-300 bg-red-50 focus:border-red-500' : 'border-neutral-200 focus:border-ink'
            )}
          />
          {problem && <span className="mt-1 block text-[10px] leading-tight text-red-600">{problem}</span>}
        </>
      )}
    </div>
  );
}

function useUploader(folder, altBase, describe = false) {
  const [busy, setBusy] = useState(false);
  const upload = async (files) => {
    if (!files?.length) return [];
    setBusy(true);
    try {
      const imgs = await uploadImages(files, { folder, alt: altBase, describe, onNotice: (msg) => toast.warning(msg) });
      toast.success(`${imgs.length} image${imgs.length > 1 ? 's' : ''} uploaded`);
      return imgs.map(({ aiAlt, ...i }) => ({ ...i, alt: aiAlt || (altBase && altBase.length >= 5 ? altBase : '') }));
    } catch (e) {
      toast.error(e.message);
      return [];
    } finally {
      setBusy(false);
    }
  };
  return { busy, upload };
}

function UploadButton({ busy, multiple, onFiles, compact }) {
  const input = useRef(null);
  return (
    <>
      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={busy}
        className={cn(
          'flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-50 text-neutral-500 transition hover:border-ink hover:text-ink disabled:opacity-60',
          compact ? 'aspect-square' : 'h-36 w-full'
        )}
      >
        {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
        <span className="text-[11px] font-semibold">{busy ? 'Uploading…' : multiple ? 'Add images' : 'Upload image'}</span>
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple={multiple}
        hidden
        onChange={(e) => {
          onFiles(e.target.files);
          e.target.value = '';
        }}
      />
    </>
  );
}

function SingleImage({ value, onChange, field, form }) {
  const { busy, upload } = useUploader(field.folder, getIn(form, field.altFrom || 'name') || getIn(form, 'title'), field.aiAlt);
  if (value?.url) {
    return (
      <div className="w-40">
        <Thumb img={value} autoAlt={!!field.altFallback} onRemove={() => onChange(null)} onAlt={(alt) => onChange({ ...value, alt })} />
      </div>
    );
  }
  return (
    <div className="max-w-xs">
      <UploadButton
        busy={busy}
        onFiles={async (files) => {
          const [img] = await upload(files);
          if (img) onChange(img);
        }}
      />
    </div>
  );
}

function MultiImage({ value, onChange, field, form }) {
  const list = Array.isArray(value) ? value : [];
  const { busy, upload } = useUploader(field.folder, getIn(form, 'name') || getIn(form, 'title'));
  const [drag, setDrag] = useState(null);

  const move = (from, to) => {
    if (from === to || from == null) return;
    const next = [...list];
    const [it] = next.splice(from, 1);
    next.splice(to, 0, it);
    onChange(next);
  };

  return (
    <div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5 2xl:grid-cols-6">
        {list.map((img, i) => (
          <div
            key={img.publicId || img.url}
            draggable
            onDragStart={() => setDrag(i)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              move(drag, i);
              setDrag(null);
            }}
            className="cursor-grab active:cursor-grabbing"
          >
            <Thumb
              img={img}
              main={i === 0}
              onRemove={() => onChange(list.filter((_, j) => j !== i))}
              onAlt={(alt) => onChange(list.map((x, j) => (j === i ? { ...x, alt } : x)))}
            />
          </div>
        ))}
        <UploadButton
          compact
          multiple
          busy={busy}
          onFiles={async (files) => {
            const imgs = await upload(files);
            if (imgs.length) onChange([...list, ...imgs]);
          }}
        />
      </div>
      {list.length > 1 && (
        <p className="mt-2 flex items-center gap-1 text-[11px] text-neutral-400">
          <GripVertical className="h-3 w-3" /> Drag to reorder — the first image is the main photo.
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ repeaters */

function KeyValue({ value, onChange }) {
  const rows = Array.isArray(value) ? value : [];
  const set = (i, k, v) => onChange(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  return (
    <div className="space-y-2">
      {rows.map((r, i) => (
        <div key={i} className="flex gap-2">
          <input value={r.key || ''} onChange={(e) => set(i, 'key', e.target.value)} placeholder="Name (e.g. Warranty)" className={cn(inputCls, 'w-2/5')} />
          <input value={r.value || ''} onChange={(e) => set(i, 'value', e.target.value)} placeholder="Value (e.g. 1 year)" className={inputCls} />
          <button type="button" onClick={() => onChange(rows.filter((_, j) => j !== i))} className="rounded-xl px-3 text-neutral-400 hover:bg-red-50 hover:text-red-600" aria-label="Remove row">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...rows, { key: '', value: '' }])} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-ink hover:bg-neutral-100">
        <Plus className="h-3.5 w-3.5" /> Add row
      </button>
    </div>
  );
}

function Colors({ value, onChange }) {
  const rows = Array.isArray(value) ? value : [];
  const set = (i, k, v) => onChange(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  return (
    <div className="space-y-2">
      {rows.map((r, i) => (
        <div key={r._id || i} className="flex items-center gap-2">
          <input
            type="color"
            value={/^#[0-9a-f]{6}$/i.test(r.hex || '') ? r.hex : '#111827'}
            onChange={(e) => set(i, 'hex', e.target.value)}
            className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-neutral-200 bg-white p-1"
            aria-label="Colour"
          />
          <input value={r.name || ''} onChange={(e) => set(i, 'name', e.target.value)} placeholder="Colour name (e.g. Matte Black)" className={inputCls} />
          <input
            type="number"
            min={0}
            value={r.stock ?? 0}
            onChange={(e) => set(i, 'stock', Number(e.target.value) || 0)}
            className={cn(inputCls, 'w-24')}
            aria-label="Stock"
            title="Stock"
          />
          <button type="button" onClick={() => onChange(rows.filter((_, j) => j !== i))} className="rounded-xl px-3 py-2.5 text-neutral-400 hover:bg-red-50 hover:text-red-600" aria-label="Remove colour">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...rows, { name: '', hex: '#111827', stock: 0, images: [] }])}
        className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-ink hover:bg-neutral-100"
      >
        <Plus className="h-3.5 w-3.5" /> Add colour
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ dispatcher */

const COMPONENTS = {
  text: TextInput,
  email: (p) => <TextInput {...p} field={{ ...p.field, inputType: 'email' }} />,
  url: (p) => <TextInput {...p} field={{ ...p.field, inputType: 'text' }} />,
  number: NumberInput,
  textarea: TextArea,
  date: DateInput,
  select: Select,
  relation: RelationSelect,
  rating: Rating,
  tags: Tags,
  html: RichText,
  image: SingleImage,
  images: MultiImage,
  keyvalue: KeyValue,
  colors: Colors,
};

/** Renders one configured field bound to the form state. */
export function Field({ field, form, setForm }) {
  const value = getIn(form, field.name);
  const onChange = (v) => setForm((f) => setIn(f, field.name, v));

  if (field.type === 'boolean') {
    return <Toggle value={!!value} onChange={onChange} label={field.label} hint={field.hint} />;
  }
  const Comp = COMPONENTS[field.type] || TextInput;
  return (
    <Label label={field.label} required={field.required} hint={field.hint}>
      <Comp value={value} onChange={onChange} field={field} form={form} />
    </Label>
  );
}

