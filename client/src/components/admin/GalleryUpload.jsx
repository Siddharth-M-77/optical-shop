'use client';

import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { Images, Loader2 } from 'lucide-react';
import { api, uploadImages } from '@/lib/admin-api';
import { withAutoAlt } from './fields';

const MAX_FILES = 20;

/** Uploads several photos at once and creates a gallery entry (album "Store") for each. */
export default function GalleryUpload({ config, onDone }) {
  const input = useRef(null);
  const [progress, setProgress] = useState('');

  const upload = async (list) => {
    const files = [...list].slice(0, MAX_FILES);
    if (!files.length) return;
    if (list.length > MAX_FILES) toast.warning(`Only the first ${MAX_FILES} photos will be uploaded`);

    const imageField = config.sections.flatMap((s) => s.fields).find((f) => f.name === 'image');
    let done = 0;
    let notice = '';
    setProgress(`0 / ${files.length}`);
    try {
      // New photos go after the existing ones
      const existing = await api.get(config.endpoint, { limit: 100 });
      let order = Math.max(0, ...(existing?.items || []).map((g) => g.order || 0));

      // One at a time: keeps each request small, and one bad file does not stop the rest
      for (const [i, file] of files.entries()) {
        setProgress(`${i + 1} / ${files.length}`);
        try {
          const [{ aiAlt, ...image }] = await uploadImages([file], {
            folder: imageField.folder,
            describe: true,
            onNotice: (msg) => (notice = msg),
          });
          const item = withAutoAlt({ ...config.defaults, order: order + 1, image: { ...image, alt: aiAlt } }, imageField);
          await api.post(config.endpoint, item);
          order += 1;
          done += 1;
        } catch (e) {
          toast.error(`${file.name}: ${e.message}`);
        }
      }
      if (notice) toast.warning(notice);
      if (done) toast.success(`${done} photo${done > 1 ? 's' : ''} added to the gallery`);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setProgress('');
      onDone();
    }
  };

  return (
    <>
      <button type="button" disabled={!!progress} onClick={() => input.current?.click()} className="btn-outline px-5 py-2.5">
        {progress ? <Loader2 className="h-4 w-4 animate-spin" /> : <Images className="h-4 w-4" />}
        {progress ? `Uploading ${progress}` : 'Upload multiple photos'}
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          upload([...e.target.files]);
          e.target.value = '';
        }}
      />
    </>
  );
}
