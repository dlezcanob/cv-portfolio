-- =============================================================
-- Keep-alive: registra actividad real (escritura) en la base de datos
-- para reducir el riesgo de que Supabase pause el proyecto (plan gratuito).
-- Ejecutar una vez en Supabase Dashboard -> SQL Editor.
-- =============================================================

-- Tabla de una sola fila con la fecha del último ping
CREATE TABLE IF NOT EXISTS keep_alive (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  last_ping TIMESTAMPTZ NOT NULL DEFAULT now(),
  pings BIGINT NOT NULL DEFAULT 0
);

-- RLS activo y sin políticas: nadie accede a la tabla directamente
ALTER TABLE keep_alive ENABLE ROW LEVEL SECURITY;

-- Función que actualiza la fila. Es lo único que el cliente público puede ejecutar.
CREATE OR REPLACE FUNCTION public.keep_alive_ping()
RETURNS TIMESTAMPTZ
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  INSERT INTO keep_alive (id, last_ping, pings) VALUES (1, now(), 1)
  ON CONFLICT (id) DO UPDATE SET last_ping = now(), pings = keep_alive.pings + 1
  RETURNING last_ping;
$$;

REVOKE ALL ON FUNCTION public.keep_alive_ping() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.keep_alive_ping() TO anon, authenticated;
