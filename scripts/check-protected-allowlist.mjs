import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

const manifest = JSON.parse(await readFile('src/data/protected.json', 'utf8'));
if (!Array.isArray(manifest)) throw new Error('Protected metadata must be an array.');
const allowed = new Set();
for (const item of manifest) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug || '')) throw new Error('Invalid protected slug.');
  const name = `${item.slug}.json`;
  if (allowed.has(name)) throw new Error(`Duplicate protected slug: ${item.slug}`);
  allowed.add(name);
}
const folder = path.resolve('public', 'protected');
const entries = await readdir(folder, { withFileTypes: true }).catch(error => error.code === 'ENOENT' ? [] : Promise.reject(error));
for (const entry of entries) {
  if (!entry.isFile() || !allowed.has(entry.name)) throw new Error(`Unapproved protected asset: ${entry.name}`);
  const envelope = JSON.parse(await readFile(path.join(folder, entry.name), 'utf8'));
  const expected = ['ciphertext', 'iterations', 'kdf', 'nonce', 'salt', 'version'];
  const validBase64 = value => typeof value === 'string' && /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value);
  if (JSON.stringify(Object.keys(envelope).sort()) !== JSON.stringify(expected) || envelope.version !== 2 || envelope.kdf !== 'PBKDF2-SHA-256' || envelope.iterations !== 600000 || ![envelope.salt, envelope.nonce, envelope.ciphertext].every(validBase64) || Buffer.from(envelope.salt, 'base64').length !== 16 || Buffer.from(envelope.nonce, 'base64').length !== 12 || Buffer.from(envelope.ciphertext, 'base64').length < 16) throw new Error(`Invalid protected envelope: ${entry.name}`);
  allowed.delete(entry.name);
}
if (allowed.size) throw new Error(`Missing protected assets: ${[...allowed].join(', ')}`);
console.log('Protected asset allowlist verified.');
