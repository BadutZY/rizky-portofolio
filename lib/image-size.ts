import { closeSync, openSync, readSync } from "node:fs";
import { join } from "node:path";

export type Dimensions = { width: number; height: number };

const cache = new Map<string, Dimensions | null>();

/**
 * Reads the pixel size of a WebP, PNG or JPEG in /public at build time.
 * Used to give <img> real width and height so the page does not jump while loading.
 */
export function imageSize(publicPath: string): Dimensions | null {
  if (cache.has(publicPath)) return cache.get(publicPath)!;
  let result: Dimensions | null = null;
  try {
    const fd = openSync(join(process.cwd(), "public", publicPath), "r");
    const buf = Buffer.alloc(64);
    readSync(fd, buf, 0, 64, 0);
    closeSync(fd);

    if (buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") {
      const kind = buf.toString("ascii", 12, 16);
      if (kind === "VP8 ") result = { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
      else if (kind === "VP8L") {
        const b = buf.readUInt32LE(21);
        result = { width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 };
      } else if (kind === "VP8X") result = { width: 1 + buf.readUIntLE(24, 3), height: 1 + buf.readUIntLE(27, 3) };
    } else if (buf.readUInt32BE(0) === 0x89504e47) {
      result = { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    }
  } catch {
    result = null;
  }
  if (result && (!result.width || !result.height)) result = null;
  cache.set(publicPath, result);
  return result;
}
