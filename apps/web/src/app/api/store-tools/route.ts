import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { auth } from "@/lib/auth/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function getWorkspace() {
  const { data: session } = await auth.getSession();
  const user = session?.user as { id?: string; name?: string | null; email?: string | null } | undefined;
  if (!user?.id) return { response: NextResponse.json({ error: "يجب تسجيل الدخول أولاً" }, { status: 401 }) };
  if (!process.env.DATABASE_URL) return { response: NextResponse.json({ error: "قاعدة البيانات غير مهيأة" }, { status: 503 }) };
  const sql = neon(process.env.DATABASE_URL);
  const userId = String(user.id);
  const slug = `user-${userId.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 36) || "account"}`;
  const rows = await sql`
    WITH org AS (
      INSERT INTO organizations (name, slug)
      VALUES (${user.name || user.email || "My workspace"}, ${slug})
      ON CONFLICT (slug) DO UPDATE SET updated_at=now()
      RETURNING id
    ), member AS (
      INSERT INTO organization_members (organization_id,user_id,role)
      SELECT id,${userId},'owner' FROM org
      ON CONFLICT (organization_id,user_id) DO UPDATE SET user_id=EXCLUDED.user_id
      RETURNING organization_id
    ) SELECT organization_id FROM member LIMIT 1
  `;
  return { sql, organizationId: String(rows[0]?.organization_id || "") };
}

export async function GET() {
  try {
    const ws = await getWorkspace();
    if ("response" in ws) return ws.response;
    const tools = await ws.sql`SELECT id,name,price,currency,order_url,is_published,created_at FROM marketplace_tools WHERE organization_id=${ws.organizationId} ORDER BY created_at DESC`;
    return NextResponse.json({ tools });
  } catch (error) {
    console.error("store_tools_list_failed", error);
    return NextResponse.json({ error: "تعذر تحميل الأدوات" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const ws = await getWorkspace();
    if ("response" in ws) return ws.response;
    const body = await request.json().catch(() => null) as Record<string, unknown> | null;
    const name = typeof body?.name === "string" ? body.name.trim().slice(0,120) : "";
    const price = typeof body?.price === "number" ? body.price : Number(body?.price);
    const orderUrl = typeof body?.orderUrl === "string" ? body.orderUrl.trim().slice(0,1000) : "";
    const published = body?.isPublished === true;
    if (name.length < 2 || !Number.isFinite(price) || price < 0 || !/^https:\/\//i.test(orderUrl)) {
      return NextResponse.json({ error: "أدخل اسم الأداة وسعراً صحيحاً ورابط طلب يبدأ بـ https://" }, { status: 400 });
    }
    const rows = await ws.sql`
      INSERT INTO marketplace_tools (organization_id,name,price,order_url,is_published)
      VALUES (${ws.organizationId},${name},${price},${orderUrl},${published})
      RETURNING id,name,price,currency,order_url,is_published,created_at
    `;
    return NextResponse.json({ tool: rows[0] }, { status: 201 });
  } catch (error) {
    console.error("store_tool_create_failed", error);
    return NextResponse.json({ error: "تعذر حفظ الأداة. تأكد من تطبيق تحديث قاعدة البيانات." }, { status: 500 });
  }
}
