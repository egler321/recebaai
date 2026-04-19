import fs from "node:fs";
import path from "node:path";

export function loadEnvFile(filePath) {
  const out = {};
  if (!fs.existsSync(filePath)) return out;
  for (const line of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i === -1) continue;
    const k = t.slice(0, i).trim();
    let v = t.slice(i + 1).trim();
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1);
    }
    out[k] = v;
  }
  return out;
}

export function loadRootEnv(root) {
  return {
    ...process.env,
    ...loadEnvFile(path.join(root, ".env")),
    ...loadEnvFile(path.join(root, ".env.local")),
  };
}

/**
 * Resolve URI Postgres para CLI (prioridade: URL explícita > partes SUPABASE_DB_*).
 */
export function resolveDbUrl(env) {
  const direct =
    env.SUPABASE_DB_URL || env.DATABASE_URL || env.POSTGRES_URL || "";
  if (direct) return direct;

  const host = env.SUPABASE_DB_HOST || "";
  const port = env.SUPABASE_DB_PORT || "5432";
  const database = env.SUPABASE_DB_NAME || "postgres";
  const user = env.SUPABASE_DB_USER || "postgres";
  const password = env.SUPABASE_DB_PASSWORD || "";

  if (!host || !password) return "";

  const u = encodeURIComponent(user);
  const p = encodeURIComponent(password);
  return `postgresql://${u}:${p}@${host}:${port}/${database}?sslmode=require`;
}
