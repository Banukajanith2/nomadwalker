/**
 * Reads an image's pixel size from the start of the file (JPEG, PNG, WebP,
 * GIF), synchronously and with no dependencies. Used at build time so the
 * photo gallery can lay photos out at their real shape. Server only.
 */
import fs from "node:fs";
import path from "node:path";

export interface Size {
  width: number;
  height: number;
}

/** `src` is a public path like "/photos/films/x/photos/0/image.jpg". */
export function imageSize(src: string): Size | null {
  let buf: Buffer;
  try {
    const fd = fs.openSync(path.join(process.cwd(), "public", src), "r");
    try {
      // JPEG can put its size after a big EXIF block (phone photos), so read generously.
      buf = Buffer.alloc(512 * 1024);
      const n = fs.readSync(fd, buf, 0, buf.length, 0);
      buf = buf.subarray(0, n);
    } finally {
      fs.closeSync(fd);
    }
  } catch {
    return null;
  }
  return png(buf) ?? jpeg(buf) ?? webp(buf) ?? gif(buf);
}

function png(b: Buffer): Size | null {
  if (b.length < 24 || b.readUInt32BE(0) !== 0x89504e47) return null;
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}

function gif(b: Buffer): Size | null {
  if (b.length < 10 || b.toString("ascii", 0, 3) !== "GIF") return null;
  return { width: b.readUInt16LE(6), height: b.readUInt16LE(8) };
}

function webp(b: Buffer): Size | null {
  if (b.length < 30 || b.toString("ascii", 0, 4) !== "RIFF" || b.toString("ascii", 8, 12) !== "WEBP") return null;
  const kind = b.toString("ascii", 12, 16);
  if (kind === "VP8X") return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
  if (kind === "VP8 ") return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
  if (kind === "VP8L") {
    const bits = b.readUInt32LE(21);
    return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >> 14) & 0x3fff) };
  }
  return null;
}

function jpeg(b: Buffer): Size | null {
  if (b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8) return null;
  let i = 2;
  let size: Size | null = null;
  let orientation = 1;
  while (i + 9 < b.length) {
    if (b[i] !== 0xff) return size;
    const marker = b[i + 1];
    const len = b.readUInt16BE(i + 2);
    // EXIF orientation: 5–8 mean the photo is stored sideways (portrait phone shots).
    if (marker === 0xe1 && b.toString("ascii", i + 4, i + 8) === "Exif") orientation = exifOrientation(b, i + 10) ?? 1;
    // SOF0–SOF15, except DHT (C4), JPG (C8) and DAC (CC), carry the frame size.
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      size = { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) };
      break;
    }
    i += 2 + len;
  }
  if (size && orientation >= 5) return { width: size.height, height: size.width };
  return size;
}

function exifOrientation(b: Buffer, tiff: number): number | null {
  if (tiff + 8 > b.length) return null;
  const le = b.toString("ascii", tiff, tiff + 2) === "II";
  const u16 = (o: number) => (le ? b.readUInt16LE(o) : b.readUInt16BE(o));
  const u32 = (o: number) => (le ? b.readUInt32LE(o) : b.readUInt32BE(o));
  const ifd = tiff + u32(tiff + 4);
  if (ifd + 2 > b.length) return null;
  const count = u16(ifd);
  for (let k = 0; k < count; k++) {
    const e = ifd + 2 + k * 12;
    if (e + 12 > b.length) return null;
    if (u16(e) === 0x0112) return u16(e + 8);
  }
  return null;
}
