"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      const result = await authClient.signUp.email({ name, email, password });
      if (result.error) setError(result.error.message || "تعذر إنشاء الحساب.");
      else router.push("/dashboard");
    } catch {
      setError("حدث خطأ أثناء إنشاء الحساب. حاول مرة أخرى.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <Link href="/" className="auth-brand">✦ AI Agent Studio</Link>
        <div className="eyebrow">CREATE WORKSPACE</div>
        <h1>أنشئ حسابك</h1>
        <p className="auth-muted">ابدأ مساحة عملك الأولى لبناء وكلاء الذكاء الاصطناعي.</p>
        <form onSubmit={submit} className="auth-form">
          <label>الاسم<input autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="اسمك" /></label>
          <label>البريد الإلكتروني<input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" /></label>
          <label>كلمة المرور<input type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="8 أحرف على الأقل" /></label>
          {error ? <p className="auth-error" role="alert">{error}</p> : null}
          <button className="btn primary auth-submit" disabled={pending}>{pending ? "جارٍ إنشاء الحساب..." : "إنشاء الحساب"}</button>
        </form>
        <p className="auth-muted auth-foot">لديك حساب بالفعل؟ <Link href="/auth/sign-in">تسجيل الدخول</Link></p>
      </section>
    </main>
  );
}
