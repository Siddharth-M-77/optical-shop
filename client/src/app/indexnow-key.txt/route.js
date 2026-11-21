import { fetchAPI } from '@/lib/api';

/** IndexNow ownership file: returns the site's key as plain text. */
export async function GET() {
  const data = await fetchAPI('/indexnow-key', { cache: 'no-store' });
  if (!data?.key) return new Response('Not found', { status: 404 });
  return new Response(data.key, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
}
