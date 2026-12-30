import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth/server";
import SignOutButton from "./sign-out-button";
import AgentsWorkspace from "./agents-workspace";
import ToolsManager from "./tools-manager";

export default async function DashboardPage() {
  const { data: session } = await auth.getSession();
  if (!session?.user) redirect("/auth/sign-in");

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand"><span className="brand-mark">✦</span><span>AI Agent Studio</span></div>
        <div className="top-actions"><Link className="pill" href="/dashboard/website-assistant">استديو مساعد المواقع</Link><Link className="pill" href="/tools">صفحة الأدوات</Link><span className="pill">{session.user.name || session.user.email}</span><SignOutButton /></div>
      </header>
      <section className="welcome">
        <div><div className="eyebrow">YOUR WORKSPACE</div><h1>أهلًا، <span className="gradient">{session.user.name || "بك"}</span></h1><p className="lead">أنشئ وكلاءك، جهّز مساعد الموقع، وانشر أدواتك للبيع من لوحة تحكم واحدة.</p></div>
        <div className="workspace-chip"><span className="dot"/> الحساب نشط</div>
      </section>
      <div className="section-head"><h2>استديو بناء الوكلاء</h2><span className="pill">إدارة وتشغيل</span></div>
      <AgentsWorkspace />
      <div className="section-head"><h2>استديو مساعد المواقع</h2><Link className="pill" href="/dashboard/website-assistant">فتح الاستديو ←</Link></div>
      <p className="lead">إنشاء مساعد الموقع، ربط الدومين، إضافة الأسئلة والقواعد، واستخراج كود التثبيت.</p>
      <div className="section-head"><h2>نشر الأدوات وبيعها</h2><Link className="pill" href="/tools">معاينة صفحة الأدوات ←</Link></div>
      <ToolsManager />
    </main>
  );
}
