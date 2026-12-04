import "server-only";

import { localDb } from "@/lib/db/local";
import type { Database } from "@/lib/db/types";
import { supabaseDb } from "@/lib/db/supabase";
import { isSupabaseConfigured } from "@/lib/supabase/admin";

export { isSupabaseConfigured };

export function getDb(): Database {
  return isSupabaseConfigured() ? supabaseDb : localDb;
}
