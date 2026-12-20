import { pbSuperuserAuth } from "@/lib/admin-auth";

const PB_URL = (process.env.POCKETBASE_URL ?? "http://127.0.0.1:8096").replace(/\/$/, "");

type AnalyticsRow = { timestamp: string; pageviews: number; visitors: number };
type AnalyticsResult = { rows: AnalyticsRow[]; totals: { pageviews: number; visitors: number } };

// Ultimos 30 dias, agregados desde la coleccion `visitas` de PocketBase.
export async function getVisits(): Promise<AnalyticsResult> {
  const auth = await pbSuperuserAuth();
  const since = new Date(Date.now() - 3 * 3600_000 - 29 * 86_400_000).toISOString().slice(0, 10);

  const days = new Map<string, { views: number; vids: Set<string> }>();
  const all = new Set<string>();
  let pageviews = 0;

  for (let page = 1, pages = 1; page <= pages; page++) {
    const params = new URLSearchParams({
      page: String(page),
      perPage: "500",
      filter: `day>="${since}"`,
      fields: "vid,day",
      skipTotal: "false",
    });
    const res = await fetch(`${PB_URL}/api/collections/visitas/records?${params}`, {
      headers: { Authorization: auth },
      cache: "no-store",
    });
    if (!res.ok) throw new Error("No se pudieron leer las visitas de PocketBase.");
    const data = (await res.json()) as { totalPages: number; items: { vid: string; day: string }[] };
    pages = data.totalPages;
    for (const { vid, day } of data.items) {
      const d = days.get(day) ?? { views: 0, vids: new Set<string>() };
      d.views++;
      d.vids.add(vid);
      days.set(day, d);
      all.add(vid);
      pageviews++;
    }
  }

  const rows = [...days.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([day, d]) => ({ timestamp: `${day}T12:00:00Z`, pageviews: d.views, visitors: d.vids.size }));

  return { rows, totals: { pageviews, visitors: all.size } };
}
