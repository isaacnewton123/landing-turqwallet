/**
 * Exact 96x96 silhouette mask extracted from the official Turq Wallet emblem
 * (/assets/aistudio/dark-mode-logo-128_8962133e.webp) and bit-packed for
 * zero-latency, deterministic 3D dot-particle sculpting in both browser & Node tests.
 */
export const TURQ_LOGO_MASK_SIZE = 96;

const TURQ_LOGO_MASK_B64 =
  'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD8fwAAAAAAAAAAAAD8/wAAAAAAAAAAAID4/wEAAAAAAAAAAMDx/wMAAAAAAAAAAODj/wcAAAAAAAAAAODH/wcAAAAAAAAAAOCP/wcAAAAAAAD4/8cf/+P/AwAAAAD8/48//vH/MwAAAAD+/x8//Pj/cwAAAAD//z8eePz/8wAAAID//38MMP7/8wEAAMD///8AAP//8wMAAOD///8BgP//8wcAAPD///8DwP//8w8AAPj///8H4P//8x8AAPj///8P8P//8T8AAAAAAP8f+P8A8D8AAAAAAP4//H8A8D8AAPwPAPx//D8A8D8AAPwPAPj/+B8A8D8AAPwPAPD/8Q8A8D8AAPwPAOD/4wcA8D8AAPwPAMD/xwMA8D8AAPwPAID/jwEA8D8AAPwPAAD/HwAA8D8AAPwPAAD+PwAA8D8AAPwPAAD8fwAA8D8AAPwPAAD4/wAA8D8AAPwfAIDx/wEA+D8AAPw/AMDj/wMA/D8AAPx/AODH/wcA/j8AAPj/APCP/w8A/x8AAPH/Afgf/x+A/48AgOP/A/w//j/A/8cBwMf/B/4//H/g/+MD4I//D/8f+P/w//EH8B//j/8P8P/4//gD8D/+x/8H4H/8f/wB+H/84/8DwD/+P/4Y+H/48f8BgB//H34c+D/w+P8AAI//Dzwe+B9g/H8AAMb/Bxgf+A8A/j8AAOD/A4Af+AcA/x8AAPD/AcAf+AOA/w8AAPj/AOAf+AHA/wcAAPx/APAf+Bjg/2MAAP4/BvgfeDzw//EAAP8fD/wfOH74//gBgP+PH/4fGH/8f/wDwP/HP/4fgD/+P/4H4P/jf/wPwB//H/8P8P/x//gP4I//D/8f+P/w//EHwMf/B/4//H/g/+MDgOP/A/x//D/A/8cBAPD/Afj/+B+A/48AAPj/APD/8Q8A/x8AAPx/AOD/4wcA/j8AAPw/AMD/xwMA/D8AAPwfAID/jwEA+D8AAPwPAAD/HwAA8D8AAPwPAAD+PwAA8D8AAPwPAAD8fwAA8D8AAPwPAAD4/wAA8D8AAPwPAIDx/wEA8D8AAPwPAMDj/wMA8D8AAPwPAODH/wcA8D8AAPwPAPCP/w8A8D8AAPwPAPgf/x8A8D8AAPwPAPw//j8A8D8AAPwPAP4//H8AAAAAAPwPAP8f+P8AAAAAAPzP//8P8P///x8AAPjP//8H4P///x8AAPDP//8DwP///w8AAODP//8BgP///wcAAMDP//8AAP///wMAAIDP/38MMP7//wEAAADP/z8eePz//wAAAADO/x8//Pj/fwAAAADM/49//PH/PwAAAADA/8f/+OP/DwAAAAAAAOD/8QcAAAAAAAAAAOD/4wcAAAAAAAAAAOD/xwcAAAAAAAAAAMD/jwMAAAAAAAAAAID/HwEAAAAAAAAAAAD/PwAAAAAAAAAAAAD+PwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';

const B64_ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function decodeBase64(b64: string): Uint8Array {
  const lut = new Int16Array(128).fill(-1);
  for (let i = 0; i < B64_ALPHA.length; i++) {
    lut[B64_ALPHA.charCodeAt(i)] = i;
  }
  const clean = b64.replace(/=+$/, '');
  const out = new Uint8Array((clean.length * 3) >> 2);
  let outIdx = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const c0 = lut[clean.charCodeAt(i)];
    const c1 = lut[clean.charCodeAt(i + 1)];
    const c2 = i + 2 < clean.length ? lut[clean.charCodeAt(i + 2)] : 0;
    const c3 = i + 3 < clean.length ? lut[clean.charCodeAt(i + 3)] : 0;
    out[outIdx++] = (c0 << 2) | (c1 >> 4);
    if (i + 2 < clean.length) out[outIdx++] = ((c1 & 15) << 4) | (c2 >> 2);
    if (i + 3 < clean.length) out[outIdx++] = ((c2 & 3) << 6) | c3;
  }
  return out;
}

