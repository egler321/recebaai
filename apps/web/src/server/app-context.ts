import { createAppContext } from "@recebeai/infrastructure";
import { createSupabaseAdmin } from "./supabase-admin";

export function getAppContext() {
  return createAppContext(createSupabaseAdmin());
}
