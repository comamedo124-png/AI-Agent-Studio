"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";

export default function ForgotPasswordPage() {
  const [email,setEmail]=useState("");
  const [error,setError]=useState("");
  const [sent,setSent]=useState(false);
  const [pending,setPending]=useState(false);
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();setError("");setPending(true);
    try{
      const result = await authClient.requestPasswordReset({email,redirectTo:`${window.location.origin}/auth/reset-password`});
      if (result.error) throw new Error(result.error.message || "تعذر إرسال رابط الاستعادة.");
      setSent(true);
    }catch(err){console.error("password_reset_request_failed",err);setError(err instanceof Error ? err.message : "تعذر إرسال رابط الاستعادة. تحقق من البريد وحاول مرة أخرى.");}
    finally{setPending(false);}
  }
  return <main className="auth-shell"><section className="auth-card">
    <Link href="/" className="auth-brand">✦ AI Agent Studio</Link>
    <div className="eyebrow">ACCOUNT RECOVERY</div><h1>استعادة كلمة المرور</h1>
    {sent?<p className="auth-muted" role="status">إذا كان البريد مسجلاً، ستصلك رسالة تحتوي على رابط آمن لإعادة تعيين كلمة المرور. تحقق من صندوق الوارد والرسائل غير المرغوب فيها.</p>:<>
      <p className="auth-muted">أدخل البريد المرتبط بحسابك وسنرسل لك رابط إعادة التعيين.</p>
      <form className="auth-form" onSubmit={submit}><label>البريد الإلكتروني<input type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com"/></label>
        {error&&<p className="auth-error" role="alert">{error}</p>}
        <button className="btn primary auth-submit" disabled={pending}>{pending?"جارٍ الإرسال...":"إرسال رابط الاستعادة"}</button>
      </form></>}
    <p className="auth-muted auth-foot"><Link href="/auth/sign-in">العودة لتسجيل الدخول</Link></p>
  </section></main>;
}
