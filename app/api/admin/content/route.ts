import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { CONTENT_FIELDS } from '@/lib/content';
import { getContentOverrides, saveContentAsync } from '@/lib/store';

/**
 * Admin content editor API (Dec 2026).
 *   GET  /api/admin/content → { content: { key: savedOverride } }
 *   POST /api/admin/content { entries: { key: value } } → saves overrides
 * Protected by middleware (/api/admin/* requires the admin session).
 * Only known field keys are accepted, values are capped at each field's
 * max length, and saving a field empty or back to its default removes
 * the override. After saving, the whole site is revalidated so the new
 * text shows immediately.
 *
 * NOTE: save is POST, not PUT — on this Next 14 deployment a PUT to a
 * route that also exports GET returns 405 (verified live 2026-12-14;
 * /api/settings had the same bug). force-dynamic keeps the GET fresh.
 */
export const dynamic = 'force-dynamic';

export async function GET() {
  const content = await getContentOverrides();
  return NextResponse.json({ content });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { entries?: Record<string, unknown> };
    if (!body.entries || typeof body.entries !== 'object') {
      return NextResponse.json({ error: 'entries is required' }, { status: 400 });
    }
    const entries: Record<string, string> = {};
    for (const [key, raw] of Object.entries(body.entries)) {
      const field = CONTENT_FIELDS[key];
      if (!field) {
        return NextResponse.json({ error: `Unknown content field: ${key}` }, { status: 400 });
      }
      if (typeof raw !== 'string') {
        return NextResponse.json({ error: `Content field ${key} must be text` }, { status: 400 });
      }
      if (raw.length > field.max) {
        return NextResponse.json(
          { error: `"${field.label}" is ${raw.length} characters — the max is ${field.max}.` },
          { status: 400 },
        );
      }
      // Image fields must hold an image link (uploaded path or full URL).
      if (
        field.kind === 'image' &&
        raw.trim() !== '' &&
        raw !== field.default &&
        !/^(https?:\/\/|\/)/.test(raw.trim())
      ) {
        return NextResponse.json(
          { error: `"${field.label}" must be an image link starting with https:// or an uploaded image.` },
          { status: 400 },
        );
      }
      // Saving the default text (or empty) clears the override.
      entries[key] = raw.trim() === '' || raw === field.default ? '' : raw;
    }
    await saveContentAsync(entries);
    revalidatePath('/', 'layout');
    return NextResponse.json({ ok: true, saved: Object.keys(entries).length });
  } catch {
    return NextResponse.json({ error: 'Could not save content.' }, { status: 500 });
  }
}
