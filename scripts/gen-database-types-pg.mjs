/**
 * Gera `apps/web/src/types/database.types.ts` via introspecção Postgres (sem Docker do CLI).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { loadRootEnv, resolveDbUrl } from "./lib-db-url.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const outFile = path.join(root, "apps", "web", "src", "types", "database.types.ts");

const env = loadRootEnv(root);
const conn = resolveDbUrl(env);
if (!conn) {
  console.error("[gen-types-pg] URI Postgres não resolvida (.env).");
  process.exit(1);
}

/** @type {Record<string, string>} */
const pgToTs = {
  uuid: "string",
  text: "string",
  "character varying": "string",
  boolean: "boolean",
  integer: "number",
  bigint: "string",
  smallint: "number",
  numeric: "string",
  "timestamp with time zone": "string",
  "timestamp without time zone": "string",
  date: "string",
  json: "Json",
  jsonb: "Json",
};

function tsType(pgType, udtName, notNull) {
  const base = pgToTs[pgType] ?? pgToTs[udtName] ?? "string";
  return notNull ? base : `${base} | null`;
}

const client = new pg.Client({
  connectionString: conn.replace(/\?.*$/, ""),
  ssl: { rejectUnauthorized: false },
});

await client.connect();

const { rows: cols } = await client.query(`
  select
    c.table_name,
    c.column_name,
    c.data_type,
    c.udt_name,
    c.is_nullable,
    c.column_default
  from information_schema.columns c
  where c.table_schema = 'public'
    and c.table_name not like 'pg_%'
  order by c.table_name, c.ordinal_position
`);

await client.end();

/** @typedef {{ data_type: string, udt_name: string, is_nullable: string, column_default: string | null }} Col */

/** @type {Map<string, Col[]>} */
const byTable = new Map();
for (const row of cols) {
  const t = row.table_name;
  if (!byTable.has(t)) byTable.set(t, []);
  byTable.get(t).push(row);
}

let out = `export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
`;

for (const [tableName, columns] of [...byTable.entries()].sort()) {
  const rowFields = columns
    .map(
      (c) =>
        `      ${c.column_name}: ${tsType(c.data_type, c.udt_name, c.is_nullable === "NO")};`
    )
    .join("\n");

  const insertFields = columns
    .map((c) => {
      const hasDefault =
        c.column_default != null && String(c.column_default).length > 0;
      const optional =
        c.is_nullable === "YES" || hasDefault || c.column_name === "id";
      const t = tsType(c.data_type, c.udt_name, c.is_nullable === "NO");
      const ins = optional ? `${t} | undefined` : t;
      return `      ${c.column_name}${optional ? "?" : ""}: ${ins};`;
    })
    .join("\n");

  out += `      ${tableName}: {
        Row: {
${rowFields}
        };
        Insert: {
${insertFields}
        };
        Update: {
${columns
  .map(
    (c) =>
      `      ${c.column_name}?: ${tsType(c.data_type, c.udt_name, false)};`
  )
  .join("\n")}
        };
        Relationships: [];
      };
`;
}

out += `    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
`;

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, out, "utf8");
console.log(`[gen-types-pg] Escrito: ${outFile}`);
