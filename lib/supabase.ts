import { createClient } from "@supabase/supabase-js";
import type { Database } from "../src/types/database";

// These specifically look for VITE_ prefixed variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    throw new Error("Missing Supabase Environment Variables");
}

export const supabase = createClient<Database>(supabaseUrl, supabaseKey);
