-- Rate limit compartilhado entre instâncias da Vercel (antes era um Map em memória por instância,
-- que zerava em cada cold start e se multiplicava pelo número de instâncias).
-- Seguro para rodar mais de uma vez. Rode depois do 025.

CREATE TABLE IF NOT EXISTS rate_limits (
  key text PRIMARY KEY,
  count integer NOT NULL,
  reset_at timestamptz NOT NULL
);

CREATE INDEX IF NOT EXISTS rate_limits_reset_at_idx ON rate_limits (reset_at);

-- Ninguém lê a tabela direto: só a função abaixo (SECURITY DEFINER)
ALTER TABLE rate_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE rate_limits FORCE ROW LEVEL SECURITY;

-- Conta mais uma tentativa em p_key. Devolve 0 se ainda pode, ou os segundos até liberar.
-- Atômico (INSERT … ON CONFLICT trava a linha), então requisições paralelas não passam do limite.
CREATE OR REPLACE FUNCTION public.hit_rate_limit(p_key text, p_limit integer, p_window_sec integer)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  r rate_limits;
BEGIN
  INSERT INTO rate_limits AS rl (key, count, reset_at)
  VALUES (left(p_key, 300), 1, now() + make_interval(secs => p_window_sec))
  ON CONFLICT (key) DO UPDATE SET
    count = CASE WHEN rl.reset_at <= now() THEN 1 ELSE rl.count + 1 END,
    reset_at = CASE WHEN rl.reset_at <= now() THEN EXCLUDED.reset_at ELSE rl.reset_at END
  RETURNING * INTO r;

  -- Limpeza ocasional das janelas vencidas
  IF random() < 0.01 THEN
    DELETE FROM rate_limits WHERE reset_at < now() - interval '1 day';
  END IF;

  IF r.count > p_limit THEN
    RETURN GREATEST(1, ceil(extract(epoch FROM (r.reset_at - now())))::integer);
  END IF;
  RETURN 0;
END;
$$;
REVOKE ALL ON FUNCTION public.hit_rate_limit(text, integer, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.hit_rate_limit(text, integer, integer) TO PUBLIC;
