-- LIZLOTTERY_HF46_ENLOTERIA_SCRAPER_POSTGRES
CREATE SCHEMA IF NOT EXISTS lizlottery;

CREATE TABLE IF NOT EXISTS lizlottery.enloteria_resultados (
  id BIGSERIAL PRIMARY KEY,
  sorteo_id BIGINT NOT NULL,
  sorteo_nombre TEXT NOT NULL,
  fecha DATE NOT NULL,
  primera CHAR(2) NOT NULL CHECK (primera ~ '^\d{2}$'),
  segunda CHAR(2) NOT NULL CHECK (segunda ~ '^\d{2}$'),
  tercera CHAR(2) NOT NULL CHECK (tercera ~ '^\d{2}$'),
  fuente_url TEXT NOT NULL DEFAULT 'https://enloteria.com/',
  raw_hash CHAR(64) NOT NULL,
  scraped_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT enloteria_resultados_sorteo_fecha_unique UNIQUE (sorteo_id, fecha)
);

CREATE INDEX IF NOT EXISTS enloteria_resultados_fecha_idx
  ON lizlottery.enloteria_resultados (fecha DESC);

CREATE TABLE IF NOT EXISTS lizlottery.enloteria_scrape_audit (
  id BIGSERIAL PRIMARY KEY,
  run_id UUID NOT NULL,
  reason TEXT NOT NULL,
  status TEXT NOT NULL,
  source_url TEXT NOT NULL,
  started_at TIMESTAMPTZ NOT NULL,
  finished_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  cards_seen INTEGER NOT NULL DEFAULT 0,
  valid_rows INTEGER NOT NULL DEFAULT 0,
  inserted_rows INTEGER NOT NULL DEFAULT 0,
  duplicate_rows INTEGER NOT NULL DEFAULT 0,
  unmapped_rows INTEGER NOT NULL DEFAULT 0,
  rejected_rows INTEGER NOT NULL DEFAULT 0,
  error_message TEXT NOT NULL DEFAULT ''
);
