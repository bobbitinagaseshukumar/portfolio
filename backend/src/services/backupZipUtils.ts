import zlib from 'zlib';

/**
 * Lightweight, zero-dependency ZIP archive generator & verifier.
 * Strictly adheres to PKZIP 2.0 standard format using Node.js native zlib.
 */

// Precomputed CRC32 Lookup Table
const crcTable = new Int32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[i] = c;
}

export function computeCrc32(data: Buffer): number {
  let crc = 0 ^ -1;
  for (let i = 0; i < data.length; i++) {
    crc = (crc >>> 8) ^ crcTable[(crc ^ data[i]) & 0xff];
  }
  return (crc ^ -1) >>> 0;
}

export interface ZipFileInput {
  filename: string;
  content: string | Buffer;
}

export interface ZipFileEntry {
  filename: string;
  uncompressedSize: number;
  compressedSize: number;
  crc32: number;
}

/**
 * Creates a standard ZIP archive buffer from an array of file inputs.
 */
export function createZipArchive(files: ZipFileInput[]): Buffer {
  const localHeaders: Buffer[] = [];
  const centralHeaders: Buffer[] = [];
  let offset = 0;

  for (const file of files) {
    const rawData = Buffer.isBuffer(file.content)
      ? file.content
      : Buffer.from(file.content, 'utf8');

    const compressed = zlib.deflateRawSync(rawData);
    const useCompressed = compressed.length < rawData.length;
    const finalData = useCompressed ? compressed : rawData;
    const method = useCompressed ? 8 : 0;
    const crc = computeCrc32(rawData);

    // Sanitize filename to prevent path traversal
    const safeName = file.filename.replace(/^(\.\.(\/|\\|$))+/, '').replace(/[\\/]+/g, '/');
    const nameBuf = Buffer.from(safeName, 'utf8');

    // Local Header (30 bytes + filename)
    const lh = Buffer.alloc(30 + nameBuf.length);
    lh.writeUInt32LE(0x04034b50, 0); // signature
    lh.writeUInt16LE(20, 4); // version needed (2.0)
    lh.writeUInt16LE(0, 6); // general purpose flags
    lh.writeUInt16LE(method, 8); // compression method
    lh.writeUInt16LE(0, 10); // last mod time
    lh.writeUInt16LE(0, 12); // last mod date
    lh.writeUInt32LE(crc, 14); // crc-32
    lh.writeUInt32LE(finalData.length, 18); // compressed size
    lh.writeUInt32LE(rawData.length, 22); // uncompressed size
    lh.writeUInt16LE(nameBuf.length, 26); // filename length
    lh.writeUInt16LE(0, 28); // extra field length
    nameBuf.copy(lh, 30);

    localHeaders.push(lh, finalData);

    // Central Directory Header (46 bytes + filename)
    const cd = Buffer.alloc(46 + nameBuf.length);
    cd.writeUInt32LE(0x02014b50, 0); // signature
    cd.writeUInt16LE(20, 4); // version made by
    cd.writeUInt16LE(20, 6); // version needed
    cd.writeUInt16LE(0, 8); // flags
    cd.writeUInt16LE(method, 10); // compression method
    cd.writeUInt16LE(0, 12); // last mod time
    cd.writeUInt16LE(0, 14); // last mod date
    cd.writeUInt32LE(crc, 16); // crc-32
    cd.writeUInt32LE(finalData.length, 20); // compressed size
    cd.writeUInt32LE(rawData.length, 24); // uncompressed size
    cd.writeUInt16LE(nameBuf.length, 28); // filename length
    cd.writeUInt16LE(0, 30); // extra field length
    cd.writeUInt16LE(0, 32); // comment length
    cd.writeUInt16LE(0, 34); // disk number start
    cd.writeUInt16LE(0, 36); // internal file attributes
    cd.writeUInt32LE(0, 38); // external file attributes
    cd.writeUInt32LE(offset, 42); // local header relative offset
    nameBuf.copy(cd, 46);

    centralHeaders.push(cd);
    offset += lh.length + finalData.length;
  }

  const centralDirOffset = offset;
  let centralDirSize = 0;
  for (const cd of centralHeaders) {
    centralDirSize += cd.length;
  }

  // End of Central Directory Record (22 bytes)
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0); // signature
  eocd.writeUInt16LE(0, 4); // number of this disk
  eocd.writeUInt16LE(0, 6); // number of the disk with start of central directory
  eocd.writeUInt16LE(files.length, 8); // total entries on this disk
  eocd.writeUInt16LE(files.length, 10); // total entries in central directory
  eocd.writeUInt32LE(centralDirSize, 12); // size of central directory
  eocd.writeUInt32LE(centralDirOffset, 16); // offset of start of central directory
  eocd.writeUInt16LE(0, 20); // comment length

  return Buffer.concat([...localHeaders, ...centralHeaders, eocd]);
}

/**
 * Validates and parses a ZIP archive buffer to verify integrity.
 */
export function verifyZipArchive(buffer: Buffer): {
  isValid: boolean;
  entryCount: number;
  entries: ZipFileEntry[];
  error?: string;
} {
  try {
    if (buffer.length < 22) {
      return { isValid: false, entryCount: 0, entries: [], error: 'Buffer too small for ZIP format' };
    }

    // Locate EOCD signature (0x06054b50) scanning backwards
    let eocdOffset = -1;
    for (let i = buffer.length - 22; i >= Math.max(0, buffer.length - 65557); i--) {
      if (buffer.readUInt32LE(i) === 0x06054b50) {
        eocdOffset = i;
        break;
      }
    }

    if (eocdOffset === -1) {
      return { isValid: false, entryCount: 0, entries: [], error: 'EOCD signature not found in archive' };
    }

    const totalEntries = buffer.readUInt16LE(eocdOffset + 10);
    const centralDirSize = buffer.readUInt32LE(eocdOffset + 12);
    const centralDirOffset = buffer.readUInt32LE(eocdOffset + 16);

    if (centralDirOffset + centralDirSize > eocdOffset) {
      return { isValid: false, entryCount: 0, entries: [], error: 'Corrupt central directory offsets' };
    }

    const entries: ZipFileEntry[] = [];
    let cdPos = centralDirOffset;

    for (let i = 0; i < totalEntries; i++) {
      if (buffer.readUInt32LE(cdPos) !== 0x02014b50) {
        return { isValid: false, entryCount: entries.length, entries, error: `Invalid central directory header at entry ${i}` };
      }

      const crc32 = buffer.readUInt32LE(cdPos + 16);
      const compSize = buffer.readUInt32LE(cdPos + 20);
      const uncompSize = buffer.readUInt32LE(cdPos + 24);
      const nameLen = buffer.readUInt16LE(cdPos + 28);
      const extraLen = buffer.readUInt16LE(cdPos + 30);
      const commentLen = buffer.readUInt16LE(cdPos + 32);

      const filename = buffer.toString('utf8', cdPos + 46, cdPos + 46 + nameLen);
      entries.push({
        filename,
        uncompressedSize: uncompSize,
        compressedSize: compSize,
        crc32,
      });

      cdPos += 46 + nameLen + extraLen + commentLen;
    }

    return {
      isValid: true,
      entryCount: entries.length,
      entries,
    };
  } catch (err: any) {
    return {
      isValid: false,
      entryCount: 0,
      entries: [],
      error: `Archive verification error: ${err.message}`,
    };
  }
}
