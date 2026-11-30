import { NextResponse } from 'next/server';
import { getSettingsAsync, saveSettingsAsync } from '@/lib/store';
import type { Settings } from '@/lib/types';

export async function GET() {
  return NextResponse.json(await getSettingsAsync());
}

export async function PUT(req: Request) {
  try {
    const body = (await req.json()) as Partial<Settings>;
    const settings = { ...(await getSettingsAsync()), ...body };
    await saveSettingsAsync(settings);
    return NextResponse.json(settings);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }
}
