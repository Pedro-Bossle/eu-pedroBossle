-- Temas sazonais do site público (Natal, Ano Novo, Páscoa, Halloween, Black Friday).
-- Editáveis no painel (menu "Temas do site"). Seguro para rodar mais de uma vez. Rode depois do 024.
-- Enquanto a tabela estiver vazia, a API usa a agenda padrão do código (src/lib/seasonal/schedule.ts).

CREATE TABLE IF NOT EXISTS site_themes (
  slug text PRIMARY KEY CHECK (slug IN ('natal', 'ano-novo', 'pascoa', 'halloween', 'black-friday')),
  starts_on date NOT NULL,
  ends_on date NOT NULL,
  yearly boolean NOT NULL DEFAULT true,
  enabled boolean NOT NULL DEFAULT true,
  priority integer NOT NULL DEFAULT 1 CHECK (priority BETWEEN 0 AND 9),
  effects boolean NOT NULL DEFAULT true,
  -- { enabled, text: { pt, en }, cta: { pt, en }, link }
  bar jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (ends_on >= starts_on)
);

ALTER TABLE site_themes ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_themes FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS site_themes_auth ON site_themes;
CREATE POLICY site_themes_auth ON site_themes
  FOR ALL
  USING (current_setting('app.authenticated', true) = 'true')
  WITH CHECK (current_setting('app.authenticated', true) = 'true');

-- Leitura pública da agenda (nada sigiloso; o site escolhe o tema de hoje)
CREATE OR REPLACE FUNCTION public.public_site_themes()
RETURNS SETOF site_themes
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT * FROM site_themes;
$$;
REVOKE ALL ON FUNCTION public.public_site_themes() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_site_themes() TO PUBLIC;
