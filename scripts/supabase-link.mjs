/**
 * Liga o CLI do Supabase ao projeto remoto usando o .env na raiz do monorepo.
 * Requer: NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_URL, e SUPABASE_DB_PASSWORD.
 * (A senha do banco está em Supabase Dashboard > Project Settings > Database.)
 */
import { spawnSync } from "node:child_process";
import { loadRootEnv } from "./lib-db-url.mjs";
import { repoRoot, supabaseExecutable } from "./supabase-bin.mjs";

const root = repoRoot();
const env = loadRootEnv(root);

const urlStr = env.NEXT_PUBLIC_SUPABASE_URL || env.SUPABASE_URL;
if (!urlStr) {
  console.error(
    "[supabase-link] Defina NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_URL no .env da raiz."
  );
  process.exit(1);
}

let projectRef;
try {
  const u = new URL(urlStr);
  if (!u.hostname.endsWith(".supabase.co")) {
    throw new Error("hostname");
  }
  projectRef = u.hostname.split(".")[0];
} catch {
  console.error(
    "[supabase-link] URL inválida. Esperado: https://<ref>.supabase.co"
  );
  process.exit(1);
}

const dbPassword = env.SUPABASE_DB_PASSWORD;
if (!dbPassword) {
  console.error(
    "[supabase-link] Defina SUPABASE_DB_PASSWORD no .env (senha do Postgres do projeto, Dashboard > Settings > Database)."
  );
  process.exit(1);
}

const r = spawnSync(
  supabaseExecutable(),
  ["link", "--project-ref", projectRef, "--password", dbPassword, "--yes"],
  {
    cwd: root,
    stdio: "inherit",
    env,
    windowsHide: true,
    shell: process.platform === "win32",
  }
);

process.exit(r.status ?? 1);
