import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';

export async function POST(req) {
  const secret = req.headers.get('x-revalidate-secret');
  const expectedSecret = process.env.REVALIDATE_SECRET;

  if (!expectedSecret || secret !== expectedSecret) {
    return NextResponse.json({ success: false, message: 'Invalid revalidation secret' }, { status: 401 });
  }

  try {
    const { tags = [], paths = [] } = await req.json();

    // "all" = full-site purge (admin → Clear cache): invalidate every route under the root layout
    if (tags.includes('all')) revalidatePath('/', 'layout');

    for (const tag of tags) {
      if (tag && tag !== 'all') revalidateTag(tag);
    }

    for (const path of paths) {
      if (path) revalidatePath(path);
    }

    return NextResponse.json({
      success: true,
      message: `Revalidated ${tags.length} tags and ${paths.length} paths`,
      revalidated: { tags, paths },
    });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
