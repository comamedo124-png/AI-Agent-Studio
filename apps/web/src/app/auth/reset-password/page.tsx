"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";

export default function ResetPasswordPage() {
  const [token,setToken]=useState("");
  const [password,setPassword]=useState("");
  const [confirm,setConfirm]=useState("");
  const [error,setError]=useState("");
  const [done,setDone]=useState(false);
  const [pending,setPending]=useState(false);
  useEffect(()=>{setToken(new URLSearchParams(window.location.search).get("token")||"");},[]);
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();setError("");
    if(password.length<8){setError("كلمة المرور يجب ألا تقل عن 8 أحرف.");return;}
    if(password!==confirm){setError("كلمتا المرور غير متطابقتين.");return;}
    if(!token){setError("رابط الاستعادة غير صالح أو انتهت صلاحيته. اطلب رابطاً جديداً.");return;}
    setPending(true);
    try{
      const result = await authClient.resetPassword({newPassword:password,token});
      if (result.error) throw new Error(result.error.message || "تعذر تغيير كلمة المرور.");
      setDone(true);
    }catch(err){console.error("password_reset_failed",err);setError(err instanceof Error ? err.message : "تعذر تغيير كلمة المرور. قد يكون الرابط منتهي الصلاحية؛ اطلب رابطاً جديداً.");}
    finally{setPending(false);}
  }
  return <main className="auth-shell"><section className="auth-card">
    <Link href="/" className="auth-brand">✦ AI Agent Studio</Link>
    <div className="eyebrow">SECURE PASSWORD RESET</div><h1>تعيين كلمة مرور جديدة</h1>
    {done?<><p className="auth-muted" role="status">تم تحديث كلمة المرور بنجاح. يمكنك تسجيل الدخول الآن.</p><Link className="btn primary auth-submit" href="/auth/sign-in">الذهاب لتسجيل الدخول</Link></>:<>
      <p className="auth-muted">اختر كلمة مرور جديدة لا تقل عن 8 أحرف.</p>
      <form className="auth-form" onSubmit={submit}>
        <label>كلمة المرور الجديدة<input type="password" required minLength={8} autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)}/></label>
        <label>تأكيد كلمة المرور<input type="password" required minLength={8} autoComplete="new-password" value={confirm} onChange={e=>setConfirm(e.target.value)}/></label>
        {error&&<p className="auth-error" role="alert">{error}</p>}
        <button className="btn primary auth-submit" disabled={pending}>{pending?"جارٍ التحديث...":"حفظ كلمة المرور الجديدة"}</button>
      </form></>}
  </section></main>;
}
