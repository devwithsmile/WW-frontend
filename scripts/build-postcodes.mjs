/* eslint-env node */
// Run with a path to indian-pincodes@1.1.0/data/pincodes.json.
// Preserve first-match semantics from getPincodeDetails; see public/postcodes/LICENSE.
import { readFile, mkdir, writeFile } from 'node:fs/promises';
const source = process.argv[2];
if (!source) throw new Error('Usage: node scripts/build-postcodes.mjs <pincodes.json>');
const rows = JSON.parse(await readFile(source, 'utf8'));
const shards = {};
for (const row of rows) {
  const pin = String(row.pincode);
  if (!/^\d{6}$/.test(pin)) continue;
  const shard = shards[pin.slice(0, 2)] ??= {};
  shard[pin] ??= [row.name, row.state];
}
const directory = new URL('../public/postcodes/v1/', import.meta.url);
await mkdir(directory, { recursive: true });
for (const [prefix, rows] of Object.entries(shards)) {
  await writeFile(new URL(`${prefix}.json`, directory), JSON.stringify(rows));
}
