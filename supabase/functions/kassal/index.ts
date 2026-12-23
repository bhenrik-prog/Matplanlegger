// Supabase Edge Function "kassal": henter priser fra Kassalapp uten at API-nøkkelen havner i appen.
// Krever hemmeligheten KASSAL_API_KEY (Edge Functions -> Secrets) og at brukeren er innlogget og med i en husholdning.
const ORIGINS = ["https://bhenrik-prog.github.io", "http://localhost:8099"];
const API = "https://kassal.app/api/v1";
const cache = new Map<string, { t: number; v: unknown }>();
const TTL = 6 * 3600 * 1000;

function cors(req: Request) {
  const o = req.headers.get("origin") ?? "";
  return {
    "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}
const num = (x: unknown) => (typeof x === "number" ? x : typeof x === "string" && x !== "" ? Number(x) : null);
const unit = (u: unknown) => {
  const s = String(u ?? "").toLowerCase();
  return s === "piece" || s === "stk" ? "stk" : ["kg", "g", "l", "ml", "cl", "dl"].includes(s) ? s : s || null;
};
function slim(p: any, ean?: string) {
  const cp = p?.current_price;
  const price = typeof cp === "object" && cp ? num(cp.price) : num(cp);
  const date = (typeof cp === "object" && cp?.date) || p?.updated_at || null;
  return {
    ean: p?.ean ?? ean ?? null,
    name: p?.name ?? "",
    brand: p?.brand ?? null,
    store: p?.store?.name ?? null,
    storeCode: p?.store?.code ?? null,
    price,
    unitPrice: typeof cp === "object" && cp ? num(cp.unit_price) : num(p?.current_unit_price),
    weight: num(p?.weight),
    weightUnit: unit(p?.weight_unit),
    image: typeof p?.image === "string" && p.image.startsWith("https://") ? p.image : null,
    date,
  };
}
async function kassal(path: string) {
  const hit = cache.get(path);
  if (hit && Date.now() - hit.t < TTL) return hit.v;
  const r = await fetch(API + path, {
    headers: { Authorization: `Bearer ${Deno.env.get("KASSAL_API_KEY")}`, Accept: "application/json" },
  });
  if (!r.ok) {
    const t = (await r.text().catch(() => "")).slice(0, 200);
    throw new Error(`Kassalapp svarte ${r.status}${t ? ": " + t : ""}`);
  }
  const v = await r.json();
  cache.set(path, { t: Date.now(), v });
  return v;
}
async function isMember(auth: string) {
  const url = Deno.env.get("SUPABASE_URL")!;
  const key = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const r = await fetch(`${url}/rest/v1/rpc/my_household`, {
    method: "POST",
    headers: { apikey: key, Authorization: auth, "Content-Type": "application/json" },
    body: "{}",
  });
  const household = r.ok ? await r.json() : null;
  return typeof household === "string" && household !== "";
}

Deno.serve(async (req) => {
  const h = { ...cors(req), "Content-Type": "application/json" };
  if (req.method === "OPTIONS") return new Response("ok", { headers: h });
  try {
    const auth = req.headers.get("authorization") ?? "";
    if (!auth || !(await isMember(auth))) return new Response(JSON.stringify({ error: "Ikke tilgang" }), { status: 403, headers: h });
    if (!Deno.env.get("KASSAL_API_KEY")) throw new Error("KASSAL_API_KEY mangler i Secrets");
    const body = await req.json().catch(() => ({}));
    if (body.action === "search") {
      const q = String(body.q ?? "").trim().slice(0, 80);
      if (!q) return new Response(JSON.stringify({ items: [] }), { headers: h });
      const v: any = await kassal(`/products?search=${encodeURIComponent(q)}&size=100&exclude_without_ean=1`);
      const items = (v?.data ?? []).map((p: any) => slim(p)).filter((p: any) => p.price != null);
      return new Response(JSON.stringify({ items }), { headers: h });
    }
    if (body.action === "ean") {
      const eans: string[] = (Array.isArray(body.eans) ? body.eans : [body.ean]).filter((e: unknown) => /^\d{6,14}$/.test(String(e))).slice(0, 40);
      const out: Record<string, unknown[]> = {};
      for (const e of eans) {
        try {
          const v: any = await kassal(`/products/ean/${e}`);
          out[e] = (v?.data?.products ?? []).map((p: any) => slim(p, e)).filter((p: any) => p.price != null);
        } catch (_) { out[e] = []; }
      }
      return new Response(JSON.stringify({ byEan: out }), { headers: h });
    }
    return new Response(JSON.stringify({ error: "Ukjent handling" }), { status: 400, headers: h });
  } catch (e) {
    return new Response(JSON.stringify({ error: String((e as Error).message ?? e) }), { status: 500, headers: h });
  }
});
