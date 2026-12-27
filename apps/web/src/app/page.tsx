const modules = [
  { icon: "✦", title: "إنشاء الوكلاء", detail: "صمّم وكيلك وحدد مهمته وتعليماته ونموذج الذكاء الاصطناعي.", state: "قيد التجهيز" },
  { icon: "⌘", title: "الأدوات والاتصالات", detail: "اربط APIs ومصادر البيانات والخدمات الخارجية بأمان.", state: "قريبًا" },
  { icon: "◷", title: "التشغيل والمراقبة", detail: "شغّل الوكلاء وتابع الجلسات والنتائج وسجل التنفيذ.", state: "قريبًا" },
];

export default function Home() {
  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand"><span className="brand-mark">✦</span><span>AI Agent Studio</span></div>
        <div className="top-actions"><span className="pill">مساحة العمل</span><span className="avatar">م</span></div>
      </header>
      <section className="welcome">
        <div><div className="eyebrow">WORKSPACE OVERVIEW</div><h1>مرحبًا بك في <span className="gradient">استوديو الوكلاء</span></h1><p className="lead">مساحتك لبناء وكلاء ذكاء اصطناعي، توصيل الأدوات، وإدارة عمليات التشغيل من مكان واحد.</p><div className="actions"><a className="btn primary" href="/auth/sign-up">ابدأ الآن ←</a><a className="btn" href="/auth/sign-in">تسجيل الدخول</a></div></div>
        <div className="workspace-chip"><span className="dot"/> البنية الأساسية متصلة</div>
      </section>
      <section className="metrics">
        <article className="metric"><span>الوكلاء</span><strong>—</strong><small>لم يتم إنشاء وكلاء بعد</small></article>
        <article className="metric"><span>التشغيلات</span><strong>—</strong><small>سجل التشغيل سيظهر هنا</small></article>
        <article className="metric"><span>حالة قاعدة البيانات</span><strong className="metric-ok">متصلة</strong><small>Neon PostgreSQL</small></article>
      </section>
      <div className="section-head"><h2>ابدأ بناء منصتك</h2><span className="pill">المرحلة الأولى · التأسيس</span></div>
      <section className="grid">
        {modules.map((item) => <article className="card module" key={item.title}>
          <div className="card-icon">{item.icon}</div><div className="module-state">{item.state}</div><h3>{item.title}</h3><p>{item.detail}</p>
        </article>)}
      </section>
      <section className="next-step">
        <div><div className="eyebrow">NEXT MILESTONE</div><h2>محرر إنشاء الوكيل</h2><p>الخطوة التالية هي تجهيز محرر التعليمات والإعدادات، ثم ربطه بالحفظ والتشغيل الفعليين.</p></div>
        <span className="next-icon">✧</span>
      </section>
      <footer className="footer"><span>AI Agent Studio</span><span>بناء وإدارة وكلاء الذكاء الاصطناعي</span></footer>
    </main>
  );
}
