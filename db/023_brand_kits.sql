-- Kits de marca do editor de modelos de site (cores, fontes, logo, nome, WhatsApp).
-- Seguro para rodar mais de uma vez. Rode depois do 022.

CREATE TABLE IF NOT EXISTS site_brand_kits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  client_id text REFERENCES clients(id) ON DELETE SET NULL,
  -- { background, surface, text, muted, primary, secondary, accent } em #rrggbb
  colors jsonb NOT NULL DEFAULT '{}'::jsonb,
  -- { display, text } nomes de fontes do Google Fonts
  fonts jsonb NOT NULL DEFAULT '{}'::jsonb,
  logo text NOT NULL DEFAULT '',
  business text NOT NULL DEFAULT '',
  whatsapp text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  source text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE site_brand_kits DROP CONSTRAINT IF EXISTS site_brand_kits_logo_len;
ALTER TABLE site_brand_kits ADD CONSTRAINT site_brand_kits_logo_len CHECK (length(logo) <= 1500000);
CREATE INDEX IF NOT EXISTS site_brand_kits_updated_idx ON site_brand_kits (updated_at DESC);

ALTER TABLE site_brand_kits ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_brand_kits FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS site_brand_kits_auth ON site_brand_kits;
CREATE POLICY site_brand_kits_auth ON site_brand_kits
  FOR ALL
  USING (current_setting('app.authenticated', true) = 'true')
  WITH CHECK (current_setting('app.authenticated', true) = 'true');
