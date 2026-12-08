// Browser-side Supabase client, shared by every page.
// The URL and public key come from environment variables that the Vercel ↔ Supabase
// integration adds to the project. The public key is safe in the browser: row-level
// security in the database (see supabase/schema.sql) limits each person to their own rows.
import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';

const url = import.meta.env.PUBLIC_SUPABASE_URL as string | undefined;
const key = (import.meta.env.PUBLIC_SUPABASE_ANON_KEY || import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY) as string | undefined;

export const configured = Boolean(url && key);

/** Which sign-in providers are switched on in Supabase (e.g. Google). Cached for the page. */
let providers: Promise<Record<string, boolean>> | null = null;
export function enabledProviders(): Promise<Record<string, boolean>> {
  if (!configured) return Promise.resolve({});
  providers ??= fetch(`${url}/auth/v1/settings`, { headers: { apikey: key! } })
    .then(r => (r.ok ? r.json() : {}))
    .then(j => (j.external ?? {}) as Record<string, boolean>)
    .catch(() => ({}));
  return providers;
}

export const supabase: SupabaseClient | null = configured
  ? createClient(url!, key!, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
  : null;

export async function currentUser(): Promise<User | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.user ?? null;
}

/** Send someone to sign in, and bring them back here afterwards. */
export function signInUrl(next = location.pathname + location.search + location.hash) {
  return `/account?next=${encodeURIComponent(next)}`;
}

/** Only allow returning to a page on this site. */
export function safeNext(raw: string | null) {
  return raw && raw.startsWith('/') && !raw.startsWith('//') ? raw : '/account';
}
