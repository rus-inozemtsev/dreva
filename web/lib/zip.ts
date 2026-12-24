/**
 * @see https://pkware.cachefly.net/webdocs/casestudies/APPNOTE.TXT
 */

/** File of an archive. */
interface ZipFile {
  path: string;
  content: Blob;
  /** Time of the latest change in milliseconds. */
  modified: number;
}

/** Signatures of the parts of an archive. */
const SIGNATURES = {
  file: 0x04034b50,
  entry: 0x02014b50,
  end: 0x06054b50,
};

/** Version of the format that supports folders. */
const VERSION = 20;

/** Flag of the names in UTF-8. */
const UTF8 = 0x0800;

/** Number of the values of one byte. */
const BYTE_VALUES = 256;

/** Remainders of the checksum for every byte. */
const CHECKSUMS = Uint32Array.from({ length: BYTE_VALUES }, (_, byte) => {
  let value = byte;
  for (let bit = 0; bit < 8; bit += 1) {
    value = value & 1 ? (value >>> 1) ^ 0xedb88320 : value >>> 1;
  }
  return value;
});

/** Returns the CRC-32 checksum of bytes. */
function checksum(bytes: Uint8Array): number {
  let value = 0xffffffff;
  for (const byte of bytes) {
    value = (value >>> 8) ^ CHECKSUMS[(value ^ byte) & 0xff];
  }
  return (value ^ 0xffffffff) >>> 0;
}

/** Returns the date and the time in the format of MS-DOS. */
function toDosTime(time: number): [time: number, date: number] {
  const date = new Date(time);
  const year = Math.max(date.getFullYear() - 1980, 0);
  return [
    (date.getHours() << 11) |
      (date.getMinutes() << 5) |
      (date.getSeconds() >> 1),
    (year << 9) | ((date.getMonth() + 1) << 5) | date.getDate(),
  ];
}

/** Writes numbers one after another. A pair has the size in bytes and the value. */
function pack(fields: [size: 2 | 4, value: number][]): Uint8Array<ArrayBuffer> {
  const length = fields.reduce((sum, [size]) => sum + size, 0);
  const view = new DataView(new ArrayBuffer(length));
  let offset = 0;
  for (const [size, value] of fields) {
    if (size === 2) {
      view.setUint16(offset, value, true);
    } else {
      view.setUint32(offset, value, true);
    }
    offset += size;
  }
  return new Uint8Array(view.buffer);
}

/**
 * Builds a ZIP archive without compression.
 *
 * - writes each file after its header
 * - writes the list of the files at the end
 */
export async function createZip(files: ZipFile[]): Promise<Blob> {
  const parts: BlobPart[] = [];
  const entries: BlobPart[] = [];
  let offset = 0;
  let entriesSize = 0;
  for (const { path, content, modified } of files) {
    const name = new TextEncoder().encode(path);
    const sum = checksum(new Uint8Array(await content.arrayBuffer()));
    const [time, date] = toDosTime(modified);
    const common: [2 | 4, number][] = [
      [2, VERSION],
      [2, UTF8],
      [2, 0],
      [2, time],
      [2, date],
      [4, sum],
      [4, content.size],
      [4, content.size],
      [2, name.length],
      [2, 0],
    ];
    const header = pack([[4, SIGNATURES.file], ...common]);
    const entry = pack([
      [4, SIGNATURES.entry],
      [2, VERSION],
      ...common,
      [2, 0],
      [2, 0],
      [2, 0],
      [4, 0],
      [4, offset],
    ]);
    parts.push(header, name, content);
    entries.push(entry, name);
    offset += header.length + name.length + content.size;
    entriesSize += entry.length + name.length;
  }
  const end = pack([
    [4, SIGNATURES.end],
    [2, 0],
    [2, 0],
    [2, files.length],
    [2, files.length],
    [4, entriesSize],
    [4, offset],
    [2, 0],
  ]);
  return new Blob([...parts, ...entries, end], { type: "application/zip" });
}
