import { NextResponse } from 'next/server';
import { getSettingsAsync, saveSettingsAsync } from '@/lib/store';
import type { Settings } from '@/lib/types';

// force-dynamic + POST save: on this Next 14 deployment a PUT to a route
// that also exports GET returns 405 (verified live 2026-12-14 — the
// admin Settings save was broken by it). POST is the working verb here.
export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(await getSettingsAsync());
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<Settings>;
    const settings = { ...(await getSettingsAsync()), ...body };
    await saveSettingsAsync(settings);
    return NextResponse.json(settings);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }
}
