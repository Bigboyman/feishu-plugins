import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { zipSync, unzipSync } from 'fflate';
const source = fileURLToPath(new URL('../dist/', import.meta.url));
const files = {};
async function walk(dir) {
  for (const item of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, item.name);
    if (item.isDirectory()) await walk(path);
    else files[relative(source, path).replaceAll('\\', '/')] = new Uint8Array(await readFile(path));
  }
}
await walk(source);
if (!files['index.html']) throw new Error('index.html must be at archive root');
const archive = zipSync(files, { level: 9 });
const restored = unzipSync(archive);
for (const [name, bytes] of Object.entries(files)) {
  if (Buffer.compare(Buffer.from(bytes), Buffer.from(restored[name])) !== 0) throw new Error(`Archive mismatch: ${name}`);
}
const dir = new URL('../releases/', import.meta.url);
await mkdir(dir, { recursive: true });
const name = 'dashboard-clock-v0.1.0.zip';
await writeFile(new URL(name, dir), archive);
const sha = createHash('sha256').update(archive).digest('hex');
await writeFile(new URL(`${name}.sha256`, dir), `${sha}  ${name}\n`);
console.log(`Created and verified releases/${name} (${archive.length} bytes, ${Object.keys(files).length} files)`);
console.log(`SHA256: ${sha}`);
