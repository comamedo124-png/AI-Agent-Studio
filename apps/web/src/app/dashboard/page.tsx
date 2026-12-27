import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import SignOutButton from "./sign-out-button";

export default async function DashboardPage() {
  const { data: session } = await auth.getSession({ headers: await headers() });
  if (!session?.user) redirect("/auth/sign-in");

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand"><span className="brand-mark">✦</span><span>AI Agent Studio</span></div>
        <div className="top-actions"><span className="pill">{session.user.name || session.user.email}</span><SignOutButton /></div>
      </header>
      <section className="welcome">
        <div><div className="eyebrow">YOUR WORKSPACE</div><h1>أهلًا، <span className="gradient">{session.user.name || "بك"}</span></h1><p className="lead">تم تسجيل الدخول بنجاح. مساحة العمل جاهزة لاستكمال إعداد الوكلاء.</p></div>
        <div className="workspace-chip"><span className="dot"/> الحساب نشط</div>
      </section>
      <section className="metrics">
        <article className="metric"><span>الوكلاء</span><strong>0</strong><small>ابدأ بإنشاء أول وكيل</small></article>
        <article className="metric"><span>التشغيلات</span><strong>0</strong><small>ستظهر سجلات التنفيذ هنا</small></article>
        <article className="metric"><span>قاعدة البيانات</span><strong className="metric-ok">متصلة</strong><small>Neon PostgreSQL</small></article>
      </section>
      <section className="next-step"><div><div className="eyebrow">NEXT STEP</div><h2>محرر الوكلاء قيد البناء</h2><p>سيتم ربط إنشاء الوكلاء وحفظ الإصدارات وتشغيلها في الخطوة التالية.</p></div><span className="next-icon">✧</span></section>
    </main>
  );
}
