import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { generateText } from "ai";
import { auth } from "@/lib/auth/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type SessionUser = { id?: string; name?: string | null; email?: string | null };

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  let sql: ReturnType<typeof neon> | undefined;
  let runId: string | undefined;
  try {
    const { data: session } = await auth.getSession();
    const user = session?.user as SessionUser | undefined;
    if (!user?.id) return NextResponse.json({ error: "يجب تسجيل الدخول أولاً" }, { status: 401 });
    if (!process.env.DATABASE_URL) return NextResponse.json({ error: "قاعدة البيانات غير مهيأة" }, { status: 503 });

    const body = await request.json().catch(() => null) as { input?: unknown } | null;
    const input = typeof body?.input === "string" ? body.input.trim() : "";
    if (!input || input.length > 12000) {
      return NextResponse.json({ error: "أدخل طلباً من 1 إلى 12000 حرف" }, { status: 400 });
    }

    const { id: agentId } = await context.params;
    const userId = String(user.id);
    const slugPart = userId.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 36) || "account";
    const orgSlug = `user-${slugPart}`;
    sql = neon(process.env.DATABASE_URL);

    const rows = await sql`
      SELECT a.id, a.name, a.organization_id, v.id AS version_id,
             v.instructions, v.model_provider, v.model_name
      FROM agents a
      JOIN organizations o ON o.id = a.organization_id AND o.slug = ${orgSlug}
      JOIN organization_members m ON m.organization_id = o.id AND m.user_id = ${userId}
      JOIN LATERAL (
        SELECT id, instructions, model_provider, model_name
        FROM agent_versions WHERE agent_id = a.id
        ORDER BY version DESC LIMIT 1
      ) v ON true
      WHERE a.id = ${agentId}::uuid
      LIMIT 1
    `;
    const agentRows = rows as unknown as Array<{ id: string; name: string; organization_id: string; version_id: string; instructions: string; model_provider: string | null; model_name: string | null }>;
    const agent = agentRows[0];
    if (!agent) return NextResponse.json({ error: "الوكيل غير موجود أو لا تملك صلاحية تشغيله" }, { status: 404 });

    const provider = agent.model_provider || "openai";
    const modelName = agent.model_name || "gpt-4.1-mini";
    if (!["openai", "anthropic", "google"].includes(provider)) {
      return NextResponse.json({ error: "هذا المزود يحتاج إعداد تكامل خاص قبل التشغيل" }, { status: 400 });
    }
    const model = modelName.includes("/") ? modelName : `${provider}/${modelName}`;

    const created = await sql`
      INSERT INTO agent_runs (organization_id, agent_id, agent_version_id, status, input, started_at)
      VALUES (${agent.organization_id}, ${agent.id}::uuid, ${agent.version_id}::uuid, 'running', ${JSON.stringify({ text: input })}::jsonb, now())
      RETURNING id
    `;
    const createdRows = created as unknown as Array<{ id: string }>;
    runId = String(createdRows[0].id);

    const result = await generateText({
      model,
      system: agent.instructions || "أنت مساعد ذكي ودقيق. أجب بوضوح ولا تخترع الحقائق.",
      prompt: input,
      maxOutputTokens: 1200,
    });
    const output = { text: result.text, usage: result.usage };
    await sql`
      UPDATE agent_runs
      SET status = 'succeeded', output = ${JSON.stringify(output)}::jsonb, finished_at = now()
      WHERE id = ${runId}::uuid AND organization_id = ${agent.organization_id}
    `;
    return NextResponse.json({ runId, output });
  } catch (error) {
    console.error("agent_run_failed", error);
    if (sql && runId) {
      try {
        await sql`UPDATE agent_runs SET status = 'failed', error = ${JSON.stringify({ message: "Model execution failed" })}::jsonb, finished_at = now() WHERE id = ${runId}::uuid`;
      } catch (updateError) {
        console.error("agent_run_status_update_failed", updateError);
      }
    }
    return NextResponse.json({ error: "تعذر تشغيل الوكيل. تحقق من إعداد AI Gateway ورصيد الاستخدام." }, { status: 502 });
  }
}
