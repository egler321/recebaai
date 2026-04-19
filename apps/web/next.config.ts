import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
/** Carrega `.env` da raiz do monorepo (onde costumam ficar as credenciais do Supabase). */
const monorepoRoot = path.join(__dirname, "..", "..");

const nextConfig: NextConfig = {
  envDir: monorepoRoot,
  transpilePackages: [
    "@recebeai/domain",
    "@recebeai/application",
    "@recebeai/infrastructure",
  ],
};

export default nextConfig;
