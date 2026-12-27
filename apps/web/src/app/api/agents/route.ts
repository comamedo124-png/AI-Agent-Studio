import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { auth } from "@/lib/auth/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type SessionUser = { id?: string; name?: string | null; email?: string | null };

async function getWorkspace() {
  const { data: session } = await auth.getSession();
  const user = session?.user as SessionUser | undefined;
  if (!user?.id) return { response: NextResponse.json({ error: "يجب تسجيل الدخول أولاً" }, { status: 401 }) };
  if (!process.env.DATABASE_URL) return { response: NextResponse.json({ error: "قاعدة البيانات غير مهيأة" }, { status: 503 }) };

  const userId = String(user.id);
  const slugPart = userId.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 36) || "account";
  const slug = `user-${slugPart}`;
  const sql = neon(process.env.DATABASE_URL);

  const rows = await sql`
    WITH org AS (
      INSERT INTO organizations (name, slug)
      VALUES (${user.name || user.email || "My workspace"}, ${slug})
      ON CONFLICT (slug) DO UPDATE SET updated_at = now()
      RETURNING id
    ), member AS (
      INSERT INTO organization_members (organization_id, user_id, role)
      SELECT id, ${userId}, 'owner' FROM org
      ON CONFLICT (organization_id, user_id) DO UPDATE SET user_id = EXCLUDED.user_id
      RETURNING organization_id
    )
    SELECT organization_id FROM member LIMIT 1
  `;
  return { sql, userId, organizationId: rows[0]?.organization_id as string | undefined };
}

export async function GET() {
  try {
    const workspace = await getWorkspace();
    if ("response" in workspace) return workspace.response;
    if (!workspace.organizationId) return NextResponse.json({ agents: [] });
    const agents = await workspace.sql`
      SELECT a.id, a.name, a.description, a.status, a.created_at, a.updated_at,
             v.version, v.instructions, v.model_provider, v.model_name
      FROM agents a
      LEFT JOIN LATERAL (
        SELECT version, instructions, model_provider, model_name
        FROM agent_versions WHERE agent_id = a.id
        ORDER BY version DESC LIMIT 1
      ) v ON true
      WHERE a.organization_id = ${workspace.organizationId}
      ORDER BY a.updated_at DESC
    `;
    return NextResponse.json({ agents });
  } catch (error) {
    console.error("agents_list_failed", error);
    return NextResponse.json({ error: "تعذر تحميل الوكلاء حالياً" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const workspace = await getWorkspace();
    if ("response" in workspace) return workspace.response;
    const body = await request.json().catch(() => null) as Record<string, unknown> | null;
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const description = typeof body?.description === "string" ? body.description.trim() : "";
    const instructions = typeof body?.instructions === "string" ? body.instructions.trim() : "";
    const modelProvider = typeof body?.modelProvider === "string" ? body.modelProvider : "openai";
    const modelName = typeof body?.modelName === "string" ? body.modelName : "gpt-4.1-mini";

    if (name.length < 2 || name.length > 80) {
      return NextResponse.json({ error: "اسم الوكيل يجب أن يكون بين حرفين و80 حرفاً" }, { status: 400 });
    }
    if (description.length > 500 || instructions.length > 20000) {
      return NextResponse.json({ error: "الوصف أو التعليمات تجاوزت الحد المسموح" }, { status: 400 });
    }
    if (!["openai", "anthropic", "google", "openai-compatible"].includes(modelProvider)) {
      return NextResponse.json({ error: "مزود النموذج غير مدعوم" }, { status: 400 });
    }
    if (!workspace.organizationId) {
      return NextResponse.json({ error: "تعذر تجهيز مساحة العمل" }, { status: 500 });
    }

    const rows = await workspace.sql`
      WITH new_agent AS (
        INSERT INTO agents (organization_id, name, description, created_by)
        VALUES (${workspace.organizationId}, ${name}, ${description || null}, ${workspace.userId})
        RETURNING id, name, description, status, created_at, updated_at
      ), new_version AS (
        INSERT INTO agent_versions
          (agent_id, version, instructions, model_provider, model_name, created_by)
        SELECT id, 1, ${instructions}, ${modelProvider}, ${modelName}, ${workspace.userId}
        FROM new_agent
        RETURNING id, agent_id, version, instructions, model_provider, model_name
      )
      SELECT a.*, v.version, v.instructions, v.model_provider, v.model_name
      FROM new_agent a JOIN new_version v ON v.agent_id = a.id
    `;
    return NextResponse.json({ agent: rows[0] }, { status: 201 });
  } catch (error) {
    console.error("agent_create_failed", error);
    return NextResponse.json({ error: "تعذر إنشاء الوكيل حالياً" }, { status: 500 });
  }
}
