'use client';

/**
 * Client-side access to editable site content. The root layout (server)
 * loads the saved overrides from Turso and passes them in; client
 * components read field text with useContent():
 *   const c = useContent();
 *   <h1>{c('shop.heading')}</h1>
 * Fields without an override fall back to the defaults in lib/content.ts.
 */
import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import { contentValue } from '@/lib/content';

const ContentContext = createContext<Record<string, string>>({});

export function ContentProvider({ overrides, children }: { overrides: Record<string, string>; children: ReactNode }) {
  return <ContentContext.Provider value={overrides}>{children}</ContentContext.Provider>;
}

export function useContent(): (key: string) => string {
  const overrides = useContext(ContentContext);
  return (key: string) => contentValue(overrides, key);
}
