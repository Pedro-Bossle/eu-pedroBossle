-- Projetos do carrossel do site público (devbossle.com.br), editáveis no painel.
-- Seguro para rodar mais de uma vez. Rode depois do 023.

CREATE TABLE IF NOT EXISTS site_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  position integer NOT NULL DEFAULT 0,
  title text NOT NULL,
  -- { pt, en }
  description jsonb NOT NULL DEFAULT '{}'::jsonb,
  -- { pt: [..], en: [..] }
  category jsonb NOT NULL DEFAULT '{}'::jsonb,
  stack jsonb NOT NULL DEFAULT '[]'::jsonb,
  year integer NOT NULL DEFAULT 2025,
  visibility text NOT NULL DEFAULT 'public' CHECK (visibility IN ('public', 'private')),
  featured boolean NOT NULL DEFAULT true,
  open_source boolean NOT NULL DEFAULT false,
  -- chave de um logo do site (ex.: "maxi-logo") ou imagem enviada (data:image/…)
  image text NOT NULL DEFAULT '',
  link text NOT NULL DEFAULT '',
  -- { background, accent, text? }
  visual jsonb NOT NULL DEFAULT '{}'::jsonb,
  -- estudo de caso opcional (mesmo formato do site)
  case_study jsonb,
  hidden boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE site_projects DROP CONSTRAINT IF EXISTS site_projects_image_len;
ALTER TABLE site_projects ADD CONSTRAINT site_projects_image_len CHECK (length(image) <= 900000);
CREATE INDEX IF NOT EXISTS site_projects_position_idx ON site_projects (position);

ALTER TABLE site_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_projects FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS site_projects_auth ON site_projects;
CREATE POLICY site_projects_auth ON site_projects
  FOR ALL
  USING (current_setting('app.authenticated', true) = 'true')
  WITH CHECK (current_setting('app.authenticated', true) = 'true');

-- Leitura pública só dos projetos visíveis, já na ordem (sem abrir RLS genérico)
CREATE OR REPLACE FUNCTION public.public_site_projects()
RETURNS SETOF site_projects
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT * FROM site_projects WHERE NOT hidden ORDER BY position, created_at;
$$;
REVOKE ALL ON FUNCTION public.public_site_projects() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_site_projects() TO PUBLIC;
