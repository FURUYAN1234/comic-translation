import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { readSourcePage } from '../mcp/source-page.mjs';

const fixture = fileURLToPath(new URL('./fixtures/portrait-comic.png', import.meta.url));

test('reads only the explicitly named local PNG and verifies the export hash', async () => {
  const bytes = await readFile(fixture);
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  const output = await readSourcePage(fixture, sha256);
  assert.equal(output.fileName, 'portrait-comic.png');
  assert.equal(output.sha256, sha256);
  assert.deepEqual([output.width, output.height], [bytes.readUInt32BE(16), bytes.readUInt32BE(20)]);
  assert.deepEqual(Buffer.from(output.dataUrl.split(',')[1], 'base64'), bytes);
  await assert.rejects(readSourcePage(fixture, '0'.repeat(64)), { code: 'SOURCE_HASH_MISMATCH' });
  await assert.rejects(readSourcePage('portrait-comic.png'), { code: 'SOURCE_INVALID' });
});

test('rejects a text file with a PNG extension and oversized image dimensions', async t => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'comic-mcp-source-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const invalid = path.join(directory, 'bad.png');
  await writeFile(invalid, 'x'.repeat(50));
  await assert.rejects(readSourcePage(invalid), { code: 'SOURCE_INVALID' });
  const bytes = await readFile(fixture);
  bytes.writeUInt32BE(9000, 16);
  await writeFile(invalid, bytes);
  await assert.rejects(readSourcePage(invalid), { code: 'SOURCE_INVALID' });
});
