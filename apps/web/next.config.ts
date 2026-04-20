import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
/** Carrega `.env` da raiz do monorepo (onde costumam ficar as credenciais do Supabase). */
const monorepoRoot = path.join(__dirname, "..", "..");

const nextConfig: NextConfig = {
  envDir: __dirname,
  transpilePackages: [
    "@recebeai/domain",
    "@recebeai/application",
    "@recebeai/infrastructure",
  ],
  async rewrites() {
    return [
      {
        source: "/ingest/static/:path*",
        destination: "https://us-assets.i.posthog.com/static/:path*",
      },
      {
        source: "/ingest/array/:path*",
        destination: "https://us-assets.i.posthog.com/array/:path*",
      },
      {
        source: "/ingest/:path*",
        destination: "https://us.i.posthog.com/:path*",
      },
    ];
  },
  skipTrailingSlashRedirect: true,
};

export default nextConfig;
