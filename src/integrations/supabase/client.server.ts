// Server-side admin client — in local MVP mode this is a no-op proxy.
// Re-export the local client's supabase for server use
export { supabase as supabaseAdmin } from "./client";
