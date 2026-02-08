const fs = require('fs');
const path = require('path');

// Read the JSON file
const jsonPath = path.join(__dirname, 'public', 'data', 'comunas.json');
const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

console.log(`Processing ${data.length} communes...`);

// Function to escape single quotes for SQL
function escapeSql(value) {
  if (value === null || value === undefined) {
    return 'NULL';
  }
  if (typeof value === 'string') {
    // Escape single quotes by doubling them
    return "'" + value.replace(/'/g, "''") + "'";
  }
  return value;
}

// Generate SQL INSERT statement
let sql = '-- SQL seed file for comunas table\n';
sql += '-- Generated from public/data/comunas.json\n';
sql += `-- Total records: ${data.length}\n\n`;

sql += 'INSERT INTO public.comunas (code, tipo, nombre, lat, lng, url, relacion, poblacion, superficie, region_show, provincia_show, idh, personaje, hecho, dato_curioso) VALUES\n';

const values = data.map((row, index) => {
  const rowValues = [
    escapeSql(row.code),
    escapeSql(row.tipo),
    escapeSql(row.nombre),
    row.lat,
    row.lng,
    escapeSql(row.url),
    row.relacion,
    row.poblacion,
    row.superficie,
    escapeSql(row.regionShow),
    escapeSql(row.provinciaShow),
    escapeSql(row.idh),
    escapeSql(row.personaje),
    escapeSql(row.hecho),
    escapeSql(row.dato_curioso)
  ].join(', ');

  const isLast = index === data.length - 1;
  return '  (' + rowValues + ')' + (isLast ? ';' : ',');
});

sql += values.join('\n');

// Write to file
const outputPath = path.join(__dirname, 'supabase-comunas-seed.sql');
fs.writeFileSync(outputPath, sql, 'utf8');

console.log(`✓ SQL file generated successfully: ${outputPath}`);
console.log(`✓ Total records: ${data.length}`);
