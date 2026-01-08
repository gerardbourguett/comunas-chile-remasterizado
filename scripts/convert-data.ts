import { comunas } from "../comunas";
import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";

const TARGET_PATH = "public/data/comunas.json";

async function convert() {
  console.log("Converting comunas.ts to JSON...");

  // Ensure directory exists
  await mkdir(dirname(TARGET_PATH), { recursive: true });

  const jsonContent = JSON.stringify(comunas, null, 2);
  await Bun.write(TARGET_PATH, jsonContent);

  console.log(`Successfully wrote ${comunas.length} comunas to ${TARGET_PATH}`);
}

convert().catch(console.error);
