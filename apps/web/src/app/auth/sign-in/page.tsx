"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      const result = await authClient.signIn.email({ email, password });
      if (result.error) setError(result.error.message || "تعذر تسجيل الدخول.");
      else router.push("/dashboard");
    } catch {
      setError("حدث خطأ أثناء تسجيل الدخول. حاول مرة أخرى.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <Link href="/" className="auth-brand">✦ AI Agent Studio</Link>
        <div className="eyebrow">WELCOME BACK</div>
        <h1>تسجيل الدخول</h1>
        <p className="auth-muted">ادخل إلى مساحة عملك وأكمل بناء وكلائك.</p>
        <form onSubmit={submit} className="auth-form">
          <label>البريد الإلكتروني<input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" /></label>
          <label>كلمة المرور<input type="password" autoComplete="current-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" /></label>
          {error ? <p className="auth-error" role="alert">{error}</p> : null}
          <button className="btn primary auth-submit" disabled={pending}>{pending ? "جارٍ الدخول..." : "دخول إلى المنصة"}</button>
        </form>
        <p className="auth-muted" style={{textAlign:"left"}}><Link href="/auth/forgot-password">نسيت كلمة المرور؟</Link></p><p className="auth-muted auth-foot">ليس لديك حساب؟ <Link href="/auth/sign-up">إنشاء حساب جديد</Link></p>
      </section>
    </main>
  );
}
