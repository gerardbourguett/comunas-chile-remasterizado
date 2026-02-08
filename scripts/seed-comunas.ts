#!/usr/bin/env bun
/**
 * CHILELE - Comunas Data Seeder
 *
 * Seeds the public.comunas table in Supabase with data from public/data/comunas.json
 *
 * Usage:
 *   bun run scripts/seed-comunas.ts
 *
 * Environment variables required:
 *   - VITE_SUPABASE_URL: Supabase project URL
 *   - SUPABASE_SERVICE_ROLE_KEY: Service role key (admin access)
 */

import { createClient } from '@supabase/supabase-js';
import { readFile } from 'fs/promises';
import { resolve } from 'path';

// =====================================================
// Types
// =====================================================

interface ComunaJSON {
  code: string;
  tipo: string;
  nombre: string;
  lat: number;
  lng: number;
  url: string;
  relacion: number;
  poblacion: number;
  superficie: number;
  regionShow: string;
  provinciaShow: string;
  idh: string;
  personaje: string;
  hecho: string;
  dato_curioso: string;
}

interface ComunaDB {
  code: string;
  tipo: string;
  nombre: string;
  lat: number;
  lng: number;
  url: string;
  relacion: number;
  poblacion: number;
  superficie: number;
  region_show: string;
  provincia_show: string;
  idh: string;
  personaje: string;
  hecho: string;
  dato_curioso: string;
}

// =====================================================
// Configuration
// =====================================================

const BATCH_SIZE = 50;

// =====================================================
// Helper Functions
// =====================================================

/**
 * Maps camelCase JSON fields to snake_case database columns
 */
function mapComunaToDBFormat(comuna: ComunaJSON): ComunaDB {
  return {
    code: comuna.code,
    tipo: comuna.tipo,
    nombre: comuna.nombre,
    lat: comuna.lat,
    lng: comuna.lng,
    url: comuna.url,
    relacion: comuna.relacion,
    poblacion: comuna.poblacion,
    superficie: comuna.superficie,
    region_show: comuna.regionShow,
    provincia_show: comuna.provinciaShow,
    idh: comuna.idh,
    personaje: comuna.personaje,
    hecho: comuna.hecho,
    dato_curioso: comuna.dato_curioso,
  };
}

/**
 * Splits an array into chunks of specified size
 */
function chunkArray<T>(array: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

// =====================================================
// Main Seeding Logic
// =====================================================

async function seedComunas() {
  console.log('🗺️  CHILELE - Comunas Data Seeder');
  console.log('=' .repeat(50));
  console.log();

  // Check environment variables
  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    console.error('❌ Error: Missing required environment variables');
    console.error();
    console.error('Please set the following environment variables:');
    console.error('  - VITE_SUPABASE_URL: Your Supabase project URL');
    console.error('  - SUPABASE_SERVICE_ROLE_KEY: Your Supabase service role key');
    console.error();
    console.error('You can find these in your Supabase Dashboard under:');
    console.error('  Project Settings > API > Project URL and service_role key');
    console.error();
    console.error('Example:');
    console.error('  VITE_SUPABASE_URL=https://xxxxx.supabase.co \\');
    console.error('  SUPABASE_SERVICE_ROLE_KEY=xxxxx \\');
    console.error('  bun run scripts/seed-comunas.ts');
    process.exit(1);
  }

  // Create Supabase admin client
  console.log('🔌 Connecting to Supabase...');
  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  // Read comunas.json
  console.log('📖 Reading comunas.json...');
  const jsonPath = resolve(process.cwd(), 'public', 'data', 'comunas.json');

  let comunasData: ComunaJSON[];
  try {
    const fileContent = await readFile(jsonPath, 'utf-8');
    comunasData = JSON.parse(fileContent);
    console.log(`✅ Loaded ${comunasData.length} comunas from JSON`);
  } catch (error) {
    console.error('❌ Error reading comunas.json:', error);
    process.exit(1);
  }

  // Transform data to database format
  console.log('🔄 Transforming data to database format...');
  const comunasDB = comunasData.map(mapComunaToDBFormat);

  // Split into batches
  const batches = chunkArray(comunasDB, BATCH_SIZE);
  const totalBatches = batches.length;
  console.log(`📦 Split into ${totalBatches} batches of ${BATCH_SIZE} rows`);
  console.log();

  // Insert batches
  let totalInserted = 0;
  let errors = 0;

  for (let i = 0; i < batches.length; i++) {
    const batch = batches[i];
    const batchNum = i + 1;

    try {
      const { error } = await supabase
        .from('comunas')
        .upsert(batch, {
          onConflict: 'code',
          ignoreDuplicates: false,
        });

      if (error) {
        console.error(`❌ Batch ${batchNum}/${totalBatches} failed:`, error.message);
        errors++;
      } else {
        totalInserted += batch.length;
        console.log(`✅ Batch ${batchNum}/${totalBatches} inserted (${batch.length} rows)`);
      }
    } catch (error) {
      console.error(`❌ Batch ${batchNum}/${totalBatches} error:`, error);
      errors++;
    }
  }

  console.log();
  console.log('=' .repeat(50));

  // Verify total rows in table
  console.log('🔍 Verifying database...');
  const { count, error: countError } = await supabase
    .from('comunas')
    .select('*', { count: 'exact', head: true });

  if (countError) {
    console.error('❌ Error counting rows:', countError.message);
  } else {
    console.log(`📊 Total rows in comunas table: ${count}`);
  }

  console.log();
  console.log('=' .repeat(50));

  if (errors > 0) {
    console.log(`⚠️  Seeding completed with ${errors} error(s)`);
    console.log(`✅ Successfully inserted: ${totalInserted} rows`);
    process.exit(1);
  } else {
    console.log('✅ Seeding completed successfully!');
    console.log(`📝 Total comunas inserted/updated: ${totalInserted}`);
    console.log();
    console.log('🎮 You can now use the comunas data in your game!');
  }
}

// =====================================================
// Execute
// =====================================================

seedComunas().catch((error) => {
  console.error('❌ Fatal error:', error);
  process.exit(1);
});
