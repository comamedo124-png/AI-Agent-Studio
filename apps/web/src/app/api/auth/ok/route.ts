import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { data: session } = await auth.getSession();
    return NextResponse.json({ status: "ok", provider: "neon-managed-auth", authenticated: Boolean(session?.user) });
  } catch {
    return NextResponse.json({ status: "degraded", provider: "neon-managed-auth" }, { status: 503 });
  }
}
