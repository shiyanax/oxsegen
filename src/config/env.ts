export const env = {
    supabase: {
        url: import.meta.env.VITE_SUPABASE_URL,
        anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY,
    }
} as const;

if (!env.supabase.url || !env.supabase.anonKey) {
    throw new Error('Supabase URL and Anon Key are required environment variables.');
}

