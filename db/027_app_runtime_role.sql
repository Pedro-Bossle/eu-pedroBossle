-- Papel de runtime do app (NÃO entra no db:migrate: rode à mão, uma vez, como neondb_owner).
--
-- Hoje o app conecta como neondb_owner, que tem BYPASSRLS e CREATEROLE: as policies RLS
-- das migrations não valem e um SQL injection leria/apagaria tudo. Este papel:
--   * respeita RLS (NOBYPASSRLS) → withAuth continua funcionando (liga app.authenticated),
--     e as rotas públicas (withDb) usam só funções SECURITY DEFINER, que rodam como o dono;
--   * não lê credenciais (app_users, password_reset_tokens, rate_limits) — só via funções;
--   * não cria tabelas, papéis nem bancos.
--
-- Passo a passo:
--   1. Rode este arquivo no SQL Editor do Neon (branch de produção), como neondb_owner.
--   2. Defina a senha:  ALTER ROLE app_runtime PASSWORD '<senha forte, 32+ caracteres>';
--   3. Na Vercel, troque DATABASE_URL para usar app_runtime:<senha> (mesmo host/banco/params).
--      Mantenha a URL do neondb_owner só para migrations (ex.: DATABASE_URL local / MIGRATE_DATABASE_URL).
--   4. Redeploy e teste: login, painel (cada aba), link público de proposta, contato, webhook.
--   Para desfazer: volte DATABASE_URL para o neondb_owner na Vercel e redeploy.
--
-- Depois de cada migration nova que crie tabela, rode de novo a seção "GRANTs" (ou confie no
-- ALTER DEFAULT PRIVILEGES abaixo, que já cobre tabelas criadas pelo neondb_owner).

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_runtime') THEN
    CREATE ROLE app_runtime LOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE NOINHERIT;
  END IF;
END
$$;

ALTER ROLE app_runtime NOBYPASSRLS NOCREATEDB NOCREATEROLE;

GRANT CONNECT ON DATABASE neondb TO app_runtime;
GRANT USAGE ON SCHEMA public TO app_runtime;
REVOKE CREATE ON SCHEMA public FROM app_runtime;

-- GRANTs: dados do painel (RLS filtra pelo app.authenticated)
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_runtime;
GRANT USAGE, SELECT, UPDATE ON ALL SEQUENCES IN SCHEMA public TO app_runtime;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO app_runtime;

-- Credenciais e contadores: só pelas funções SECURITY DEFINER
REVOKE ALL ON app_users, password_reset_tokens, rate_limits FROM app_runtime;

-- Tabelas futuras criadas pelo dono já nascem com acesso de dados
ALTER DEFAULT PRIVILEGES FOR ROLE neondb_owner IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO app_runtime;
ALTER DEFAULT PRIVILEGES FOR ROLE neondb_owner IN SCHEMA public
  GRANT USAGE, SELECT, UPDATE ON SEQUENCES TO app_runtime;
