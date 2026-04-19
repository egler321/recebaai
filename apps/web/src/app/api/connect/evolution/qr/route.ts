import { NextResponse } from "next/server";
import { z } from "zod";
import { getAppContext } from "@/server/app-context";

export const runtime = "nodejs";

function assertInternal(request: Request) {
  const secret = process.env.RECEBEAI_INTERNAL_SECRET;
  if (!secret) return true;
  const h = request.headers.get("x-recebeai-internal");
  return h === secret;
}

export async function GET(request: Request) {
  if (!assertInternal(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const tenantId = z.string().uuid().safeParse(url.searchParams.get("tenantId"));
  if (!tenantId.success) {
    return NextResponse.json({ error: "tenantId query obrigatório" }, { status: 422 });
  }

  const ctx = getAppContext();
  const cfg = await ctx.repos.integrations.getEvolutionConfig(tenantId.data);
  if (!cfg) {
    return NextResponse.json({ error: "Evolution não configurado" }, { status: 404 });
  }

  const base = cfg.baseUrl.replace(/\/$/, "");
  const evolutionUrl = `${base}/instance/connect/${encodeURIComponent(cfg.instanceName)}`;
  const res = await fetch(evolutionUrl, {
    method: "GET",
    headers: { apikey: cfg.apiKey },
  });
  if (!res.ok) {
    const t = await res.text();
    return NextResponse.json(
      { error: "Falha ao obter QR na Evolution", detail: t },
      { status: 502 }
    );
  }
  const data = (await res.json()) as Record<string, unknown>;
  return NextResponse.json(data);
}
