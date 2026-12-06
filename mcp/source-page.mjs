import { createHash } from 'node:crypto';
import { constants } from 'node:fs';
import { lstat, open, realpath } from 'node:fs/promises';
import path from 'node:path';
import { fail } from './bridge.mjs';

const maxBytes = 18_000_000;
const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const invalid = message => fail('SOURCE_INVALID', message, 400);
const platformPath = value => process.platform === 'win32' ? value.toLowerCase() : value;

export async function readSourcePage(sourcePath, expectedSha256) {
  const fileName = path.basename(sourcePath);
  if (!path.isAbsolute(sourcePath) || !/\.png$/i.test(fileName)
    || (process.platform === 'win32' && !/^[a-z]:[\\/][^:]+$/i.test(sourcePath))) {
    throw invalid('Provide the absolute local path of one PNG.');
  }

  let bytes;
  try {
    const requested = path.resolve(sourcePath);
    const resolved = await realpath(requested);
    if (platformPath(requested) !== platformPath(resolved) || !(await lstat(requested)).isFile()) {
      throw invalid('The source must be an ordinary local file.');
    }
    const file = await open(requested, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
    try {
      const info = await file.stat();
      if (!info.isFile() || info.size < 45 || info.size > maxBytes) {
        throw invalid('The source PNG must be a regular file up to 18 MB.');
      }
      bytes = Buffer.alloc(info.size + 1);
      let offset = 0;
      while (offset < bytes.length) {
        const { bytesRead } = await file.read(bytes, offset, bytes.length - offset, offset);
        if (bytesRead === 0) break;
        offset += bytesRead;
      }
      if (offset !== info.size) throw invalid('The PNG changed while being read.');
      bytes = bytes.subarray(0, offset);
    } finally {
      await file.close();
    }
  } catch (error) {
    if (error.code === 'SOURCE_INVALID') throw error;
    throw invalid('The source PNG could not be read.');
  }

  if (!bytes.subarray(0, 8).equals(signature) || bytes.readUInt32BE(8) !== 13
    || bytes.toString('ascii', 12, 16) !== 'IHDR') {
    throw invalid('The supplied file is not a PNG.');
  }
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (!width || !height || width > 8192 || height > 8192 || width * height > 24_000_000) {
    throw invalid('The source PNG dimensions are outside the supported range.');
  }
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  if (expectedSha256 && sha256 !== expectedSha256.toLowerCase()) {
    throw fail('SOURCE_HASH_MISMATCH', 'The PNG does not match the supplied SHA-256.', 400);
  }
  return { fileName, width, height, sha256, dataUrl: 'data:image/png;base64,' + bytes.toString('base64') };
}
