"use client";

import { useEffect, useState } from "react";

type Tool = { id:string; name:string; price:string|number; currency:string; order_url:string; is_published:boolean };
export default function ToolsManager() {
  const [tools,setTools]=useState<Tool[]>([]);
  const [name,setName]=useState("");
  const [price,setPrice]=useState("");
  const [url,setUrl]=useState("");
  const [published,setPublished]=useState(true);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  async function load(){try{const r=await fetch("/api/store-tools",{cache:"no-store"});const d=await r.json();if(!r.ok)throw new Error(d.error);setTools(d.tools||[]);}catch(e){setError(e instanceof Error?e.message:"تعذر تحميل الأدوات");}}
  useEffect(()=>{void load();},[]);
  async function save(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");setNotice("");try{const r=await fetch("/api/store-tools",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,price:Number(price),orderUrl:url,isPublished:published})});const d=await r.json();if(!r.ok)throw new Error(d.error||"تعذر الحفظ");setTools(v=>[d.tool,...v]);setName("");setPrice("");setUrl("");setNotice("تمت إضافة الأداة إلى قائمة الأدوات.");}catch(e){setError(e instanceof Error?e.message:"تعذر حفظ الأداة");}finally{setBusy(false);}}
  const field:React.CSSProperties={width:"100%",padding:12,borderRadius:10,border:"1px solid var(--line)",background:"#090e1a",color:"white",font:"inherit"};
  return <section style={{marginTop:24,display:"grid",gridTemplateColumns:"minmax(0,1fr) minmax(0,1fr)",gap:18}}>
    <div className="card"><div className="eyebrow">PUBLISH A TOOL</div><h2>إضافة أداة للبيع</h2><form onSubmit={save} style={{display:"grid",gap:12}}>
      <label>اسم الأداة<input required minLength={2} maxLength={120} style={field} value={name} onChange={e=>setName(e.target.value)} placeholder="مثال: مساعد خدمة العملاء"/></label>
      <label>السعر بالجنيه المصري<input required type="number" min="0" step="0.01" style={field} value={price} onChange={e=>setPrice(e.target.value)} placeholder="499"/></label>
      <label>رابط الطلب<input required type="url" style={field} value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://example.com/order"/></label>
      <label style={{display:"flex",alignItems:"center",gap:8}}><input type="checkbox" checked={published} onChange={e=>setPublished(e.target.checked)}/> نشر الأداة مباشرة</label>
      {error&&<p role="alert" style={{color:"#ff9eaa"}}>{error}</p>}{notice&&<p role="status" style={{color:"#58e0bd"}}>{notice}</p>}
      <button className="btn primary" disabled={busy}>{busy?"جارٍ الحفظ...":"حفظ ونشر الأداة"}</button>
    </form></div>
    <div className="card"><div className="eyebrow">YOUR CATALOG</div><h2>الأدوات المنشورة</h2>{tools.length===0?<p className="lead">لم تضف أدوات بعد.</p>:tools.map(t=><div key={t.id} style={{padding:"13px 0",borderBottom:"1px solid var(--line)",display:"flex",justifyContent:"space-between",gap:10}}><div><b>{t.name}</b><div style={{color:"#aab5c8",fontSize:13,marginTop:6}}>{Number(t.price).toLocaleString("ar-EG")} ج.م</div></div><span className="pill">{t.is_published?"منشورة":"مسودة"}</span></div>)}</div>
    <style jsx>{`@media(max-width:760px){section{grid-template-columns:1fr!important}}`}</style>
  </section>;
}
