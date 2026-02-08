-- =====================================================
-- CHILELE - Comunas de Chile
-- Table schema for game data (read-only from client)
-- =====================================================

-- Enable trigram extension for fuzzy text search
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Drop table if exists (for clean re-creation)
DROP TABLE IF EXISTS comunas CASCADE;

-- Create comunas table
CREATE TABLE comunas (
  -- Primary identifier (CUT code: 5-digit RRPCC format)
  code TEXT PRIMARY KEY CHECK (code ~ '^\d{5}$'),

  -- Basic metadata
  tipo TEXT NOT NULL DEFAULT 'comuna',
  nombre TEXT NOT NULL,

  -- Geographic coordinates
  lat NUMERIC(10, 7) NOT NULL,
  lng NUMERIC(10, 7) NOT NULL,

  -- External reference
  url TEXT,
  relacion BIGINT,

  -- Demographic and administrative data
  poblacion INTEGER,
  superficie NUMERIC(12, 2),
  region_show TEXT,
  provincia_show TEXT,

  -- Game indicators
  idh TEXT CHECK (idh IS NULL OR idh IN ('Muy alto', 'Alto', 'Medio', 'Bajo medio', 'Bajo alto', 'Bajo')),

  -- Flavor text for game hints/trivia
  personaje TEXT,
  hecho TEXT,
  dato_curioso TEXT,

  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Add table comment
COMMENT ON TABLE comunas IS 'Chilean comunas geographic and demographic data for CHILELE game';

-- Add column comments
COMMENT ON COLUMN comunas.code IS 'CUT code (5-digit RRPCC format): RR=region, P=province, CC=comuna';
COMMENT ON COLUMN comunas.nombre IS 'Official comuna name';
COMMENT ON COLUMN comunas.lat IS 'Latitude (decimal degrees)';
COMMENT ON COLUMN comunas.lng IS 'Longitude (decimal degrees)';
COMMENT ON COLUMN comunas.url IS 'Wikipedia reference URL';
COMMENT ON COLUMN comunas.relacion IS 'OpenStreetMap relation ID';
COMMENT ON COLUMN comunas.poblacion IS 'Population count';
COMMENT ON COLUMN comunas.superficie IS 'Surface area in km²';
COMMENT ON COLUMN comunas.region_show IS 'Human-readable region name';
COMMENT ON COLUMN comunas.provincia_show IS 'Human-readable province name';
COMMENT ON COLUMN comunas.idh IS 'Human Development Index category (Alto/Medio/Bajo)';
COMMENT ON COLUMN comunas.personaje IS 'Notable person description for game hints';
COMMENT ON COLUMN comunas.hecho IS 'Historical fact for game hints';
COMMENT ON COLUMN comunas.dato_curioso IS 'Fun fact for game hints';

-- =====================================================
-- INDEXES
-- =====================================================

-- B-tree index for exact name searches and sorting
CREATE INDEX idx_comunas_nombre ON comunas (nombre);

-- Indexes for filtering by region/province
CREATE INDEX idx_comunas_region ON comunas (region_show);
CREATE INDEX idx_comunas_provincia ON comunas (provincia_show);

-- GIN index for trigram similarity search (fuzzy search in combobox)
CREATE INDEX idx_comunas_nombre_trgm ON comunas USING GIN (nombre gin_trgm_ops);

-- Composite index for region + province queries (GPS unlock logic)
CREATE INDEX idx_comunas_region_provincia ON comunas (region_show, provincia_show);

-- Index for population-based queries
CREATE INDEX idx_comunas_poblacion ON comunas (poblacion) WHERE poblacion IS NOT NULL;

-- Geographic index for spatial queries (distance calculations)
CREATE INDEX idx_comunas_coordinates ON comunas (lat, lng);

-- =====================================================
-- ROW LEVEL SECURITY (RLS)
-- =====================================================

-- Enable RLS
ALTER TABLE comunas ENABLE ROW LEVEL SECURITY;

-- Policy: Allow anonymous and authenticated users to SELECT all comunas
CREATE POLICY "Allow public read access to comunas"
  ON comunas
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Policy: Prevent INSERT/UPDATE/DELETE from client (only service_role/admin)
-- No policies needed - by default only service_role can modify

-- Alternative: Explicit deny policies (optional, more defensive)
CREATE POLICY "Deny public insert on comunas"
  ON comunas
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (false);

CREATE POLICY "Deny public update on comunas"
  ON comunas
  FOR UPDATE
  TO anon, authenticated
  USING (false);

CREATE POLICY "Deny public delete on comunas"
  ON comunas
  FOR DELETE
  TO anon, authenticated
  USING (false);

-- =====================================================
-- GRANTS
-- =====================================================

-- Grant SELECT to anon role (unauthenticated users)
GRANT SELECT ON comunas TO anon;

-- Grant SELECT to authenticated role (logged-in users)
GRANT SELECT ON comunas TO authenticated;

-- Revoke all other privileges from public roles
REVOKE INSERT, UPDATE, DELETE ON comunas FROM anon, authenticated;

-- =====================================================
-- TRIGGERS
-- =====================================================

-- Trigger to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON comunas
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- HELPER FUNCTIONS (optional)
-- =====================================================

-- Function to extract region code from CUT code
CREATE OR REPLACE FUNCTION get_region_code(cut_code TEXT)
RETURNS TEXT AS $$
BEGIN
  RETURN SUBSTRING(cut_code FROM 1 FOR 2);
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function to extract province code from CUT code
CREATE OR REPLACE FUNCTION get_provincia_code(cut_code TEXT)
RETURNS TEXT AS $$
BEGIN
  RETURN SUBSTRING(cut_code FROM 1 FOR 3);
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function to check if comuna is regional capital (ends in '01')
CREATE OR REPLACE FUNCTION is_capital(cut_code TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN SUBSTRING(cut_code FROM 4 FOR 2) = '01';
END;
$$ LANGUAGE plpgsql IMMUTABLE;

COMMENT ON FUNCTION get_region_code IS 'Extract 2-digit region code from CUT code';
COMMENT ON FUNCTION get_provincia_code IS 'Extract 3-digit province code from CUT code';
COMMENT ON FUNCTION is_capital IS 'Check if comuna is regional capital (code ends in 01)';

-- =====================================================
-- USAGE NOTES
-- =====================================================

-- To populate data:
-- 1. Use service_role API key with supabase-js client
-- 2. Or use SQL INSERT statements with admin credentials
-- 3. Batch insert recommended for 340+ records

-- Example query for fuzzy search (combobox):
-- SELECT * FROM comunas
-- WHERE nombre % 'algarobo'
-- ORDER BY similarity(nombre, 'algarobo') DESC
-- LIMIT 10;

-- Example query for GPS unlock check:
-- SELECT * FROM comunas
-- WHERE get_region_code(code) = '05'
-- AND get_provincia_code(code) = '056';
