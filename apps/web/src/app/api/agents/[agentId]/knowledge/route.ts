import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { auth } from "@/lib/auth/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ agentId: string }> };

async function getOwnedSite(agentId: string) {
  const { data: session } = await auth.getSession();
  const user = session?.user as { id?: string } | undefined;
  if (!user?.id) return { response: NextResponse.json({ error: "يجب تسجيل الدخول أولاً" }, { status: 401 }) };
  if (!process.env.DATABASE_URL) return { response: NextResponse.json({ error: "قاعدة البيانات غير مهيأة" }, { status: 503 }) };
  const sql = neon(process.env.DATABASE_URL);
  const rows = await sql`
    SELECT s.id FROM agent_sites s
    JOIN organization_members m ON m.organization_id=s.organization_id
    WHERE s.agent_id=${agentId} AND m.user_id=${String(user.id)}
      AND m.role IN ('owner','admin','builder') LIMIT 1
  `;
  if (!rows[0]) return { response: NextResponse.json({ error: "وكيل الموقع غير موجود أو لا تملك صلاحية إدارته" }, { status: 404 }) };
  return { sql, siteId: String(rows[0].id) };
}

export async function GET(_request: NextRequest, context: Context) {
  try {
    const { agentId } = await context.params;
    const owned = await getOwnedSite(agentId);
    if ("response" in owned) return owned.response;
    const [faqs, rules] = await Promise.all([
      owned.sql`SELECT id, question, answer, keywords, sort_order, is_active FROM agent_site_faqs WHERE site_id=${owned.siteId} ORDER BY sort_order, created_at DESC`,
      owned.sql`SELECT id, name, keywords, response, action_type, action_value, priority, is_active FROM agent_site_rules WHERE site_id=${owned.siteId} ORDER BY priority, created_at DESC`
    ]);
    return NextResponse.json({ faqs, rules });
  } catch (error) {
    console.error("website_agent_knowledge_get_failed", error);
    return NextResponse.json({ error: "تعذر تحميل قاعدة المعرفة" }, { status: 500 });
  }
}

export async function POST(request: NextRequest, context: Context) {
  try {
    const { agentId } = await context.params;
    const owned = await getOwnedSite(agentId);
    if ("response" in owned) return owned.response;
    const body = await request.json().catch(() => null) as Record<string, unknown> | null;
    const type = body?.type;
    const keywords = Array.isArray(body?.keywords) ? body.keywords.filter((x): x is string => typeof x === "string").map(x => x.trim()).filter(Boolean).slice(0, 30) : [];
    if (type === "faq") {
      const question = typeof body?.question === "string" ? body.question.trim().slice(0, 500) : "";
      const answer = typeof body?.answer === "string" ? body.answer.trim().slice(0, 3000) : "";
      if (!question || !answer) return NextResponse.json({ error: "السؤال والإجابة مطلوبان" }, { status: 400 });
      const rows = await owned.sql`INSERT INTO agent_site_faqs (site_id, question, answer, keywords) VALUES (${owned.siteId}, ${question}, ${answer}, ${keywords}) RETURNING id, question, answer, keywords`;
      return NextResponse.json({ item: rows[0] }, { status: 201 });
    }
    if (type === "rule") {
      const name = typeof body?.name === "string" ? body.name.trim().slice(0, 120) : "";
      const response = typeof body?.response === "string" ? body.response.trim().slice(0, 2000) : "";
      const action = body?.actionType === "navigate" || body?.actionType === "handoff" ? body.actionType : "reply";
      const value = typeof body?.actionValue === "string" ? body.actionValue.trim().slice(0, 500) : null;
      if (!name || !response || !keywords.length) return NextResponse.json({ error: "اسم القاعدة والكلمات المفتاحية والرد مطلوبة" }, { status: 400 });
      if (action === "navigate" && (!value || !/^https:\/\//i.test(value))) return NextResponse.json({ error: "رابط الانتقال يجب أن يبدأ بـ https://" }, { status: 400 });
      const rows = await owned.sql`INSERT INTO agent_site_rules (site_id, name, keywords, response, action_type, action_value) VALUES (${owned.siteId}, ${name}, ${keywords}, ${response}, ${action}, ${value}) RETURNING id, name, keywords, response, action_type, action_value`;
      return NextResponse.json({ item: rows[0] }, { status: 201 });
    }
    return NextResponse.json({ error: "نوع المحتوى غير مدعوم" }, { status: 400 });
  } catch (error) {
    console.error("website_agent_knowledge_create_failed", error);
    return NextResponse.json({ error: "تعذر حفظ قاعدة المعرفة" }, { status: 500 });
  }
}
