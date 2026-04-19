/**
 * Aplica migrations em `supabase/migrations` ao banco remoto.
 *
 * Use SUPABASE_DB_URL ou SUPABASE_DB_HOST + SUPABASE_DB_PASSWORD (+ opcionais port/name/user).
 */
import { spawnSync } from "node:child_process";
import { loadRootEnv, resolveDbUrl } from "./lib-db-url.mjs";
import { repoRoot, supabaseExecutable } from "./supabase-bin.mjs";

const root = repoRoot();
const supabase = supabaseExecutable();

const env = loadRootEnv(root);
const dbUrl = resolveDbUrl(env);

const args = ["db", "push", "--yes"];
if (dbUrl) {
  args.push("--db-url", dbUrl);
}

const r = spawnSync(supabase, args, {
  cwd: root,
  encoding: "utf8",
  env,
  windowsHide: true,
  shell: process.platform === "win32",
});

if (r.stdout) process.stdout.write(r.stdout);
if (r.stderr) process.stderr.write(r.stderr);
if (r.status !== 0 && r.error) console.error("[db:push]", r.error);

if (r.status !== 0 && !dbUrl) {
  console.error(
    "\n[db:push] Defina SUPABASE_DB_URL ou (SUPABASE_DB_HOST + SUPABASE_DB_PASSWORD) no .env da raiz."
  );
}

process.exit(r.status ?? 1);
