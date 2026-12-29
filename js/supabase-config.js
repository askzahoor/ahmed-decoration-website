// ==========================================================================
// Supabase Configuration
// ==========================================================================
const SUPABASE_URL = 'https://gozuayjhbcrnnbgpvjmi.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_dCSNHkbA5BOTA1IfsJ5x1g_SzyTUBFT';

let supabaseClient = null;
if (
  typeof window.supabase !== 'undefined' &&
  SUPABASE_URL !== 'YOUR_SUPABASE_PROJECT_URL' &&
  SUPABASE_ANON_KEY !== 'YOUR_SUPABASE_ANON_KEY'
) {
  supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}
