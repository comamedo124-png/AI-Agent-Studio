"use client";

import { useEffect, useState } from "react";

type Tool = { id: string; name: string; price: string | number; currency: string; order_url: string };

export default function ToolsPage() {
  const [tools, setTools] = useState<Tool[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch("/api/public/tools", { cache: "no-store" })
      .then(async (r) => { const d = await r.json(); if (!r.ok) throw new Error(d.error || "تعذر التحميل"); setTools(d.tools || []); })
      .catch(() => setTools([]))
      .finally(() => setLoading(false));
  }, []);
  return <main className="shell" dir="rtl">
    <header className="topbar"><a className="brand" href="/">✦ AI Agent Studio</a><a className="btn" href="/auth/sign-in">دخول الإدارة</a></header>
    <section className="welcome"><div><div className="eyebrow">TOOLS</div><h1>الأدوات المتاحة</h1></div></section>
    {loading ? <p className="lead">جارٍ تحميل الأدوات...</p> : tools.length === 0 ? <p className="lead">لا توجد أدوات منشورة حالياً.</p> :
      <section style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:14}}>
        {tools.map(tool => <article key={tool.id} className="card" style={{minHeight:0,display:"flex",alignItems:"center",justifyContent:"space-between",gap:16}}>
          <div><h2 style={{fontSize:18,margin:"0 0 10px"}}>{tool.name}</h2><strong style={{fontSize:20}}>{Number(tool.price).toLocaleString("ar-EG")} {tool.currency === "EGP" ? "ج.م" : tool.currency}</strong></div>
          <a className="btn primary" href={tool.order_url} target="_blank" rel="noopener noreferrer">اطلب</a>
        </article>)}
      </section>}
  </main>;
}
