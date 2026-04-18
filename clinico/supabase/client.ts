"use client";

import { createBrowserClient } from "@supabase/ssr";
import { supabaseAnonKey, supabaseUrl } from "@/supabase/config";

export const createClient = () => createBrowserClient(supabaseUrl, supabaseAnonKey);
