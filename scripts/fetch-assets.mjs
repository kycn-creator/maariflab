// Poly Haven (CC0) varlıklarını public/assets altına indirir ve .glb olarak paketler.
// Kullanım: npm run assets
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const OUT = 'public/assets';
const RES = '1k';
const API = 'https://api.polyhaven.com/files/';

const HDRIS = ['white_studio_05'];
const TEXTURES = ['oak_veneer_01', 'long_white_tiles', 'metal_plate'];
const MODELS = ['vintage_microscope', 'SchoolChair_01'];

async function getJSON(id) {
  const r = await fetch(API + id, { headers: { 'User-Agent': 'MaarifLab/0.2' } });
  if (!r.ok) throw new Error(`${id}: ${r.status}`);
  return r.json();
}
async function download(url, dest) {
  await mkdir(dirname(dest), { recursive: true });
  const r = await fetch(url, { headers: { 'User-Agent': 'MaarifLab/0.2' } });
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  await writeFile(dest, Buffer.from(await r.arrayBuffer()));
  console.log('  ✓', dest);
}

for (const id of HDRIS) {
  console.log('HDRI', id);
  const j = await getJSON(id);
  await download(j.hdri[RES].hdr.url, join(OUT, 'hdri', `${id}_${RES}.hdr`));
}

for (const id of TEXTURES) {
  console.log('TEX', id);
  const j = await getJSON(id);
  const maps = { diff: 'Diffuse', nor: 'nor_gl', rough: 'Rough', arm: 'arm' };
  for (const [k, key] of Object.entries(maps)) {
    const e = j[key]?.[RES]?.jpg;
    if (e) await download(e.url, join(OUT, 'tex', id, `${k}.jpg`));
  }
}

for (const id of MODELS) {
  console.log('MODEL', id);
  const j = await getJSON(id);
  const g = j.gltf[RES].gltf;
  await download(g.url, join(OUT, 'models', id, `${id}.gltf`));
  for (const [rel, f] of Object.entries(g.include || {})) {
    await download(f.url, join(OUT, 'models', id, rel));
  }
  const dir = join(OUT, 'models', id);
  const json = JSON.parse(await readFile(join(dir, `${id}.gltf`), 'utf8'));
  const bin = await readFile(join(dir, `${id}.bin`));
  delete json.buffers[0].uri;
  json.buffers[0].byteLength = bin.length;
  let jb = Buffer.from(JSON.stringify(json), 'utf8');
  while (jb.length % 4 !== 0) jb = Buffer.concat([jb, Buffer.from([0x20])]);
  let bb = bin;
  while (bb.length % 4 !== 0) bb = Buffer.concat([bb, Buffer.from([0x00])]);
  const total = 12 + 8 + jb.length + 8 + bb.length;
  const out = Buffer.alloc(total);
  out.writeUInt32LE(0x46546C67, 0);
  out.writeUInt32LE(2, 4);
  out.writeUInt32LE(total, 8);
  out.writeUInt32LE(jb.length, 12);
  out.writeUInt32LE(0x4E4F534A, 16);
  jb.copy(out, 20);
  const bo = 20 + jb.length;
  out.writeUInt32LE(bb.length, bo);
  out.writeUInt32LE(0x004E4942, bo + 4);
  bb.copy(out, bo + 8);
  await writeFile(join(dir, `${id}.glb`), out);
  console.log('  ✓ GLB:', join(dir, `${id}.glb`));
}
console.log('Bitti. Lisans: CC0 (Poly Haven).');

