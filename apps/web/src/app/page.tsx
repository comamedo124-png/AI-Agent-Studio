const features = [
  { icon: "✦", title: "مصمم الوكلاء", description: "أنشئ وكلاء متخصصين وحدد أهدافهم وتعليماتهم وسلوكهم من مساحة عمل واحدة." },
  { icon: "⌘", title: "الأدوات والتكاملات", description: "اربط الوكلاء بواجهات API ومصادر البيانات والأدوات التي يحتاجونها." },
  { icon: "◷", title: "التشغيل والمراقبة", description: "تابع عمليات التنفيذ والتكلفة والأداء وسجل الأحداث لحظة بلحظة." },
];

export default function Home() {
  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand"><span className="brand-mark">✦</span><span>AI Agent Studio</span></div>
        <div className="pill">منصة بناء الوكلاء الذكيّة · AR / EN</div>
      </header>
      <section className="hero">
        <div>
          <div className="eyebrow">YOUR AI WORKSPACE</div>
          <h1>حوّل أفكارك إلى <span className="gradient">وكلاء أذكياء</span></h1>
          <p className="lead">منصة موحّدة لتصميم وكلاء الذكاء الاصطناعي، ربط الأدوات والبيانات، وتشغيل المهام ومراقبتها — من دون تعقيد.</p>
          <div className="actions">
            <a className="btn primary" href="#capabilities">استكشف المنصة ←</a>
            <a className="btn" href="https://github.com/comamedo124-png/AI-Agent-Studio" target="_blank" rel="noreferrer">مستودع المشروع ↗</a>
          </div>
        </div>
        <div className="pill"><span className="status"><span className="dot"/> البنية الأساسية قيد التجهيز</span></div>
      </section>
      <div className="section-head" id="capabilities"><h2>كل ما تحتاجه لبناء وكيلك</h2><span className="pill">المرحلة الأولى</span></div>
      <section className="grid">
        {features.map((feature) => <article className="card" key={feature.title}>
          <div className="card-icon">{feature.icon}</div><h3>{feature.title}</h3><p>{feature.description}</p>
        </article>)}
      </section>
      <div className="section-head"><h2>طبقة المنصة</h2><span className="status"><span className="dot"/> جاهز للتوصيل</span></div>
      <section className="grid">
        <article className="card"><div className="card-icon">◈</div><h3>PostgreSQL · Neon</h3><p>قاعدة بيانات مركزية متعددة المؤسسات، مع سجل إصدارات وتشغيلات الوكلاء.</p></article>
        <article className="card"><div className="card-icon">⌁</div><h3>Next.js · Vercel</h3><p>واجهة ويب سريعة وواجهات API قابلة للتوسع والنشر المستمر.</p></article>
        <article className="card"><div className="card-icon">⛨</div><h3>أمان وصلاحيات</h3><p>فصل بيانات المؤسسات، والتحقق من الوصول، وإدارة الأسرار من متغيرات البيئة.</p></article>
      </section>
      <footer className="footer"><span>AI Agent Studio</span><span>Built for teams creating useful AI.</span></footer>
    </main>
  );
}
