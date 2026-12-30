 "use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type Agent = { id: string; name: string; description?: string | null; status: string };
type Site = { public_key: string; site_name: string; allowed_domains: string[]; welcome_message: string; primary_color: string; is_enabled: boolean };
type FAQ = { id: string; question: string; answer: string; keywords: string[] };
type Rule = { id: string; name: string; keywords: string[]; response: string; action_type: string; action_value?: string | null };

const API = "";
const initialFAQ = { question: "", answer: "", keywords: "" };

export default function WebsiteAssistantPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [agentId, setAgentId] = useState("");
  const [site, setSite] = useState<Site | null>(null);
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [rules, setRules] = useState<Rule[]>([]);
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [siteName, setSiteName] = useState("");
  const [domains, setDomains] = useState("");
  const [welcome, setWelcome] = useState("أهلاً بك! أنا مساعد الموقع، كيف يمكنني مساعدتك؟");
  const [color, setColor] = useState("#8b7cff");
  const [faq, setFaq] = useState(initialFAQ);
  const [rule, setRule] = useState({ name: "", keywords: "", response: "", actionType: "reply", actionValue: "" });
  const [embed, setEmbed] = useState("");

  async function request(url: string, options?: RequestInit) {
    const response = await fetch(API + url, { ...options, headers: { "Content-Type": "application/json", ...(options?.headers || {}) } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "حدث خطأ غير متوقع");
    return data;
  }

  async function loadAgents() {
    setLoading(true); setError("");
    try {
      const data = await request("/api/agents");
      setAgents(data.agents || []);
      if (data.agents?.length) setAgentId(data.agents[0].id);
    } catch (e) { setError(e instanceof Error ? e.message : "تعذر تحميل الوكلاء"); }
    finally { setLoading(false); }
  }

  async function loadAgentDetails(id: string) {
    if (!id) return;
    setBusy(true); setError("");
    try {
      const [website, knowledge] = await Promise.all([
        request(`/api/agents/${id}/website`),
        request(`/api/agents/${id}/knowledge`).catch(() => ({ faqs: [], rules: [] }))
      ]);
      const s = website.websiteAgent as Site | null;
      setSite(s);
      setEmbed(website.embedCode || "");
      if (s) {
        setSiteName(s.site_name || "");
        setDomains((s.allowed_domains || []).join(", "));
        setWelcome(s.welcome_message || "");
        setColor(s.primary_color || "#8b7cff");
      }
      setFaqs(knowledge.faqs || []);
      setRules(knowledge.rules || []);
    } catch (e) { setError(e instanceof Error ? e.message : "تعذر تحميل إعدادات المساعد"); }
    finally { setBusy(false); }
  }

  useEffect(() => { loadAgents(); }, []);
  useEffect(() => { if (agentId) loadAgentDetails(agentId); else { setSite(null); setFaqs([]); setRules([]); } }, [agentId]);

  const selectedAgent = useMemo(() => agents.find(a => a.id === agentId), [agents, agentId]);

  async function createAgent() {
    setBusy(true); setError("");
    try {
      const data = await request("/api/agents", { method: "POST", body: JSON.stringify({
        name: siteName.trim() || "مساعد موقعي",
        description: "مساعد خدمة عملاء للموقع يعمل بقواعد وأسئلة محددة دون نموذج مدفوع.",
        instructions: "Deterministic website assistant. Answer only from configured FAQs and rules.",
        modelProvider: "google", modelName: "deterministic-rules-v1"
      }) });
      const a = data.agent as Agent;
      setAgents(prev => [a, ...prev]); setAgentId(a.id); setStep(1);
      setNotice("تم إنشاء المساعد. أكمل بيانات الموقع ثم احفظها.");
    } catch (e) { setError(e instanceof Error ? e.message : "تعذر إنشاء المساعد"); }
    finally { setBusy(false); }
  }

  async function saveWebsite() {
    if (!agentId) { setError("أنشئ مساعداً أولاً"); return; }
    setBusy(true); setError(""); setNotice("");
    try {
      const data = await request(`/api/agents/${agentId}/website`, { method: "POST", body: JSON.stringify({
        siteName, domains: domains.split(/[،,\\n]/).map(x => x.trim()).filter(Boolean),
        welcomeMessage: welcome, primaryColor: color
      }) });
      setSite(data.websiteAgent); setEmbed(data.embedCode); setNotice("تم حفظ إعدادات الموقع وتجهيز المساعد للنشر.");
      setStep(2);
    } catch (e) { setError(e instanceof Error ? e.message : "تعذر حفظ إعدادات الموقع"); }
    finally { setBusy(false); }
  }

  async function addFAQ() {
    if (!agentId) return;
    setBusy(true); setError("");
    try {
      const data = await request(`/api/agents/${agentId}/knowledge`, { method: "POST", body: JSON.stringify({
        type: "faq", question: faq.question, answer: faq.answer,
        keywords: faq.keywords.split(/[،,\\n]/).map(x => x.trim()).filter(Boolean)
      }) });
      setFaqs(prev => [...prev, data.item]); setFaq(initialFAQ); setNotice("تمت إضافة السؤال والإجابة.");
    } catch (e) { setError(e instanceof Error ? e.message : "تعذر إضافة السؤال"); }
    finally { setBusy(false); }
  }

  async function addRule() {
    if (!agentId) return;
    setBusy(true); setError("");
    try {
      const data = await request(`/api/agents/${agentId}/knowledge`, { method: "POST", body: JSON.stringify({
        type: "rule", name: rule.name, response: rule.response,
        keywords: rule.keywords.split(/[،,\\n]/).map(x => x.trim()).filter(Boolean),
        actionType: rule.actionType, actionValue: rule.actionValue || undefined
      }) });
      setRules(prev => [...prev, data.item]); setRule({ name: "", keywords: "", response: "", actionType: "reply", actionValue: "" }); setNotice("تم حفظ قاعدة الرد.");
    } catch (e) { setError(e instanceof Error ? e.message : "تعذر إضافة القاعدة"); }
    finally { setBusy(false); }
  }

  const steps = ["إنشاء المساعد", "ربط الموقع", "قاعدة المعرفة", "التثبيت"];
  return <main className="wa-shell">
    <header className="wa-top"><Link href="/dashboard" className="wa-brand"><span>✦</span> AI Agent Studio</Link><div className="wa-top-right"><span className="wa-chip">مساعد المواقع</span><Link href="/dashboard">العودة إلى لوحة التحكم</Link></div></header>
    <section className="wa-hero"><div><div className="wa-eyebrow">WEBSITE ASSISTANT BUILDER</div><h1>أنشئ مساعد موقعك <em>بنفسك</em></h1><p>أجب عن أسئلة زوارك، وجّههم للصفحات الصحيحة، واستقبل طلبات الدعم. لا تحتاج إلى مبرمج أو مفتاح API مدفوع.</p></div><div className="wa-live"><i/> محرك قواعد سريع ومستقل</div></section>
    <div className="wa-layout">
      <aside className="wa-side"><div className="wa-side-title">خطوات الإعداد</div>{steps.map((s, i) => <button key={s} onClick={() => setStep(i)} className={step === i ? "wa-step active" : "wa-step"}><b>{i + 1}</b><span>{s}</span><small>{i < step ? "✓" : "›"}</small></button>)}<div className="wa-side-note"><strong>معلومة</strong><p>يمكنك تعديل الأسئلة والردود والدومينات في أي وقت بعد النشر.</p></div></aside>
      <section className="wa-main">
        {error && <div className="wa-alert error">{error}</div>}{notice && <div className="wa-alert success">{notice}</div>}
        {loading ? <div className="wa-panel">جارٍ تحميل مساحة العمل...</div> : <>
        {step === 0 && <div className="wa-panel"><div className="wa-panel-head"><div><span className="wa-kicker">الخطوة 01</span><h2>ابدأ بإنشاء مساعدك</h2><p>اختر اسماً واضحاً يظهر لك داخل لوحة التحكم.</p></div><span className="wa-icon">✧</span></div>
          {agents.length > 0 && <div className="wa-field"><label>مساعد موجود بالفعل</label><select value={agentId} onChange={e => setAgentId(e.target.value)}><option value="">اختر مساعداً</option>{agents.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>}
          <div className="wa-field"><label>اسم المساعد</label><input value={siteName} onChange={e => setSiteName(e.target.value)} placeholder="مثال: مساعد متجر النور"/></div>
          <div className="wa-info-grid"><div><b>ردود فورية</b><span>من الأسئلة والقواعد التي تضيفها</span></div><div><b>توجيه الزوار</b><span>إرسال الزائر إلى صفحة أو خدمة</span></div><div><b>قابل للبيع</b><span>كل عميل يدير مساعده بصورة مستقلة</span></div></div>
          <div className="wa-actions"><button className="wa-primary" disabled={busy} onClick={() => agentId ? setStep(1) : createAgent()}>{busy ? "جارٍ التنفيذ..." : agentId ? "متابعة إعداد المساعد ←" : "إنشاء مساعد جديد ←"}</button></div>
        </div>}
        {step === 1 && <div className="wa-panel"><div className="wa-panel-head"><div><span className="wa-kicker">الخطوة 02</span><h2>اربط المساعد بموقعك</h2><p>أدخل الدومين بدون https://، ويمكنك إضافة أكثر من نطاق.</p></div><span className="wa-icon">◎</span></div>
          <div className="wa-field"><label>اسم الموقع</label><input value={siteName} onChange={e => setSiteName(e.target.value)} placeholder="متجر النور"/></div>
          <div className="wa-field"><label>الدومينات المسموح بها</label><textarea rows={3} value={domains} onChange={e => setDomains(e.target.value)} placeholder={"example.com\nwww.example.com"}/><small>افصل بين النطاقات بفاصلة أو اكتب كل نطاق في سطر.</small></div>
          <div className="wa-field"><label>رسالة الترحيب</label><textarea rows={2} value={welcome} onChange={e => setWelcome(e.target.value)}/></div>
          <div className="wa-field"><label>اللون الأساسي للنافذة</label><div className="wa-color"><input type="color" value={color} onChange={e => setColor(e.target.value)}/><code>{color}</code><span style={{background:color}}>معاينة</span></div></div>
          <div className="wa-actions"><button className="wa-secondary" onClick={() => setStep(0)}>رجوع</button><button className="wa-primary" disabled={busy || !agentId} onClick={saveWebsite}>{busy ? "جارٍ الحفظ..." : "حفظ وربط الموقع ←"}</button></div>
        </div>}
        {step === 2 && <div className="wa-panel"><div className="wa-panel-head"><div><span className="wa-kicker">الخطوة 03</span><h2>علّم المساعد كيف يرد</h2><p>أضف الأسئلة المتكررة والقواعد التي يعرف من خلالها ما يجب فعله.</p></div><span className="wa-icon">✎</span></div>
          <div className="wa-knowledge-grid">
            <div className="wa-subpanel"><h3>سؤال وإجابة</h3><p>مثال: ما مواعيد العمل؟ متى يصل الطلب؟</p><div className="wa-field"><label>السؤال</label><input value={faq.question} onChange={e => setFaq({...faq,question:e.target.value})} placeholder="ما مواعيد العمل؟"/></div><div className="wa-field"><label>الإجابة</label><textarea rows={3} value={faq.answer} onChange={e => setFaq({...faq,answer:e.target.value})} placeholder="نعمل يومياً من 10 صباحاً حتى 10 مساءً."/></div><div className="wa-field"><label>كلمات مفتاحية (اختياري)</label><input value={faq.keywords} onChange={e => setFaq({...faq,keywords:e.target.value})} placeholder="مواعيد، ساعات العمل، مفتوح"/></div><button className="wa-primary full" disabled={busy || !faq.question.trim() || !faq.answer.trim()} onClick={addFAQ}>+ إضافة السؤال</button></div>
            <div className="wa-subpanel"><h3>قاعدة توجيه أو إجراء</h3><p>حدد الكلمات التي تشغّل القاعدة والرد المطلوب.</p><div className="wa-field"><label>اسم القاعدة</label><input value={rule.name} onChange={e => setRule({...rule,name:e.target.value})} placeholder="الاستفسار عن الطلب"/></div><div className="wa-field"><label>الكلمات المفتاحية</label><input value={rule.keywords} onChange={e => setRule({...rule,keywords:e.target.value})} placeholder="طلب، تتبع، حالة الطلب"/></div><div className="wa-field"><label>الرد</label><textarea rows={2} value={rule.response} onChange={e => setRule({...rule,response:e.target.value})} placeholder="يمكنك متابعة طلبك من صفحة طلباتي."/></div><div className="wa-field"><label>الإجراء</label><select value={rule.actionType} onChange={e => setRule({...rule,actionType:e.target.value})}><option value="reply">رد فقط</option><option value="navigate">فتح صفحة</option><option value="handoff">تحويل للدعم</option></select></div>{rule.actionType === "navigate" && <div className="wa-field"><label>رابط الصفحة HTTPS</label><input value={rule.actionValue} onChange={e => setRule({...rule,actionValue:e.target.value})} placeholder="https://example.com/orders"/></div>}<button className="wa-primary full" disabled={busy || !rule.name.trim() || !rule.response.trim() || !rule.keywords.trim()} onClick={addRule}>+ حفظ القاعدة</button></div>
          </div>
          <div className="wa-list-head"><h3>المحتوى المضاف</h3><span>{faqs.length} أسئلة · {rules.length} قواعد</span></div>
          {faqs.map(f => <div className="wa-knowledge-item" key={f.id}><b>{f.question}</b><p>{f.answer}</p></div>)}{rules.map(r => <div className="wa-knowledge-item" key={r.id}><b>{r.name}</b><p>{r.keywords.join("، ")} — {r.response}</p></div>)}{!faqs.length && !rules.length && <div className="wa-empty">لم تضف محتوى بعد. أضف الأسئلة التي يكررها زوار موقعك.</div>}
          <div className="wa-actions"><button className="wa-secondary" onClick={() => setStep(1)}>رجوع</button><button className="wa-primary" onClick={() => setStep(3)}>التالي: كود التثبيت ←</button></div>
        </div>}
        {step === 3 && <div className="wa-panel"><div className="wa-panel-head"><div><span className="wa-kicker">الخطوة 04</span><h2>مساعدك جاهز للتثبيت</h2><p>انسخ الكود التالي وضعه قبل إغلاق وسم body في موقعك، أو أرسله لمسؤول الموقع.</p></div><span className="wa-icon">⌘</span></div>
          <div className="wa-publish-status"><i/> {site?.is_enabled ? "المساعد مفعّل" : "احفظ إعدادات الموقع أولاً"} <span>{site?.site_name || siteName || selectedAgent?.name}</span></div>
          {embed ? <div className="wa-code"><code>{embed}</code><button onClick={() => { navigator.clipboard.writeText(embed); setNotice("تم نسخ كود التثبيت."); }}>نسخ الكود</button></div> : <div className="wa-empty">احفظ إعدادات الموقع أولاً من الخطوة السابقة ليظهر كود التثبيت.</div>}
          <div className="wa-install-help"><b>طريقة التثبيت</b><ol><li>افتح لوحة إدارة موقعك.</li><li>ابحث عن مكان إضافة أكواد مخصصة في التذييل (Footer).</li><li>الصق الكود واحفظ التغييرات.</li><li>افتح موقعك وجرب زر «اسأل المساعد».</li></ol></div>
          <div className="wa-preview"><div className="wa-preview-bubble" style={{background:color}}><span>✦</span> اسأل المساعد</div><div className="wa-preview-chat"><b>{siteName || "مساعد الموقع"}</b><p>{welcome}</p><small>متصل الآن · يرد من قاعدة المعرفة</small></div></div>
          <div className="wa-actions"><button className="wa-secondary" onClick={() => setStep(2)}>تعديل المعرفة</button><button className="wa-primary" onClick={() => loadAgentDetails(agentId)}>تحديث الحالة ↻</button></div>
        </div>}
        </>}
      </section>
    </div>
    <style jsx>{`
      .wa-shell{max-width:1280px;margin:auto;padding:24px 28px 60px;color:#f4f6fc}.wa-top{display:flex;justify-content:space-between;align-items:center;padding:8px 0 22px;border-bottom:1px solid var(--line)}.wa-brand{display:flex;align-items:center;gap:10px;color:#fff;text-decoration:none;font-weight:700}.wa-brand span{display:grid;place-items:center;width:36px;height:36px;border-radius:12px;background:linear-gradient(135deg,#9a8bff,#5c4bd8)}.wa-top-right{display:flex;align-items:center;gap:18px;color:#aeb8ca;font-size:12px}.wa-top-right a{color:#c9c1ff;text-decoration:none}.wa-chip{border:1px solid var(--line);border-radius:99px;padding:8px 12px}.wa-hero{display:flex;justify-content:space-between;align-items:end;gap:20px;padding:42px 0 30px}.wa-eyebrow,.wa-kicker{color:#71e0c1;font-size:11px;font-weight:700;letter-spacing:.12em}.wa-hero h1{font-size:clamp(30px,4vw,44px);margin:10px 0}.wa-hero h1 em{font-style:normal;color:#b6aaff}.wa-hero p,.wa-panel-head p{color:#95a1b6;line-height:1.8;font-size:13px;max-width:620px}.wa-live{border:1px solid #58e0bd33;background:#58e0bd0d;border-radius:99px;padding:10px 14px;color:#8de8d0;font-size:12px;white-space:nowrap}.wa-live i,.wa-publish-status i{display:inline-block;width:7px;height:7px;border-radius:50%;background:#58e0bd;margin-left:8px}.wa-layout{display:grid;grid-template-columns:245px minmax(0,1fr);gap:18px;align-items:start}.wa-side,.wa-panel{border:1px solid var(--line);background:linear-gradient(145deg,#151d2e,#101625);border-radius:18px}.wa-side{padding:17px;position:sticky;top:16px}.wa-side-title{font-size:13px;font-weight:700;margin:4px 5px 14px}.wa-step{display:flex;align-items:center;gap:10px;width:100%;padding:12px 9px;border:0;border-radius:11px;background:transparent;color:#9ba8bc;text-align:right;cursor:pointer;margin:3px 0}.wa-step b{width:27px;height:27px;display:grid;place-items:center;border:1px solid #ffffff20;border-radius:9px;font-size:11px}.wa-step span{flex:1;font-size:12px}.wa-step small{font-size:16px}.wa-step.active{background:#8b7cff1b;color:#e6e1ff}.wa-step.active b{background:#8b7cff;color:white;border-color:#8b7cff}.wa-side-note{margin-top:22px;padding:13px;border-radius:12px;background:#0b1220;border:1px solid var(--line)}.wa-side-note strong{font-size:11px;color:#bdb2ff}.wa-side-note p{font-size:11px;line-height:1.7;color:#8592a8;margin-bottom:0}.wa-main{min-width:0}.wa-panel{padding:25px}.wa-panel-head{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:24px}.wa-panel-head h2{font-size:22px;margin:8px 0}.wa-icon{width:43px;height:43px;display:grid;place-items:center;border-radius:14px;background:#8b7cff1c;color:#c0b5ff;font-size:23px}.wa-field{display:grid;gap:8px;margin:16px 0}.wa-field label{font-size:12px;color:#cbd3e2}.wa-field input,.wa-field textarea,.wa-field select{width:100%;background:#0b1220;border:1px solid #ffffff1b;border-radius:10px;padding:12px 13px;color:#f4f6fc;outline:none;font:inherit;font-size:13px}.wa-field input:focus,.wa-field textarea:focus,.wa-field select:focus{border-color:#8b7cff}.wa-field textarea{resize:vertical;line-height:1.7}.wa-field small{color:#75839a;font-size:10px}.wa-info-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:24px 0}.wa-info-grid div{background:#0b1220;border:1px solid var(--line);border-radius:12px;padding:14px;display:grid;gap:7px}.wa-info-grid b{font-size:12px}.wa-info-grid span{font-size:10px;color:#8996aa;line-height:1.6}.wa-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:24px}.wa-primary,.wa-secondary{border:0;border-radius:10px;padding:12px 17px;font-size:12px;font-weight:700;cursor:pointer}.wa-primary{background:linear-gradient(110deg,#9182ff,#6f5de4);color:#fff;box-shadow:0 8px 24px #7866ed30}.wa-secondary{background:#ffffff0b;border:1px solid var(--line);color:#c5cde0}.wa-primary:disabled{opacity:.55;cursor:wait}.wa-color{display:flex;align-items:center;gap:12px}.wa-color input{width:45px;height:38px;padding:3px}.wa-color code{color:#9eabc0}.wa-color span{padding:8px 14px;border-radius:8px;font-size:11px}.wa-knowledge-grid{display:grid;grid-template-columns:1fr 1fr;gap:13px}.wa-subpanel{background:#0b1220;border:1px solid var(--line);border-radius:14px;padding:16px;min-width:0}.wa-subpanel h3,.wa-list-head h3{margin:0;font-size:14px}.wa-subpanel>p{font-size:11px;color:#8794a9;line-height:1.7}.wa-subpanel .wa-field{margin:12px 0}.wa-subpanel .wa-field input,.wa-subpanel .wa-field textarea,.wa-subpanel .wa-field select{font-size:12px}.full{width:100%;margin-top:5px}.wa-list-head{display:flex;justify-content:space-between;align-items:center;margin:25px 0 12px}.wa-list-head span{font-size:11px;color:#9a8fff}.wa-knowledge-item{padding:13px 15px;border:1px solid var(--line);border-radius:11px;margin:8px 0;background:#ffffff05}.wa-knowledge-item b{font-size:12px}.wa-knowledge-item p{font-size:11px;color:#96a2b5;line-height:1.7;margin:7px 0 0}.wa-empty{padding:20px;text-align:center;color:#8d9ab0;background:#0b1220;border:1px dashed #ffffff20;border-radius:12px;font-size:12px}.wa-code{display:flex;gap:12px;align-items:center;background:#080d17;border:1px solid #ffffff1c;border-radius:12px;padding:14px;direction:ltr}.wa-code code{flex:1;overflow-wrap:anywhere;color:#a9e6d5;font-size:11px;line-height:1.8}.wa-code button{border:0;border-radius:8px;background:#8b7cff;color:white;padding:10px 13px;white-space:nowrap;cursor:pointer;font-size:11px}.wa-publish-status{padding:13px 15px;border:1px solid #58e0bd30;background:#58e0bd0b;border-radius:11px;color:#8ce5ce;font-size:12px;margin-bottom:16px}.wa-publish-status span{float:left;color:#b8c2d4}.wa-install-help{margin-top:20px;padding:17px;border-radius:12px;background:#0b1220;border:1px solid var(--line)}.wa-install-help b{font-size:12px}.wa-install-help ol{color:#9ba8bc;font-size:11px;line-height:2.1;padding-right:18px}.wa-preview{margin-top:20px;display:flex;align-items:end;justify-content:flex-end;gap:12px;min-height:130px}.wa-preview-bubble{border-radius:99px;padding:12px 16px;font-size:11px;box-shadow:0 10px 25px #0005}.wa-preview-chat{width:min(260px,60%);padding:14px;background:#fff;color:#192235;border-radius:14px 14px 4px 14px;box-shadow:0 12px 32px #0003}.wa-preview-chat b{font-size:12px}.wa-preview-chat p{font-size:11px;line-height:1.7}.wa-preview-chat small{font-size:9px;color:#7a8799}.wa-alert{padding:12px 15px;border-radius:10px;margin-bottom:12px;font-size:12px}.wa-alert.error{background:#ff63751a;color:#ff9eaa;border:1px solid #ff637533}.wa-alert.success{background:#58e0bd12;color:#86e6cd;border:1px solid #58e0bd33}
      @media(max-width:800px){.wa-shell{padding:16px 14px 40px}.wa-hero{display:block;padding:30px 0 20px}.wa-live{display:inline-block;margin-top:12px}.wa-layout{grid-template-columns:1fr}.wa-side{position:static;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:10px}.wa-side-title,.wa-side-note{display:none}.wa-step{justify-content:center;padding:9px 4px;gap:5px;flex-direction:column;text-align:center}.wa-step span{font-size:9px}.wa-step small{display:none}.wa-panel{padding:17px}.wa-knowledge-grid,.wa-info-grid{grid-template-columns:1fr}.wa-code{align-items:stretch;flex-direction:column}.wa-code button{width:100%}.wa-top-right{gap:8px}.wa-chip{display:none}}
    `}</style>
  </main>;
}
