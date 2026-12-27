"use client";

import { FormEvent, useEffect, useState } from "react";

type Agent = {
  id: string;
  name: string;
  description: string | null;
  status: string;
  version: number | null;
  instructions: string | null;
  model_provider: string | null;
  model_name: string | null;
};

export default function AgentsWorkspace() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [instructions, setInstructions] = useState("أنت مساعد ذكي ودقيق. افهم طلب المستخدم، واسأل عند نقص المعلومات، ولا تخترع الحقائق.");
  const [modelProvider, setModelProvider] = useState("openai");
  const [modelName, setModelName] = useState("gpt-4.1-mini");
  const [runInputs, setRunInputs] = useState<Record<string, string>>({});
  const [runOutputs, setRunOutputs] = useState<Record<string, string>>({});
  const [runningId, setRunningId] = useState<string | null>(null);

  async function loadAgents() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/agents", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذر تحميل الوكلاء");
      setAgents(data.agents || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ غير متوقع");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void loadAgents(); }, []);

  async function createAgent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description, instructions, modelProvider, modelName }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذر إنشاء الوكيل");
      setAgents((current) => [data.agent, ...current]);
      setName("");
      setDescription("");
      setNotice("تم حفظ الوكيل والإصدار الأول في قاعدة البيانات.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ غير متوقع");
    } finally {
      setSaving(false);
    }
  }

  async function runAgent(agentId: string) {
    const input = (runInputs[agentId] || "").trim();
    if (!input) return;
    setRunningId(agentId);
    setError("");
    setRunOutputs((current) => ({ ...current, [agentId]: "" }));
    try {
      const response = await fetch(`/api/agents/${agentId}/run`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ input }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذر تشغيل الوكيل");
      setRunOutputs((current) => ({ ...current, [agentId]: data.output?.text || "تم التشغيل دون نص مخرجات." }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء التشغيل");
    } finally {
      setRunningId(null);
    }
  }

  const field: React.CSSProperties = { width: "100%", padding: "12px 14px", borderRadius: 12, border: "1px solid var(--border, #d9deea)", background: "var(--surface, #fff)", color: "inherit", font: "inherit" };
  const label: React.CSSProperties = { display: "block", marginBottom: 7, fontWeight: 650, fontSize: 14 };

  return (
    <section style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.1fr) minmax(280px, .9fr)", gap: 18, marginTop: 24 }}>
      <div className="card" style={{ padding: 22, borderRadius: 18 }}>
        <div className="eyebrow">AGENT BUILDER</div>
        <h2 style={{ margin: "8px 0 18px" }}>إنشاء وكيل جديد</h2>
        <form onSubmit={createAgent} style={{ display: "grid", gap: 14 }}>
          <div><label style={label} htmlFor="agent-name">اسم الوكيل</label><input id="agent-name" required minLength={2} maxLength={80} value={name} onChange={(e) => setName(e.target.value)} placeholder="مثال: مساعد خدمة العملاء" style={field} /></div>
          <div><label style={label} htmlFor="agent-description">وصف مختصر</label><input id="agent-description" maxLength={500} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="ما المهمة الأساسية لهذا الوكيل؟" style={field} /></div>
          <div><label style={label} htmlFor="agent-instructions">تعليمات الوكيل</label><textarea id="agent-instructions" maxLength={20000} rows={6} value={instructions} onChange={(e) => setInstructions(e.target.value)} style={{ ...field, resize: "vertical" }} /></div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div><label style={label} htmlFor="agent-provider">مزود النموذج</label><select id="agent-provider" value={modelProvider} onChange={(e) => setModelProvider(e.target.value)} style={field}><option value="openai">OpenAI</option><option value="anthropic">Anthropic</option><option value="google">Google</option><option value="openai-compatible">متوافق مع OpenAI</option></select></div>
            <div><label style={label} htmlFor="agent-model">اسم النموذج</label><input id="agent-model" value={modelName} onChange={(e) => setModelName(e.target.value)} required maxLength={100} style={field} /></div>
          </div>
          {error && <p role="alert" style={{ color: "#b42318", margin: 0 }}>{error}</p>}
          {notice && <p role="status" style={{ color: "#067647", margin: 0 }}>{notice}</p>}
          <button className="btn primary" type="submit" disabled={saving}>{saving ? "جارٍ الحفظ..." : "حفظ الوكيل"}</button>
        </form>
      </div>
      <div className="card" style={{ padding: 22, borderRadius: 18 }}>
        <div className="eyebrow">YOUR AGENTS</div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <h2 style={{ margin: "8px 0 18px" }}>وكلاؤك</h2>
          <span className="pill">{agents.length} وكيل</span>
        </div>
        {loading ? <p>جارٍ تحميل الوكلاء...</p> : agents.length === 0 ? <div style={{ padding: 22, textAlign: "center", border: "1px dashed var(--border, #d9deea)", borderRadius: 14 }}><div style={{ fontSize: 30 }}>✦</div><strong>لم تنشئ وكلاء بعد</strong><p style={{ opacity: .7, marginBottom: 0 }}>أنشئ أول وكيل من النموذج.</p></div> : <div style={{ display: "grid", gap: 10 }}>{agents.map((agent) => <article key={agent.id} style={{ padding: 14, border: "1px solid var(--border, #d9deea)", borderRadius: 14 }}><div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}><strong>{agent.name}</strong><span className="pill">{agent.status === "draft" ? "مسودة" : agent.status}</span></div>{agent.description && <p style={{ opacity: .72, margin: "8px 0" }}>{agent.description}</p>}<small style={{ opacity: .65 }}>الإصدار {agent.version || 1} · {agent.model_provider || "openai"} / {agent.model_name || "gpt-4.1-mini"}</small><form onSubmit={(event) => { event.preventDefault(); void runAgent(agent.id); }} style={{ display: "grid", gap: 8, marginTop: 12 }}><textarea rows={2} value={runInputs[agent.id] || ""} onChange={(event) => setRunInputs((current) => ({ ...current, [agent.id]: event.target.value }))} placeholder="اكتب طلباً لتشغيل هذا الوكيل..." style={{ ...field, resize: "vertical" }} /><button className="btn primary" type="submit" disabled={runningId === agent.id || !(runInputs[agent.id] || "").trim()}>{runningId === agent.id ? "جارٍ التشغيل..." : "تشغيل الوكيل"}</button>{runOutputs[agent.id] && <div role="status" style={{ whiteSpace: "pre-wrap", padding: 12, borderRadius: 12, background: "var(--surface, #f6f8fb)" }}>{runOutputs[agent.id]}</div>}</form></article>)}</div>}
      </div>
      <style jsx>{`@media (max-width: 760px) { section { grid-template-columns: 1fr !important; } }`}</style>
    </section>
  );
}
