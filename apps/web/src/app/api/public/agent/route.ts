import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const normalize = (value: string) => value.toLocaleLowerCase("ar").normalize("NFKC")
  .replace(/[\u064B-\u065F\u0670]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").trim();

function hostnameOf(origin: string) {
  try { return new URL(origin).hostname.toLowerCase(); } catch { return ""; }
}
function corsHeaders(origin: string) {
  return { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type", "Vary": "Origin" };
}
export async function OPTIONS(request: NextRequest) {
  if (!process.env.DATABASE_URL) return new NextResponse(null, { status: 503 });
  const origin = request.headers.get("origin") || "";
  const hostname = hostnameOf(origin);
  if (!hostname) return new NextResponse(null, { status: 403 });
  try {
    const sql = neon(process.env.DATABASE_URL);
    const rows = await sql`SELECT id FROM agent_sites WHERE is_enabled=true AND allowed_domains @> ARRAY[${hostname}]::text[] LIMIT 1`;
    if (!rows.length) return new NextResponse(null, { status: 403 });
    return new NextResponse(null, { status: 204, headers: corsHeaders(origin) });
  } catch { return new NextResponse(null, { status: 503 }); }
}

export async function POST(request: NextRequest) {
  if (!process.env.DATABASE_URL) return NextResponse.json({ error: "الخدمة غير متاحة حالياً" }, { status: 503 });
  const origin = request.headers.get("origin") || "";
  const hostname = hostnameOf(origin);
  const body = await request.json().catch(() => null) as { key?: string; message?: string } | null;
  const key = typeof body?.key === "string" ? body.key : "";
  const message = typeof body?.message === "string" ? body.message.trim().slice(0, 1200) : "";
  if (!/^sa_[a-f0-9]{36}$/.test(key) || !message) return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 });

  try {
    const sql = neon(process.env.DATABASE_URL);
    const rows = await sql`
      SELECT s.id, s.allowed_domains, s.is_enabled, s.welcome_message, s.primary_color, a.status
      FROM agent_sites s JOIN agents a ON a.id = s.agent_id
      WHERE s.public_key = ${key} LIMIT 1
    `;
    const site = rows[0];
    if (!site || !site.is_enabled || site.status !== "active") return NextResponse.json({ error: "المساعد غير متاح" }, { status: 404 });
    const allowed = (site.allowed_domains as string[]).map(x => x.toLowerCase().replace(/^https?:\/\//, "").split("/")[0]);
    if (!hostname || !allowed.includes(hostname)) return NextResponse.json({ error: "هذا الموقع غير مصرح له باستخدام المساعد" }, { status: 403 });

    const headers = corsHeaders(origin);
    const input = normalize(message);
    const rules = await sql`SELECT keywords, response, action_type, action_value FROM agent_site_rules WHERE site_id = ${site.id} AND is_active = true ORDER BY priority ASC LIMIT 200`;
    for (const rule of rules) {
      const keywords = rule.keywords as string[];
      if (keywords.some(word => word && input.includes(normalize(word)))) {
        return NextResponse.json({ reply: rule.response, action: rule.action_type, value: rule.action_value || null }, { headers });
      }
    }
    const faqs = await sql`SELECT question, answer, keywords FROM agent_site_faqs WHERE site_id = ${site.id} AND is_active = true ORDER BY sort_order ASC LIMIT 500`;
    for (const faq of faqs) {
      const terms = [faq.question, ...(faq.keywords as string[])];
      if (terms.some(term => term && input.includes(normalize(term)))) {
        return NextResponse.json({ reply: faq.answer, action: "reply", value: null }, { headers });
      }
    }
    return NextResponse.json({ reply: "لم أجد إجابة مؤكدة لهذا السؤال. يمكنك إعادة صياغته أو طلب التواصل مع فريق الدعم.", action: "handoff", value: null }, { headers });
  } catch (error) {
    console.error("public_agent_runtime_failed", error);
    return NextResponse.json({ error: "تعذر الرد حالياً. حاول مرة أخرى." }, { status: 500 });
  }
}
