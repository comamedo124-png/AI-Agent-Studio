# AI Agent Studio

منصة عربية/إنجليزية لتصميم وكلاء الذكاء الاصطناعي وإدارة أدواتهم وتشغيلاتهم.

## التقنية
- Next.js 16 + React 19 + TypeScript
- Neon PostgreSQL + Neon Managed Auth (Better Auth)
- Vercel deployment

## التشغيل المحلي
1. انسخ `.env.example` إلى `apps/web/.env.local`.
2. اضبط `DATABASE_URL` و`NEON_AUTH_BASE_URL` و`NEON_AUTH_COOKIE_SECRET` و`NEON_AUTH_JWKS_URL`.
3. ثبّت الاعتماديات من جذر المستودع: `npm install`.
4. شغّل: `npm run dev`.

## الفحوصات
- `npm run typecheck`
- `npm run build`
- `GET /api/health` يفحص اتصال PostgreSQL فعليًا.
- `GET /api/auth/ok` يفحص تهيئة Neon Managed Auth ويعرض حالة الجلسة دون بيانات شخصية.

## قاعدة البيانات
الترحيل الأساسي في `database/migrations/0001_core.sql`. يحتوي على مؤسسات وأعضاء ووكلاء وإصدارات وأدوات وتشغيلات. ترحيل النواة إضافي وقابل لإعادة التشغيل.

## المصادقة
تُدار المصادقة عبر Neon Managed Auth (Better Auth) في مخطط `neon_auth` المنفصل. تم تفعيل البريد وكلمة المرور وإضافة عناوين Vercel الموثوقة. لا تُخزّن أسرار المصادقة في Git.

## متغيرات البيئة
راجع `.env.example`. لا تضع الأسرار أو ملفات البيئة الحقيقية في Git.

## الحالة الحالية
تم تجهيز مساحة العمل الأساسية، قاعدة البيانات، وفلو إنشاء الحساب/تسجيل الدخول والجلسة. تمت إضافة محرر أولي لإنشاء الوكلاء وحفظ الإصدار الأول، وواجهة تشغيل نصية عبر Vercel AI Gateway باستخدام OIDC في نشرات Vercel. ما زالت إدارة الإصدارات المتقدمة، الأدوات الفعلية، حدود الاستخدام، واختبارات المصادقة الشاملة ضمن مراحل التطوير التالية.

## Website Assistant (deterministic mode)
The website-agent layer is designed to run without an LLM/API key. Apply `database/migrations/0002_website_agent_product.sql` after the core migration.
- `agent_sites`: tenant-owned website installation, public key, domain allowlist and widget settings.
- `agent_site_faqs`: curated question/answer knowledge.
- `agent_site_rules`: keyword-triggered replies and safe actions (reply, navigate, handoff).
- `POST /api/public/agent`: public runtime. It validates the public key and request Origin against the site's allowed domains, then matches rules and FAQs.
- `GET/POST /api/agents/{agentId}/website`: authenticated website-agent setup and publish endpoint.
- Embed widget: `/agent-widget.js`. Copy the script tag returned by the authenticated setup endpoint and replace YOUR-APP-DOMAIN with the production host.
No OpenAI key is needed for deterministic FAQ/rule execution. External actions must be implemented as explicit, permission-checked integrations; never place secrets in the browser widget.
