import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const databaseConfigured = Boolean(process.env.DATABASE_URL);

  if (!databaseConfigured) {
    return NextResponse.json(
      { status: "degraded", service: "ai-agent-studio", database: "not_configured" },
      { status: 503 },
    );
  }

  try {
    const sql = neon(process.env.DATABASE_URL!);
    await sql`SELECT 1 AS ok`;
    return NextResponse.json({
      status: "ok",
      service: "ai-agent-studio",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { status: "degraded", service: "ai-agent-studio", database: "unreachable" },
      { status: 503 },
    );
  }
}
