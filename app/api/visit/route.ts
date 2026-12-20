import { NextResponse } from "next/server";
import { pbSuperuserAuth } from "@/lib/admin-auth";

const PB_URL = (process.env.POCKETBASE_URL ?? "http://127.0.0.1:8096").replace(/\/$/, "");
const BOT = /bot|crawl|spider|slurp|facebookexternalhit|preview|headless|lighthouse|curl|wget|python|node-fetch/i;

// ponytail: token cacheado en memoria 30 min, sin reintento propio.
let cached: { token: string; at: number } | null = null;
async function token() {
  if (!cached || Date.now() - cached.at > 30 * 60_000) {
    cached = { token: await pbSuperuserAuth(), at: Date.now() };
  }
  return cached.token;
}

export async function POST(request: Request) {
  if (BOT.test(request.headers.get("user-agent") ?? "")) return new NextResponse(null, { status: 204 });

  const body = (await request.json().catch(() => null)) as { vid?: unknown; path?: unknown } | null;
  const vid = typeof body?.vid === "string" ? body.vid.slice(0, 64) : "";
  const path = typeof body?.path === "string" ? body.path.slice(0, 200) : "";
  if (!vid || !path.startsWith("/")) return new NextResponse(null, { status: 400 });

  // Dia en hora argentina (UTC-3) para agrupar en el panel.
  const day = new Date(Date.now() - 3 * 3600_000).toISOString().slice(0, 10);

  try {
    const res = await fetch(`${PB_URL}/api/collections/visitas/records`, {
      method: "POST",
      headers: { Authorization: await token(), "Content-Type": "application/json" },
      body: JSON.stringify({ vid, path, day }),
      cache: "no-store",
    });
    if (res.status === 401) cached = null;
  } catch {
    cached = null;
  }
  return new NextResponse(null, { status: 204 });
}
