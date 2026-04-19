/**
 * Gera `apps/web/src/types/database.types.ts`.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { loadRootEnv, resolveDbUrl } from "./lib-db-url.mjs";
import { repoRoot, supabaseExecutable } from "./supabase-bin.mjs";

const root = repoRoot();
const outDir = path.join(root, "apps", "web", "src", "types");
const outFile = path.join(outDir, "database.types.ts");

const env = loadRootEnv(root);
fs.mkdirSync(outDir, { recursive: true });

const dbUrl = resolveDbUrl(env);
const urlStr = env.NEXT_PUBLIC_SUPABASE_URL || env.SUPABASE_URL || "";
const accessToken = env.SUPABASE_ACCESS_TOKEN || "";

let projectId = "";
try {
  if (urlStr) {
    const u = new URL(urlStr);
    if (u.hostname.endsWith(".supabase.co")) {
      projectId = u.hostname.split(".")[0];
    }
  }
} catch {
  /* ignore */
}

const baseArgs = [
  "supabase",
  "gen",
  "types",
  "typescript",
  "--schema",
  "public",
];

let genArgs;
if (dbUrl) {
  genArgs = [...baseArgs, "--db-url", dbUrl];
} else if (accessToken && projectId) {
  genArgs = [...baseArgs, "--project-id", projectId];
} else {
  genArgs = [...baseArgs, "--linked"];
}

const cliArgs = genArgs.slice(1);
const r = spawnSync(supabaseExecutable(), cliArgs, {
  cwd: root,
  encoding: "utf8",
  env,
  windowsHide: true,
  shell: process.platform === "win32",
});

if (r.status !== 0) {
  console.error(
    r.stderr ||
      r.stdout ||
      "[db:types] Falhou. Defina SUPABASE_DB_URL ou SUPABASE_DB_HOST+SUPABASE_DB_PASSWORD, ou link + token."
  );
  process.exit(r.status ?? 1);
}

fs.writeFileSync(outFile, r.stdout, "utf8");
console.log(`[db:types] Escrito: ${outFile}`);
