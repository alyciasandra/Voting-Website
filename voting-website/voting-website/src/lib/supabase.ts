import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  { auth: { persistSession: true, autoRefreshToken: true } }
);

export type Project = {
  id: number; slug: string; name: string; description: string;
  image_url: string | null; website_url: string; sort_order: number; vote_count: number;
};

/** Pastikan pengunjung punya identitas anonim yang konsisten (disimpan Supabase Auth). */
export async function ensureAnonSession() {
  const { data } = await supabase.auth.getSession();
  if (data.session) return data.session;
  const { data: res, error } = await supabase.auth.signInAnonymously();
  if (error) throw error;
  return res.session!;
}