export interface DecodedLogoField {
  size: number;
  mask: Uint8Array;
  /** Inward distance in pixels from the nearest boundary (0 outside, >=1 inside) */
  inwardDist: Float32Array;
  /** Outward 2D normal X component in world space (+X right) */
  gradX: Float32Array;
  /** Outward 2D normal Y component in world space (+Y up) */
  gradY: Float32Array;
  /** Flat pixel indices of all solid logo cells */
  solidCells: Int32Array;
  /** Flat pixel indices of all boundary cells (outer silhouette & inner knot cutouts) */
  edgeCells: Int32Array;
}

let cachedField: DecodedLogoField | null = null;

/**
 * Decodes the official Turq logo silhouette and computes an exact 2D inward distance
 * field and smooth outward edge gradient for 3D beveling and extruded side walls.
 */
export function getTurqLogoField(): DecodedLogoField {
  if (cachedField) return cachedField;

  const S = TURQ_LOGO_MASK_SIZE;
  const total = S * S;
  const packed = decodeBase64(TURQ_LOGO_MASK_B64);
  const mask = new Uint8Array(total);

  const solidList: number[] = [];
  for (let i = 0; i < total; i++) {
    const bit = (packed[i >> 3] >> (i & 7)) & 1;
    mask[i] = bit;
    if (bit === 1) solidList.push(i);
  }

  // BFS inward distance transform from all empty cells
  const inwardDist = new Float32Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  for (let i = 0; i < total; i++) {
    if (mask[i] === 0) {
      inwardDist[i] = 0;
      queue[tail++] = i;
    } else {
      inwardDist[i] = 1e6;
    }
  }

  const dirs = [
    [-1, 0, 1],
    [1, 0, 1],
    [0, -1, 1],
    [0, 1, 1],
    [-1, -1, 1.4142],
    [1, -1, 1.4142],
    [-1, 1, 1.4142],
    [1, 1, 1.4142],
  ] as const;

  while (head < tail) {
    const idx = queue[head++];
    const cx = idx % S;
    const cy = (idx - cx) / S;
    const baseD = inwardDist[idx];
    for (let d = 0; d < dirs.length; d++) {
      const nx = cx + dirs[d][0];
      const ny = cy + dirs[d][1];
      if (nx < 0 || nx >= S || ny < 0 || ny >= S) continue;
      const nIdx = ny * S + nx;
      const nd = baseD + dirs[d][2];
      if (nd < inwardDist[nIdx]) {
        inwardDist[nIdx] = nd;
        queue[tail++] = nIdx;
      }
    }
  }

  // Extract boundary cells (solid cells adjacent to empty space)
  const edgeList: number[] = [];
  for (let i = 0; i < solidList.length; i++) {
    const idx = solidList[i];
    const x = idx % S;
    const y = (idx - x) / S;
    let isEdge = x === 0 || x === S - 1 || y === 0 || y === S - 1;
    if (!isEdge) {
      if (
        mask[idx - 1] === 0 ||
        mask[idx + 1] === 0 ||
        mask[idx - S] === 0 ||
        mask[idx + S] === 0
      ) {
        isEdge = true;
      }
    }
    if (isEdge) edgeList.push(idx);
  }

  // Smooth 5x5 outward edge gradient in world coordinates (+X right, +Y up)
  const gradX = new Float32Array(total);
  const gradY = new Float32Array(total);
  for (let i = 0; i < solidList.length; i++) {
    const idx = solidList[i];
    const cx = idx % S;
    const cy = (idx - cx) / S;
    let gx = 0;
    let gy = 0;
    for (let dy = -2; dy <= 2; dy++) {
      const sy = cy + dy;
      if (sy < 0 || sy >= S) continue;
      for (let dx = -2; dx <= 2; dx++) {
        if (dx === 0 && dy === 0) continue;
        const sx = cx + dx;
        if (sx < 0 || sx >= S) continue;
        const val = mask[sy * S + sx];
        // Point from solid (1) toward empty (0)
        const w = 1 / (dx * dx + dy * dy);
        gx += (1 - val) * dx * w;
        gy += (1 - val) * -dy * w; // flip Y for world +Y up
      }
    }
    const len = Math.hypot(gx, gy);
    if (len > 1e-5) {
      gradX[idx] = gx / len;
      gradY[idx] = gy / len;
    }
  }

  cachedField = {
    size: S,
    mask,
    inwardDist,
    gradX,
    gradY,
    solidCells: Int32Array.from(solidList),
    edgeCells: Int32Array.from(edgeList),
  };
  return cachedField;
}
