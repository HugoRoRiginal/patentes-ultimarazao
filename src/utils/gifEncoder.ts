/**
 * Lightweight, dependency-free GIF89a animated encoder with a fixed tactical
 * 32-color palette (5-bit indexed LZW). Produces small, sharp, looping .gif
 * files compatible with WhatsApp, Facebook, Discord, iOS Photos and Android.
 */

export const TACTICAL_PALETTE: ReadonlyArray<readonly [number, number, number]> = [
  [10, 18, 28],     // 0  deep midnight
  [20, 38, 54],     // 1  tactical navy dark
  [30, 52, 72],     // 2  tactical steel base
  [39, 66, 91],     // 3  tactical steel mid
  [54, 88, 118],    // 4  steel highlight
  [91, 155, 213],   // 5  steel blue accent
  [140, 190, 235],  // 6  sky glow
  [195, 212, 228],  // 7  soft slate text
  [240, 245, 250],  // 8  crisp white
  [242, 204, 77],   // 9  tactical gold
  [212, 175, 90],   // 10 antique gold
  [160, 128, 50],   // 11 dark gold
  [16, 185, 129],   // 12 emerald active
  [5, 120, 87],     // 13 emerald mid
  [6, 78, 59],      // 14 emerald dark
  [110, 231, 183],  // 15 emerald light
  [239, 68, 68],    // 16 crimson alert
  [185, 28, 28],    // 17 crimson mid
  [127, 29, 29],    // 18 crimson dark
  [252, 165, 165],  // 19 crimson light
  [146, 64, 14],    // 20 coffee bronze
  [120, 53, 15],    // 21 coffee dark
  [217, 119, 6],    // 22 amber warm
  [253, 224, 71],   // 23 bright yellow
  [148, 163, 184],  // 24 neutral slate
  [100, 116, 139],  // 25 muted slate
  [71, 85, 105],    // 26 dim slate
  [51, 65, 85],     // 27 slate dark
  [30, 41, 59],     // 28 slate deep
  [15, 23, 42],     // 29 charcoal
  [255, 255, 255],  // 30 pure white
  [0, 0, 0],        // 31 pure black
];

function findNearestColorIndex(r: number, g: number, b: number): number {
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < TACTICAL_PALETTE.length; i++) {
    const [pr, pg, pb] = TACTICAL_PALETTE[i];
    const dr = r - pr;
    const dg = g - pg;
    const db = b - pb;
    const dist = dr * dr + dg * dg + db * db;
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }
  return bestIdx;
}

class BitWriter {
  private buffer: number[] = [];
  private currentByte = 0;
  private bitPos = 0;

  writeBits(code: number, width: number): void {
    let val = code;
    for (let i = 0; i < width; i++) {
      if (val & 1) {
        this.currentByte |= 1 << this.bitPos;
      }
      this.bitPos += 1;
      if (this.bitPos === 8) {
        this.buffer.push(this.currentByte);
        this.currentByte = 0;
        this.bitPos = 0;
      }
      val >>= 1;
    }
  }

  finish(): number[] {
    if (this.bitPos > 0) {
      this.buffer.push(this.currentByte);
      this.currentByte = 0;
      this.bitPos = 0;
    }
    return this.buffer;
  }
}

function lzwEncode(indices: Uint8Array, minCodeSize: number): number[] {
  const clearCode = 1 << minCodeSize;
  const endCode = clearCode + 1;
  let nextCode = endCode + 1;
  let codeSize = minCodeSize + 1;
  const maxTableSize = 4096;

  let dict = new Map<number, number>();
  const writer = new BitWriter();
  writer.writeBits(clearCode, codeSize);

  let prefix = indices[0];
  for (let i = 1; i < indices.length; i++) {
    const k = indices[i];
    const key = (prefix << 8) | k;
    const existing = dict.get(key);
    if (existing !== undefined) {
      prefix = existing;
    } else {
      writer.writeBits(prefix, codeSize);
      if (nextCode < maxTableSize) {
        dict.set(key, nextCode);
        nextCode += 1;
        if (nextCode > 1 << codeSize && codeSize < 12) {
          codeSize += 1;
        }
      } else {
        writer.writeBits(clearCode, codeSize);
        dict = new Map<number, number>();
        nextCode = endCode + 1;
        codeSize = minCodeSize + 1;
      }
      prefix = k;
    }
  }

  writer.writeBits(prefix, codeSize);
  writer.writeBits(endCode, codeSize);
  return writer.finish();
}

function writeUint16LE(out: number[], value: number): void {
  out.push(value & 0xff, (value >> 8) & 0xff);
}

function writeSubBlocks(out: number[], data: number[]): void {
  let offset = 0;
  while (offset < data.length) {
    const chunkSize = Math.min(255, data.length - offset);
    out.push(chunkSize);
    for (let i = 0; i < chunkSize; i++) {
      out.push(data[offset + i]);
    }
    offset += chunkSize;
  }
  out.push(0); // block terminator
}

export function encodeAnimatedGif(
  frames: ImageData[],
  width: number,
  height: number,
  delayCentiseconds = 8
): Blob {
  const out: number[] = [];

  // GIF89a Header
  const header = 'GIF89a';
  for (let i = 0; i < header.length; i++) out.push(header.charCodeAt(i));

  // Logical Screen Descriptor (32-color global palette -> size field = 4 -> 2^(4+1) = 32)
  writeUint16LE(out, width);
  writeUint16LE(out, height);
  out.push(0b10000100); // Global color table flag=1, color res=0, sort=0, size=4 (32 colors)
  out.push(1);          // Background color index
  out.push(0);          // Pixel aspect ratio

  // Global Color Table (32 RGB triplets)
  for (const [r, g, b] of TACTICAL_PALETTE) {
    out.push(r, g, b);
  }

  // NETSCAPE 2.0 Application Extension for infinite looping
  out.push(0x21, 0xff, 0x0b);
  const netscape = 'NETSCAPE2.0';
  for (let i = 0; i < netscape.length; i++) out.push(netscape.charCodeAt(i));
  out.push(0x03, 0x01);
  writeUint16LE(out, 0); // loop forever
  out.push(0x00);

  const minCodeSize = 5;

  for (const frame of frames) {
    // Graphic Control Extension
    out.push(0x21, 0xf9, 0x04);
    out.push(0x04); // disposal method 1 (do not dispose)
    writeUint16LE(out, delayCentiseconds);
    out.push(0x00); // transparent index (unused)
    out.push(0x00); // terminator

    // Image Descriptor
    out.push(0x2c);
    writeUint16LE(out, 0);
    writeUint16LE(out, 0);
    writeUint16LE(out, width);
    writeUint16LE(out, height);
    out.push(0x00); // no local color table

    // Quantize RGBA -> palette indices
    const data = frame.data;
    const indices = new Uint8Array(width * height);
    for (let i = 0, p = 0; i < data.length; i += 4, p += 1) {
      indices[p] = findNearestColorIndex(data[i], data[i + 1], data[i + 2]);
    }

    // LZW Image Data
    out.push(minCodeSize);
    const compressed = lzwEncode(indices, minCodeSize);
    writeSubBlocks(out, compressed);
  }

  // GIF Trailer
  out.push(0x3b);

  return new Blob([new Uint8Array(out)], { type: 'image/gif' });
}
