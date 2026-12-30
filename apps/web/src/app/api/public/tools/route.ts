import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!process.env.DATABASE_URL) return NextResponse.json({ tools: [] }, { status: 503 });
  try {
    const sql = neon(process.env.DATABASE_URL);
    const tools = await sql`SELECT id,name,price,currency,order_url FROM marketplace_tools WHERE is_published=true ORDER BY created_at DESC`;
    return NextResponse.json({ tools }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
  } catch (error) {
    console.error("public_tools_list_failed", error);
    return NextResponse.json({ error: "تعذر تحميل الأدوات" }, { status: 500 });
  }
}
