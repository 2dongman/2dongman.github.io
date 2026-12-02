import { describe, it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { createDecipheriv, pbkdf2Sync } from 'node:crypto';

const envelope = JSON.parse(await readFile(new URL('./fixtures/sample-protected.json', import.meta.url), 'utf8'));
const testPassword = 'example-test-only-2025';
function decrypt(password, ciphertext = Buffer.from(envelope.ciphertext, 'base64'), slug = 'sample-protected') {
  const key = pbkdf2Sync(password, Buffer.from(envelope.salt, 'base64'), envelope.iterations, 32, 'sha256');
  const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(envelope.nonce, 'base64'));
  decipher.setAAD(Buffer.from(`archive-protected:2:${slug}`, 'utf8'));
  decipher.setAuthTag(ciphertext.subarray(-16));
  return JSON.parse(Buffer.concat([decipher.update(ciphertext.subarray(0, -16)), decipher.final()]).toString('utf8'));
}
describe('protected sample encryption', () => {
  it('decrypts the original body and encrypted attachment', () => {
    const payload = decrypt(testPassword);
    expect(payload.html).toContain('PROTECTED_SAMPLE_8164');
    expect(Buffer.from(payload.assets['asset-0'].bytes, 'base64').toString('utf8')).toContain('harmless encrypted attachment sample');
  });
  it('rejects an incorrect password', () => expect(() => decrypt('incorrect-password')).toThrow());
  it('rejects altered ciphertext', () => {
    const altered = Buffer.from(envelope.ciphertext, 'base64'); altered[0] ^= 1;
    expect(() => decrypt(testPassword, altered)).toThrow();
  });
  it('rejects ciphertext copied to a different protected post', () => {
    expect(() => decrypt(testPassword, Buffer.from(envelope.ciphertext, 'base64'), 'other-post')).toThrow();
  });
});
