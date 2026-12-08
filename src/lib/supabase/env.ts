export function getSupabasePublicEnv(): {
  url: string | null;
  anonKey: string | null;
  isConfigured: boolean;
} {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || null;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || null;

  const looksLikePlaceholder =
    !url ||
    !anonKey ||
    url.includes('your-project-ref') ||
    anonKey.includes('your-supabase-anon-key');

  return {
    url,
    anonKey,
    isConfigured: !looksLikePlaceholder,
  };
}

export function requireSupabasePublicEnv(): { url: string; anonKey: string } {
  const { url, anonKey, isConfigured } = getSupabasePublicEnv();
  if (!isConfigured || !url || !anonKey) {
    throw new Error(
      'Supabase environment variables are not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local.'
    );
  }
  return { url, anonKey };
}
