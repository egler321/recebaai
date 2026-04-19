import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

export function supabaseExecutable() {
  return process.platform === "win32"
    ? path.join(root, "node_modules", ".bin", "supabase.cmd")
    : path.join(root, "node_modules", ".bin", "supabase");
}

export function repoRoot() {
  return root;
}
