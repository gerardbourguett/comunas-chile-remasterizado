# CHILELE - Database Scripts

Scripts administrativos para la gestion de la base de datos de Supabase.

## seed-comunas.ts

Script de sembrado de datos que inserta/actualiza todas las comunas de Chile en Supabase.

### Requisitos

1. Variables de entorno configuradas (crear `.env.local` desde `.env.example`):
   - `VITE_SUPABASE_URL`: URL de tu proyecto Supabase
   - `SUPABASE_SERVICE_ROLE_KEY`: Service role key (admin)

2. Schema de base de datos aplicado:
   ```bash
   # En Supabase SQL Editor, ejecuta:
   # 1. supabase-schema.sql (tablas de usuarios)
   # 2. supabase-comunas.sql (tabla de comunas)
   ```

### Uso

```bash
# Opcion 1: Via npm script
bun run seed:comunas

# Opcion 2: Directo
bun run scripts/seed-comunas.ts
```

### Que hace

1. Lee `public/data/comunas.json` (346 comunas)
2. Transforma campos camelCase a snake_case:
   - `regionShow` → `region_show`
   - `provinciaShow` → `provincia_show`
3. Inserta en batches de 50 filas usando `upsert`
4. Usa `onConflict: 'code'` para actualizar duplicados
5. Reporta progreso y total final

### Salida esperada

```
🗺️  CHILELE - Comunas Data Seeder
==================================================

🔌 Connecting to Supabase...
📖 Reading comunas.json...
✅ Loaded 346 comunas from JSON
🔄 Transforming data to database format...
📦 Split into 7 batches of 50 rows

✅ Batch 1/7 inserted (50 rows)
✅ Batch 2/7 inserted (50 rows)
✅ Batch 3/7 inserted (50 rows)
✅ Batch 4/7 inserted (50 rows)
✅ Batch 5/7 inserted (50 rows)
✅ Batch 6/7 inserted (50 rows)
✅ Batch 7/7 inserted (46 rows)

==================================================
🔍 Verifying database...
📊 Total rows in comunas table: 346

==================================================
✅ Seeding completed successfully!
📝 Total comunas inserted/updated: 346

🎮 You can now use the comunas data in your game!
```

### Seguridad

- El service role key tiene acceso completo a la base de datos
- NUNCA expongas este key en codigo cliente
- Solo usalo en scripts del lado del servidor
- Agregalo a `.gitignore` (`.env.local` ya esta ignorado)

### Troubleshooting

**Error: Missing required environment variables**
- Asegurate de tener `.env.local` con las variables correctas
- Verifica que los valores no tengan espacios o comillas extras

**Error: relation "comunas" does not exist**
- Ejecuta `supabase-comunas.sql` en el SQL Editor de Supabase

**Error: permission denied**
- Verifica que estas usando el `service_role` key, no el `anon` key
- El service role key empieza con `eyJ` y es mucho mas largo

**Batches fallan aleatoriamente**
- Puede ser un problema de red o limites de rate
- El script continuara con los siguientes batches
- Ejecutalo de nuevo, el upsert manejara duplicados
