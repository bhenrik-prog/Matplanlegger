// Supabase Edge Function "varsle": push-varsel til de andre i samme husholdning når handlelisten endres.
// Ingen hemmeligheter å legge inn: VAPID-nøklene lages automatisk første gang og lagres i tabellen push_config.
// Tabellene push_subs og push_config lages med SQL-en i README (ingen RLS-policyer, bare funksjonen leser dem).
import * as webpush from "jsr:@negrel/webpush@0.5.0";

const ORIGINS = ["https://bhenrik-prog.github.io", "http://localhost:8099"];
const APP_URL = "https://bhenrik-prog.github.io/Matplanlegger/";
const URL_ = Deno.env.get("SUPABASE_URL")!;
const ANON = Deno.env.get("SUPABASE_ANON_KEY") ?? "";

function cors(req: Request) {
  const o = req.headers.get("origin") ?? "";
  return {
    "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

// Tjenestenøkkel: gammel service_role-JWT eller ny sb_secret-nøkkel.
function serviceHeaders(): Record<string, string> {
  const legacy = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (legacy && legacy.startsWith("ey")) return { apikey: legacy, Authorization: `Bearer ${legacy}` };
  let k = legacy ?? "";
  try { const j = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}"); k = j.default ?? Object.values(j)[0] ?? k; } catch (_) { /* */ }
  if (!k) throw new Error("Fant ikke tjenestenøkkelen i funksjonen");
  return { apikey: k as string };
}
async function db(path: string, init: RequestInit = {}) {
  const r = await fetch(`${URL_}/rest/v1/${path}`, {
    ...init,
    headers: { ...serviceHeaders(), "Content-Type": "application/json", Prefer: "return=representation", ...(init.headers ?? {}) },
  });
  if (!r.ok) throw new Error(`Database: ${r.status} ${(await r.text()).slice(0, 200)}`);
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}

async function caller(auth: string) {
  const u = await fetch(`${URL_}/auth/v1/user`, { headers: { apikey: ANON || serviceHeaders().apikey, Authorization: auth } });
  if (!u.ok) return null;
  const user = await u.json();
  const m = await fetch(`${URL_}/rest/v1/rpc/my_household`, {
    method: "POST",
    headers: { apikey: ANON || serviceHeaders().apikey, Authorization: auth, "Content-Type": "application/json" },
    body: "{}",
  });
  const household = m.ok ? await m.json() : null;
  if (typeof household !== "string" || !household) return null;
  return { id: String(user.id), email: String(user.email ?? ""), household };
}

let server: webpush.ApplicationServer | null = null;
let publicKey = "";
async function appServer() {
  if (server) return server;
  let row = (await db("push_config?id=eq.1&select=vapid"))?.[0];
  if (!row) {
    const keys = await webpush.generateVapidKeys({ extractable: true });
    const vapid = await webpush.exportVapidKeys(keys);
    // Hvis to kall lager nøkler samtidig, vinner den første og begge leser den tilbake.
    await db("push_config?on_conflict=id", { method: "POST", headers: { Prefer: "resolution=ignore-duplicates" }, body: JSON.stringify({ id: 1, vapid }) });
    row = (await db("push_config?id=eq.1&select=vapid"))[0];
  }
  const vapidKeys = await webpush.importVapidKeys(row.vapid, { extractable: false });
  publicKey = await webpush.exportApplicationServerKey(vapidKeys);
  server = await webpush.ApplicationServer.new({ contactInformation: APP_URL, vapidKeys });
  return server;
}

const nameOf = (email: string) => {
  const s = email.split("@")[0].split(/[._+-]/)[0] || "Noen";
  return s.charAt(0).toUpperCase() + s.slice(1);
};
const clean = (a: unknown, n = 30) => (Array.isArray(a) ? a : []).map((x) => String(x).slice(0, 60)).filter(Boolean).slice(0, n);

async function pushTo(subs: any[], payload: unknown) {
  const as = await appServer();
  let sent = 0;
  for (const s of subs) {
    try {
      await as.subscribe({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } })
        .pushTextMessage(JSON.stringify(payload), { ttl: 24 * 3600, topic: "handleliste", urgency: webpush.Urgency.Normal });
      sent++;
    } catch (e) {
      const st = (e as any)?.response?.status;
      // Abonnementet er utløpt eller slettet på telefonen: fjern det.
      if (st === 404 || st === 410) await db(`push_subs?endpoint=eq.${encodeURIComponent(s.endpoint)}`, { method: "DELETE" });
      else console.error("push feilet", st, String(e));
    }
  }
  return sent;
}

Deno.serve(async (req) => {
  const h = { ...cors(req), "Content-Type": "application/json" };
  const json = (v: unknown, status = 200) => new Response(JSON.stringify(v), { status, headers: h });
  if (req.method === "OPTIONS") return new Response("ok", { headers: h });
  try {
    const auth = req.headers.get("authorization") ?? "";
    const me = auth ? await caller(auth) : null;
    if (!me) return json({ error: "Ikke tilgang" }, 403);
    const body = await req.json().catch(() => ({}));

    if (body.action === "key") { await appServer(); return json({ key: publicKey }); }

    if (body.action === "subscribe") {
      const s = body.sub ?? {};
      if (!/^https:\/\//.test(String(s.endpoint ?? "")) || !s.keys?.p256dh || !s.keys?.auth) return json({ error: "Ugyldig abonnement" }, 400);
      await db("push_subs?on_conflict=endpoint", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
        body: JSON.stringify({ endpoint: s.endpoint, user_id: me.id, email: me.email, p256dh: s.keys.p256dh, auth: s.keys.auth }),
      });
      return json({ ok: true });
    }

    if (body.action === "unsubscribe") {
      await db(`push_subs?endpoint=eq.${encodeURIComponent(String(body.endpoint ?? ""))}&user_id=eq.${me.id}`, { method: "DELETE" });
      return json({ ok: true });
    }

    if (body.action === "test") {
      const subs = await db(`push_subs?user_id=eq.${me.id}&select=endpoint,p256dh,auth`);
      const sent = await pushTo(subs, { title: "Matplanlegger", body: "Varsler virker. Du får beskjed når handlelisten endres.", kind: "test" });
      return json({ sent });
    }

    if (body.action === "changed") {
      const added = clean(body.added), removed = clean(body.removed);
      const done = Math.max(0, Math.min(999, Number(body.done) || 0));
      if (!added.length && !removed.length && !done) return json({ sent: 0 });
      // Bare de andre i samme husholdning, aldri alle abonnementer.
      const others = (await db(`household_members?household_id=eq.${encodeURIComponent(me.household)}&user_id=neq.${me.id}&select=user_id`)).map((r: any) => r.user_id);
      if (!others.length) return json({ sent: 0 });
      const subs = await db(`push_subs?user_id=in.(${others.join(",")})&select=endpoint,p256dh,auth`);
      if (!subs.length) return json({ sent: 0 });
      const sent = await pushTo(subs, { who: nameOf(me.email), added, removed, done, kind: "list" });
      return json({ sent });
    }

    return json({ error: "Ukjent handling" }, 400);
  } catch (e) {
    return json({ error: String((e as Error).message ?? e) }, 500);
  }
});
