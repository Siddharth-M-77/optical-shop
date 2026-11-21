import { NextResponse } from 'next/server';
import { getSettings } from '@/lib/api';

/** Browsers request /favicon.ico directly — send them to the icon uploaded in Admin → Shop settings. */
export async function GET(req) {
  const settings = await getSettings();
  const url = settings?.favicon?.url || settings?.logo?.url;
  if (!url) return new NextResponse(null, { status: 204 });
  // Uploaded files are proxied under /uploads on this origin; keep the redirect same-origin
  let target;
  try {
    const u = new URL(url);
    target = u.pathname.startsWith('/uploads/') ? new URL(u.pathname, req.url) : u;
  } catch {
    target = new URL(url, req.url);
  }
  return NextResponse.redirect(target, { status: 307, headers: { 'Cache-Control': 'public, max-age=86400' } });
}
