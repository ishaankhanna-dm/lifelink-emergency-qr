// Self-contained pure TypeScript QR Code Generator (Reed-Solomon + QR Matrix Model 2)
// Generates standard QR Code SVG, Data URL, and SVG String without external dependencies.

export class QRCodeEncoder {
  // Mode indicators
  private static readonly MODE_BYTE = 0x4;

  // Basic QR Code generator supporting byte encoding (alphanumeric, URLs, UUIDs)
  public static generateSVG(text: string, options: { size?: number; margin?: number; color?: string; bgColor?: string } = {}): string {
    const size = options.size || 256;
    const margin = options.margin !== undefined ? options.margin : 4;
    const color = options.color || '#0F172A';
    const bgColor = options.bgColor || '#FFFFFF';

    const matrix = this.createMatrix(text);
    const moduleCount = matrix.length;
    const fullSize = moduleCount + margin * 2;
    const cellSize = (size / fullSize).toFixed(2);

    let rects = '';
    for (let r = 0; r < moduleCount; r++) {
      for (let c = 0; c < moduleCount; c++) {
        if (matrix[r][c]) {
          const x = ((c + margin) * (size / fullSize)).toFixed(2);
          const y = ((r + margin) * (size / fullSize)).toFixed(2);
          rects += `<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" fill="${color}" shape-rendering="crispEdges"/>`;
        }
      }
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
      <rect width="100%" height="100%" fill="${bgColor}"/>
      ${rects}
    </svg>`;
  }

  public static generateDataURL(text: string, options: { size?: number; margin?: number; color?: string; bgColor?: string } = {}): string {
    const svg = this.generateSVG(text, options);
    const base64 = Buffer.from(svg).toString('base64');
    return `data:image/svg+xml;base64,${base64}`;
  }

  // Generate QR Matrix
  public static createMatrix(text: string): boolean[][] {
    // Determine minimal version needed
    const dataBytes = Buffer.from(text, 'utf-8');
    const version = this.getBestVersion(dataBytes.length);
    const moduleCount = 17 + 4 * version;

    const matrix: (boolean | null)[][] = Array.from({ length: moduleCount }, () => Array(moduleCount).fill(null));
    const isFunction: boolean[][] = Array.from({ length: moduleCount }, () => Array(moduleCount).fill(false));

    // 1. Finder patterns at top-left, top-right, bottom-left
    this.addFinderPattern(matrix, isFunction, 0, 0);
    this.addFinderPattern(matrix, isFunction, moduleCount - 7, 0);
    this.addFinderPattern(matrix, isFunction, 0, moduleCount - 7);

    // 2. Alignment patterns for version >= 2
    this.addAlignmentPatterns(matrix, isFunction, version);

    // 3. Timing patterns
    for (let i = 8; i < moduleCount - 8; i++) {
      const val = i % 2 === 0;
      if (!isFunction[6][i]) {
        matrix[6][i] = val;
        isFunction[6][i] = true;
      }
      if (!isFunction[i][6]) {
        matrix[i][6] = val;
        isFunction[i][6] = true;
      }
    }

    // 4. Dark module
    const darkCol = 8;
    const darkRow = 4 * version + 9;
    matrix[darkRow][darkCol] = true;
    isFunction[darkRow][darkCol] = true;

    // 5. Reserve format information areas
    for (let i = 0; i < 9; i++) {
      if (i !== 6) {
        isFunction[8][i] = true;
        isFunction[i][8] = true;
      }
    }
    for (let i = moduleCount - 8; i < moduleCount; i++) {
      isFunction[8][i] = true;
      isFunction[i][8] = true;
    }

    // 6. Encode data + error correction
    const bitBuffer = this.encodeData(dataBytes, version);

    // 7. Place data bits
    let bitIndex = 0;
    let dir = -1; // moving upwards
    let col = moduleCount - 1;

    while (col > 0) {
      if (col === 6) col--; // Skip vertical timing pattern
      const rows = dir === -1
        ? Array.from({ length: moduleCount }, (_, i) => moduleCount - 1 - i)
        : Array.from({ length: moduleCount }, (_, i) => i);

      for (const row of rows) {
        for (const c of [col, col - 1]) {
          if (!isFunction[row][c]) {
            let bit = false;
            if (bitIndex < bitBuffer.length) {
              bit = bitBuffer[bitIndex++];
            }
            // Apply standard mask pattern 0: (row + col) % 2 === 0
            const mask = (row + c) % 2 === 0;
            matrix[row][c] = bit !== mask;
          }
        }
      }
      col -= 2;
      dir = -dir;
    }

    // 8. Add format info (Mask 0, Error Correction Level M: 00)
    // Format bits for M level, mask 0 = 0x5412 (with BCH error correction)
    this.addFormatInfo(matrix, 0x5412, moduleCount);

    return matrix.map(row => row.map(cell => cell === true));
  }

  private static addFinderPattern(matrix: (boolean | null)[][], isFunction: boolean[][], r: number, c: number) {
    for (let i = -1; i <= 7; i++) {
      for (let j = -1; j <= 7; j++) {
        const row = r + i;
        const col = c + j;
        if (row >= 0 && row < matrix.length && col >= 0 && col < matrix.length) {
          if (i >= 0 && i <= 6 && j >= 0 && j <= 6) {
            const isBorder = i === 0 || i === 6 || j === 0 || j === 6;
            const isCenter = i >= 2 && i <= 4 && j >= 2 && j <= 4;
            matrix[row][col] = isBorder || isCenter;
          } else {
            matrix[row][col] = false; // separator
          }
          isFunction[row][col] = true;
        }
      }
    }
  }

  private static addAlignmentPatterns(matrix: (boolean | null)[][], isFunction: boolean[][], version: number) {
    if (version < 2) return;
    const positions = this.getAlignmentPositions(version);
    for (const r of positions) {
      for (const c of positions) {
        if (isFunction[r][c]) continue;
        for (let i = -2; i <= 2; i++) {
          for (let j = -2; j <= 2; j++) {
            const isBorder = Math.abs(i) === 2 || Math.abs(j) === 2;
            const isCenter = i === 0 && j === 0;
            matrix[r + i][c + j] = isBorder || isCenter;
            isFunction[r + i][c + j] = true;
          }
        }
      }
    }
  }

  private static getAlignmentPositions(version: number): number[] {
    if (version === 1) return [];
    if (version === 2) return [6, 18];
    if (version === 3) return [6, 22];
    if (version === 4) return [6, 26];
    if (version === 5) return [6, 30];
    if (version === 6) return [6, 34];
    if (version === 7) return [6, 22, 38];
    return [6, 26, 42];
  }

  private static getBestVersion(dataLen: number): number {
    // Capacity for Level M
    const capacities = [0, 14, 26, 42, 62, 84, 106, 122, 152, 180, 213];
    for (let v = 1; v < capacities.length; v++) {
      if (dataLen <= capacities[v] - 3) return v;
    }
    return 6;
  }

  private static addFormatInfo(matrix: (boolean | null)[][], formatBits: number, size: number) {
    for (let i = 0; i < 15; i++) {
      const bit = ((formatBits >> i) & 1) === 1;
      // Top-left
      if (i < 6) matrix[i][8] = bit;
      else if (i === 6) matrix[7][8] = bit;
      else if (i === 7) matrix[8][8] = bit;
      else if (i === 8) matrix[8][7] = bit;
      else matrix[8][14 - i] = bit;

      // Bottom-left and Top-right
      if (i < 7) matrix[8][size - 1 - i] = bit;
      else matrix[size - 15 + i][8] = bit;
    }
  }

  private static encodeData(data: Buffer, version: number): boolean[] {
    const bits: boolean[] = [];
    const pushBits = (val: number, length: number) => {
      for (let i = length - 1; i >= 0; i--) {
        bits.push(((val >> i) & 1) === 1);
      }
    };

    // Mode: 8-bit byte (0100)
    pushBits(this.MODE_BYTE, 4);

    // Character count indicator (8 bits for version 1-9)
    pushBits(data.length, 8);

    // Data bytes
    for (let i = 0; i < data.length; i++) {
      pushBits(data[i], 8);
    }

    // Capacity in codewords (8 bits each) for version at Level M
    const totalCodewords = this.getTotalCodewords(version);
    const dataCodewordsCount = this.getDataCodewords(version);
    const totalDataBits = dataCodewordsCount * 8;

    // Terminator
    const termLen = Math.min(4, totalDataBits - bits.length);
    pushBits(0, termLen);

    // Byte alignment
    while (bits.length % 8 !== 0) {
      bits.push(false);
    }

    // Pad bytes 0xEC, 0x11
    let pad = 0xEC;
    while (bits.length < totalDataBits) {
      pushBits(pad, 8);
      pad = pad === 0xEC ? 0x11 : 0xEC;
    }

    // Convert bits to data codewords
    const dataBytes: number[] = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) {
        b = (b << 1) | (bits[i + j] ? 1 : 0);
      }
      dataBytes.push(b);
    }

    // Calculate Reed-Solomon Error Correction
    const ecCount = totalCodewords - dataCodewordsCount;
    const ecBytes = this.calculateReedSolomon(dataBytes, ecCount);

    // Combine Data + EC
    const fullBits: boolean[] = [];
    for (const b of dataBytes) {
      for (let i = 7; i >= 0; i--) fullBits.push(((b >> i) & 1) === 1);
    }
    for (const b of ecBytes) {
      for (let i = 7; i >= 0; i--) fullBits.push(((b >> i) & 1) === 1);
    }

    return fullBits;
  }

  private static getTotalCodewords(version: number): number {
    const list = [0, 26, 44, 70, 100, 134, 172, 196, 242, 292, 346];
    return list[version] || 134;
  }

  private static getDataCodewords(version: number): number {
    // Level M data codewords
    const list = [0, 16, 28, 44, 64, 86, 108, 124, 154, 182, 216];
    return list[version] || 86;
  }

  private static calculateReedSolomon(data: number[], ecCount: number): number[] {
    const exp = new Uint8Array(512);
    const log = new Uint8Array(256);
    let x = 1;
    for (let i = 0; i < 255; i++) {
      exp[i] = x;
      exp[i + 255] = x;
      log[x] = i;
      x = (x << 1) ^ (x >= 128 ? 0x11D : 0);
    }

    const mul = (a: number, b: number) => (a === 0 || b === 0 ? 0 : exp[log[a] + log[b]]);

    // Generator polynomial
    let gen = [1];
    for (let i = 0; i < ecCount; i++) {
      const nextGen = new Array(gen.length + 1).fill(0);
      for (let j = 0; j < gen.length; j++) {
        nextGen[j] ^= mul(gen[j], exp[i]);
        nextGen[j + 1] ^= gen[j];
      }
      gen = nextGen;
    }

    const res = new Array(ecCount).fill(0);
    for (let i = 0; i < data.length; i++) {
      const coef = data[i] ^ res[0];
      for (let j = 0; j < ecCount - 1; j++) {
        res[j] = res[j + 1] ^ mul(gen[j], coef);
      }
      res[ecCount - 1] = mul(gen[ecCount - 1], coef);
    }

    return res;
  }
}
