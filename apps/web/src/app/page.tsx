const modules = [
  { icon: "✦", title: "إنشاء الوكلاء", detail: "أنشئ وكيلاً، اكتب تعليماته، اختر النموذج، واحفظ إصداراته داخل مساحة عملك.", state: "متاح الآن" },
  { icon: "⌘", title: "الأدوات والاتصالات", detail: "المرحلة التالية: ربط الوكلاء بواجهات API ومصادر البيانات مع إدارة آمنة للأسرار.", state: "قيد التطوير" },
  { icon: "◷", title: "التشغيل والمراقبة", detail: "شغّل الوكيل نصيًا وسجّل نتيجة كل عملية، ثم سنضيف لوحة مراقبة الاستخدام والتكلفة.", state: "تشغيل أساسي متاح" },
  { icon: "🌐", title: "مساعد المواقع", detail: "انشر نافذة محادثة مستقلة على أي موقع، مع نطاقات مسموحة وقاعدة أسئلة وقواعد رد وتوجيه، دون OpenAI API.", state: "الأساس البرمجي جاهز" },
];

export default function Home() {
  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand"><span className="brand-mark">✦</span><span>AI Agent Studio</span></div>
        <div className="top-actions"><span className="pill">مساحة العمل</span><span className="avatar">م</span></div>
      </header>
      <section className="welcome">
        <div><div className="eyebrow">AI AGENT WORKSPACE</div><h1>مرحبًا بك في <span className="gradient">استوديو الوكلاء</span></h1><p className="lead">منصة SaaS لبناء وكلاء خدمة العملاء وقواعد الأوامر ونشر مساعد قابل للتخصيص على أي موقع بكود تثبيت واحد، دون اشتراط نموذج ذكاء اصطناعي مدفوع.</p><div className="actions"><a className="btn primary" href="/dashboard/website-assistant">أنشئ مساعد موقعك ←</a><a className="btn" href="/tools">عرض الأدوات والأسعار</a><a className="btn" href="/auth/sign-up">إنشاء حساب</a><a className="btn" href="/auth/sign-in">تسجيل الدخول</a></div></div>
        <div className="workspace-chip"><span className="dot"/> البنية الأساسية وقاعدة البيانات متصلتان</div>
      </section>
      <section className="metrics">
        <article className="metric"><span>مساحة العمل</span><strong>خاصة</strong><small>بيانات كل حساب معزولة</small></article>
        <article className="metric"><span>إنشاء الوكلاء</span><strong>متاح</strong><small>حفظ الوكيل وإصداره الأول</small></article>
        <article className="metric"><span>قاعدة البيانات</span><strong className="metric-ok">متصلة</strong><small>Neon PostgreSQL</small></article>
      </section>
      <div className="section-head"><h2>مكونات المنصة</h2><span className="pill">خطة تطوير مرحلية</span></div>
      <section className="grid">
        {modules.map((item) => <article className="card module" key={item.title}>
          <div className="card-icon">{item.icon}</div><div className="module-state">{item.state}</div><h3>{item.title}</h3><p>{item.detail}</p>
        </article>)}
      </section>
      <section className="next-step">
        <div><div className="eyebrow">NEXT MILESTONE</div><h2>نشر مساعدك على موقعك</h2><p>الخطوة التالية هي إكمال شاشة إعداد الموقع وقاعدة المعرفة، ثم عرض كود التثبيت وإحصائيات المحادثات لكل عميل.</p></div>
        <span className="next-icon">✧</span>
      </section>
      <footer className="footer"><span>AI Agent Studio</span><span>منصة مستقلة لبناء وإدارة وتسويق وكلاء الذكاء الاصطناعي</span></footer>
    </main>
  );
}
