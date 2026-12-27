import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import SignOutButton from "./sign-out-button";
import AgentsWorkspace from "./agents-workspace";

export default async function DashboardPage() {
  const { data: session } = await auth.getSession();
  if (!session?.user) redirect("/auth/sign-in");

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand"><span className="brand-mark">✦</span><span>AI Agent Studio</span></div>
        <div className="top-actions"><span className="pill">{session.user.name || session.user.email}</span><SignOutButton /></div>
      </header>
      <section className="welcome">
        <div><div className="eyebrow">YOUR WORKSPACE</div><h1>أهلًا، <span className="gradient">{session.user.name || "بك"}</span></h1><p className="lead">أنشئ وكلاء الذكاء الاصطناعي، احفظ تعليماتهم وإصداراتهم، وتابع مساحة عملك.</p></div>
        <div className="workspace-chip"><span className="dot"/> الحساب نشط</div>
      </section>
      <AgentsWorkspace />
    </main>
  );
}
