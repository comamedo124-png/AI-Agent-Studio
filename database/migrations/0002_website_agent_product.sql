-- Deterministic website-agent product layer. Additive and safe to re-run.
CREATE TABLE IF NOT EXISTS agent_sites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  agent_id uuid NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  public_key text NOT NULL UNIQUE DEFAULT ('sa_' || encode(gen_random_bytes(18), 'hex')),
  site_name text NOT NULL,
  allowed_domains text[] NOT NULL DEFAULT '{}',
  welcome_message text NOT NULL DEFAULT 'أهلاً بك! كيف يمكنني مساعدتك؟',
  primary_color text NOT NULL DEFAULT '#0f766e',
  language text NOT NULL DEFAULT 'ar',
  is_enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(agent_id)
);
CREATE TABLE IF NOT EXISTS agent_site_faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id uuid NOT NULL REFERENCES agent_sites(id) ON DELETE CASCADE,
  question text NOT NULL,
  answer text NOT NULL,
  keywords text[] NOT NULL DEFAULT '{}',
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS agent_site_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id uuid NOT NULL REFERENCES agent_sites(id) ON DELETE CASCADE,
  name text NOT NULL,
  keywords text[] NOT NULL DEFAULT '{}',
  response text NOT NULL DEFAULT '',
  action_type text NOT NULL DEFAULT 'reply' CHECK (action_type IN ('reply','navigate','handoff')),
  action_value text,
  priority integer NOT NULL DEFAULT 100,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_agent_sites_org ON agent_sites(organization_id);
CREATE INDEX IF NOT EXISTS idx_agent_site_faqs_site ON agent_site_faqs(site_id, is_active, sort_order);
CREATE INDEX IF NOT EXISTS idx_agent_site_rules_site ON agent_site_rules(site_id, is_active, priority);
