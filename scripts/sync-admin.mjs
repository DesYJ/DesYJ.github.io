import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const version = process.env.SVELTIA_VERSION || '5.18.0';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const vendorDir = join(root, 'public/admin/vendor');
const packageBase = `https://unpkg.com/@sveltia/cms@${version}`;

const bundleResponse = await fetch(`${packageBase}/dist/sveltia-cms.js`);
if (!bundleResponse.ok) throw new Error(`Failed to download Sveltia bundle: ${bundleResponse.status}`);
const bundle = Buffer.from(await bundleResponse.arrayBuffer());
const sha256 = createHash('sha256').update(bundle).digest('hex');

await mkdir(vendorDir, { recursive: true });
await writeFile(join(vendorDir, 'sveltia-cms.js'), bundle);

const metaResponse = await fetch(`${packageBase}/dist/?meta`);
if (!metaResponse.ok) throw new Error(`Failed to read Sveltia file list: ${metaResponse.status}`);
const meta = await metaResponse.json();

// The main bundle lazy-loads workflow, Git and file-system chunks. Ship every
// non-map JS/font chunk so local repository mode also works offline.
const chunkFiles = meta.files
  .map((entry) => entry.path)
  .filter((path) => path.startsWith('/dist/chunks/') && !path.endsWith('.map'));

for (const path of chunkFiles) {
  const response = await fetch(`${packageBase}${path}`);
  if (!response.ok) throw new Error(`Failed to download ${path}: ${response.status}`);
  const target = join(vendorDir, path.replace(/^\/dist\//, ''));
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, Buffer.from(await response.arrayBuffer()));
}

const serviceWorker = await fetch(`${packageBase}/dist/sveltia-cms-sw.js`);
if (serviceWorker.ok) {
  await writeFile(join(vendorDir, 'sveltia-cms-sw.js'), Buffer.from(await serviceWorker.arrayBuffer()));
}

await writeFile(
  join(vendorDir, 'version.json'),
  `${JSON.stringify(
    {
      name: '@sveltia/cms',
      version,
      url: `${packageBase}/dist/sveltia-cms.js`,
      sha256,
      chunks: chunkFiles.length,
      downloaded: new Date().toISOString().slice(0, 10),
    },
    null,
    2,
  )}\n`,
  'utf8',
);

console.log(`Sveltia CMS ${version} -> public/admin/vendor/`);
console.log(`main size=${bundle.length} sha256=${sha256}; chunks=${chunkFiles.length}`);

for (const licenseUrl of [
  'https://raw.githubusercontent.com/sveltia/sveltia-cms/main/LICENSE.txt',
  'https://raw.githubusercontent.com/sveltia/sveltia-cms/main/LICENSE',
]) {
  try {
    const license = await fetch(licenseUrl);
    if (license.ok) {
      await writeFile(join(vendorDir, 'LICENSE.txt'), await license.text(), 'utf8');
      console.log(`license -> public/admin/vendor/LICENSE.txt (${licenseUrl})`);
      break;
    }
  } catch {
    // try the next URL
  }
}
