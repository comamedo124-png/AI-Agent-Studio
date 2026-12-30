-- Simple public tool catalog: name, price and order action only.
CREATE TABLE IF NOT EXISTS marketplace_tools (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 120),
  price numeric(12,2) NOT NULL CHECK (price >= 0),
  currency text NOT NULL DEFAULT 'EGP',
  order_url text NOT NULL,
  is_published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_marketplace_tools_public ON marketplace_tools(is_published, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_marketplace_tools_org ON marketplace_tools(organization_id, created_at DESC);
