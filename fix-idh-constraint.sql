-- Fix IDH constraint to allow all 6 values
ALTER TABLE comunas DROP CONSTRAINT IF EXISTS comunas_idh_check;
ALTER TABLE comunas ADD CONSTRAINT comunas_idh_check 
  CHECK (idh IS NULL OR idh IN ('Muy alto', 'Alto', 'Medio', 'Bajo medio', 'Bajo alto', 'Bajo'));
