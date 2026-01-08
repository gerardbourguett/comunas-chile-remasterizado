import { comunas } from "../comunas";
import { readFileSync, writeFileSync } from "fs";
import { join } from "path";

// Load Wikipedia Data
const wikiPath = join(
  process.cwd(),
  "public",
  "data",
  "comunas-wikipedia.json"
);
const wikiDataRaw = readFileSync(wikiPath, "utf-8");
const wikiData = JSON.parse(wikiDataRaw);

// Helper to clean numbers
const parseNumber = (str: string) => {
  if (!str) return 0;
  // Remove dots (thousands separator) and spaces
  let clean = str.replace(/\./g, "").replace(/\s/g, "");
  // Replace comma with dot (decimal separator)
  clean = clean.replace(",", ".");
  return parseFloat(clean) || 0;
};

// Helper to clean text
const cleanRegion = (str: string) => {
  if (!str) return "";
  // Remove "Bandera de la Región de " prefix or similar patterns if present
  // The data looks like: "Bandera de la Región de Arica y Parinacota Arica y Parinacota"
  // It seems to repeat the name after the flag alt text?
  // Let's try to extract the last meaningful part or strip common prefixes.
  // Actually, looking at the JSON: "Bandera de la Región de Arica y Parinacota\u00A0Arica y Parinacota"
  // It has a non-breaking space.

  // Strategy: split by nbsp (\u00A0) and take the last part if valid, otherwise try to strip "Bandera..."
  const parts = str.split("\u00A0");
  if (parts.length > 1) return parts[parts.length - 1];

  return str
    .replace("Bandera de la Región de ", "")
    .replace("Bandera de la Región ", "")
    .trim();
};

const merged = comunas.map((c) => {
  // Find matching wiki entry by CUT code
  // wikiData keys: "CUT (Código Único Territorial)"
  // The code in comunas.ts might be "05602" while wiki might have "5602" or "05602".
  // Let's normalize to string and compare.

  const code = c.code;
  const match = wikiData.find((w: any) => {
    // Normalize wiki code: padStart to 5 digits usually works for comparison if precise
    // But let's check exact match or integer match
    const wCode = w["CUT (Código Único Territorial)"].toString();
    // Try exact match or match as integers (to ignore leading zeros)
    return wCode === code || parseInt(wCode) === parseInt(code);
  });

  if (match) {
    return {
      ...c,
      poblacion: parseNumber(match["Población"]),
      superficie: parseNumber(match["Superficie"]),
      regionShow: cleanRegion(match["Región"]),
      provinciaShow: match["Provincia"],
      idh: match["IDH 2005"],
      // Keep original data for logic, add simplified fields for UI
    };
  } else {
    console.warn(`No match found for ${c.nombre} (${c.code})`);
    return c;
  }
});

const outputPath = join(process.cwd(), "public", "data", "comunas.json");
writeFileSync(outputPath, JSON.stringify(merged, null, 2));

console.log(`Merged ${merged.length} comunas. Saved to ${outputPath}`);
