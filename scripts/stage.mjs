import { cp, mkdir, readdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const output = new URL('../dist/', import.meta.url);
// Fixed repository-owned path. Keep the tracked deployment snapshot free of stale assets.
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(new URL('../plugins/bitable/dashboard/clock/dist/', import.meta.url), output, { recursive: true });
console.log(`Staged clock deployment: ${root}dist (${(await readdir(output)).length} entries)`);
