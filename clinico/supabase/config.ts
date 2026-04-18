const fallbackSupabaseUrl = "https://placeholder.supabase.co";
const fallbackSupabaseAnonKey = "public-anon-key-placeholder";

const envSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
const envSupabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";

export const isSupabaseConfigured = Boolean(envSupabaseUrl && envSupabaseAnonKey);

export const supabaseUrl = isSupabaseConfigured ? envSupabaseUrl : fallbackSupabaseUrl;
export const supabaseAnonKey = isSupabaseConfigured ? envSupabaseAnonKey : fallbackSupabaseAnonKey;

export const missingSupabaseEnvMessage =
  "Missing Supabase environment variables. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local.";
