import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';

/**
 * Admin-only cache purge (middleware requires login for /api/admin/*).
 *
 * GET /api/admin/revalidate?path=/product/<slug> — purges the cached render
 * of that path, plus /shop and / (list renders). This is the fix for the
 * Dec 1 ghost page: a deleted product's detail page kept serving 200 from
 * a cached render even after a redeploy, because nothing had ever asked
 * Next.js to drop it. Product create/edit/delete routes call
 * revalidatePath themselves; this endpoint covers pages cached before
 * that fix, or any stale page an admin wants to force fresh.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const path = url.searchParams.get('path') || '';
  if (!path.startsWith('/')) {
    return NextResponse.json({ error: 'path must start with /' }, { status: 400 });
  }
  revalidatePath(path);
  revalidatePath('/shop');
  revalidatePath('/');
  return NextResponse.json({ revalidated: [path, '/shop', '/'] });
}
