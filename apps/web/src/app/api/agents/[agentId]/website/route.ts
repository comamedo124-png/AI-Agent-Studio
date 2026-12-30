import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { auth } from "@/lib/auth/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type User = { id?: string };
type Context = { params: Promise<{ agentId: string }> };

async function workspace() {
  const { data: session } = await auth.getSession();
  const user = session?.user as User | undefined;
  if (!user?.id) return { response: NextResponse.json({ error: "يجب تسجيل الدخول أولاً" }, { status: 401 }) };
  if (!process.env.DATABASE_URL) return { response: NextResponse.json({ error: "قاعدة البيانات غير مهيأة" }, { status: 503 }) };
  const sql = neon(process.env.DATABASE_URL);
  const rows = await sql`SELECT organization_id FROM organization_members WHERE user_id = ${String(user.id)} AND role IN ('owner','admin','builder') LIMIT 1`;
  if (!rows[0]) return { response: NextResponse.json({ error: "لا توجد مساحة عمل بصلاحية مناسبة" }, { status: 403 }) };
  return { sql, organizationId: String(rows[0].organization_id) };
}

export async function GET(_request: NextRequest, context: Context) {
  try {
    const ws = await workspace();
    if ("response" in ws) return ws.response;
    const { agentId } = await context.params;
    const rows = await ws.sql`
      SELECT s.id, s.public_key, s.site_name, s.allowed_domains, s.welcome_message,
             s.primary_color, s.language, s.is_enabled
      FROM agent_sites s JOIN agents a ON a.id=s.agent_id
      WHERE s.agent_id=${agentId} AND s.organization_id=${ws.organizationId} LIMIT 1
    `;
    if (!rows[0]) return NextResponse.json({ websiteAgent: null });
    return NextResponse.json({ websiteAgent: rows[0], embedCode: `<script src="https://ai-agent-studio-blue.vercel.app/agent-widget.js" data-agent-key="${rows[0].public_key}" defer></script>` });
  } catch (error) {
    console.error("website_agent_get_failed", error);
    return NextResponse.json({ error: "تعذر تحميل إعدادات وكيل الموقع" }, { status: 500 });
  }
}

export async function POST(request: NextRequest, context: Context) {
  try {
    const ws = await workspace();
    if ("response" in ws) return ws.response;
    const { agentId } = await context.params;
    const body = await request.json().catch(() => null) as Record<string, unknown> | null;
    const siteName = typeof body?.siteName === "string" ? body.siteName.trim().slice(0, 120) : "";
    const domains = Array.isArray(body?.domains) ? body.domains.filter((v): v is string => typeof v === "string").map(v => v.trim().toLowerCase()).filter(v => /^[a-z0-9.-]+$/.test(v) && v.includes(".")).slice(0, 20) : [];
    const welcome = typeof body?.welcomeMessage === "string" ? body.welcomeMessage.trim().slice(0, 500) : "أهلاً بك! كيف يمكنني مساعدتك؟";
    const color = typeof body?.primaryColor === "string" && /^#[0-9a-fA-F]{6}$/.test(body.primaryColor) ? body.primaryColor : "#0f766e";
    if (siteName.length < 2 || domains.length === 0) return NextResponse.json({ error: "أدخل اسم الموقع ونطاقاً واحداً صحيحاً على الأقل" }, { status: 400 });
    const owned = await ws.sql`SELECT id FROM agents WHERE id=${agentId} AND organization_id=${ws.organizationId} LIMIT 1`;
    if (!owned[0]) return NextResponse.json({ error: "الوكيل غير موجود في مساحة العمل" }, { status: 404 });
    const rows = await ws.sql`
      INSERT INTO agent_sites (organization_id, agent_id, site_name, allowed_domains, welcome_message, primary_color, is_enabled)
      VALUES (${ws.organizationId}, ${agentId}, ${siteName}, ${domains}, ${welcome}, ${color}, true)
      ON CONFLICT (agent_id) DO UPDATE SET
        site_name=EXCLUDED.site_name, allowed_domains=EXCLUDED.allowed_domains,
        welcome_message=EXCLUDED.welcome_message, primary_color=EXCLUDED.primary_color,
        is_enabled=true, updated_at=now()
      RETURNING id, public_key, site_name, allowed_domains, welcome_message, primary_color, is_enabled
    `;
    await ws.sql`UPDATE agents SET status='active', updated_at=now() WHERE id=${agentId} AND organization_id=${ws.organizationId}`;
    return NextResponse.json({ websiteAgent: rows[0], embedCode: `<script src="https://ai-agent-studio-blue.vercel.app/agent-widget.js" data-agent-key="${rows[0].public_key}" defer></script>` }, { status: 201 });
  } catch (error) {
    console.error("website_agent_publish_failed", error);
    return NextResponse.json({ error: "تعذر نشر وكيل الموقع حالياً" }, { status: 500 });
  }
}
