import { getTurqLogoField } from './turqLogoMask';

export type ParticleModelMode = 'lattice' | 'shield' | 'mesh' | 'astrolabe';

export const PARTICLE_MODES: readonly ParticleModelMode[] = [
  'lattice',
  'shield',
  'mesh',
  'astrolabe',
] as const;

export interface DotCloudData {
  count: number;
  positions: Float32Array;
  normals: Float32Array;
  parts: Float32Array;
  rands: Float32Array;
  shades: Float32Array;
}

export interface MultiModeCloudBundle {
  count: number;
  lattice: DotCloudData;
  shield: DotCloudData;
  mesh: DotCloudData;
  astrolabe: DotCloudData;
  dustPositions: Float32Array;
  dustRands: Float32Array;
  dustCount: number;
}

/**
 * Deterministic PRNG (Mulberry32) so 3D point clouds are reproducible and unit-testable.
 */
export function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function normalize3(x: number, y: number, z: number): [number, number, number] {
  const len = Math.hypot(x, y, z) || 1;
  return [x / len, y / len, z / len];
}

interface Triangle {
  a: [number, number, number];
  b: [number, number, number];
  c: [number, number, number];
  normal: [number, number, number];
  area: number;
  part: number;
}

/**
 * Builds a clean faceted icosahedron mesh with outward normals.
 */
function buildPolyhedronTriangles(
  radius: number,
  part: number,
  scaleX = 1,
  scaleY = 1,
  scaleZ = 1,
  facetIndent = 0
): Triangle[] {
  const phi = (1 + Math.sqrt(5)) / 2;
  const rawVerts: [number, number, number][] = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
  ].map(([x, y, z]) => {
    const [nx, ny, nz] = normalize3(x, y, z);
    return [nx * radius * scaleX, ny * radius * scaleY, nz * radius * scaleZ];
  });

  const faces: [number, number, number][] = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ];

  const triangles: Triangle[] = [];

  const pushTri = (
    a: [number, number, number],
    b: [number, number, number],
    c: [number, number, number]
  ) => {
    const abx = b[0] - a[0];
    const aby = b[1] - a[1];
    const abz = b[2] - a[2];
    const acx = c[0] - a[0];
    const acy = c[1] - a[1];
    const acz = c[2] - a[2];
    const cx = aby * acz - abz * acy;
    const cy = abz * acx - abx * acz;
    const cz = abx * acy - aby * acx;
    const crossLen = Math.hypot(cx, cy, cz);
    const area = 0.5 * crossLen;
    if (area < 1e-6) return;
    triangles.push({
      a,
      b,
      c,
      normal: [cx / crossLen, cy / crossLen, cz / crossLen],
      area,
      part,
    });
  };

  for (const [i0, i1, i2] of faces) {
    const v0 = rawVerts[i0];
    const v1 = rawVerts[i1];
    const v2 = rawVerts[i2];

    if (facetIndent !== 0) {
      const cx = (v0[0] + v1[0] + v2[0]) / 3;
      const cy = (v0[1] + v1[1] + v2[1]) / 3;
      const cz = (v0[2] + v1[2] + v2[2]) / 3;
      const factor = 1 + facetIndent;
      const center: [number, number, number] = [cx * factor, cy * factor, cz * factor];
      pushTri(v0, v1, center);
      pushTri(v1, v2, center);
      pushTri(v2, v0, center);
    } else {
      pushTri(v0, v1, v2);
    }
  }

  return triangles;
}

/**
 * Samples points from weighted triangles using exact barycentric sampling.
 */
function sampleTriangles(
  triangles: Triangle[],
  count: number,
  rng: () => number,
  outPos: Float32Array,
  outNorm: Float32Array,
  outPart: Float32Array,
  offset: number
): void {
  const cdf = new Float64Array(triangles.length);
  let totalArea = 0;
  for (let i = 0; i < triangles.length; i++) {
    totalArea += triangles[i].area;
    cdf[i] = totalArea;
  }

  for (let i = 0; i < count; i++) {
    const r = rng() * totalArea;
    let lo = 0;
    let hi = triangles.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (cdf[mid] < r) lo = mid + 1;
      else hi = mid;
    }
    const tri = triangles[lo];

    let u = rng();
    let v = rng();
    if (u + v > 1) {
      u = 1 - u;
      v = 1 - v;
    }
    const w = 1 - u - v;

    const idx = offset + i;
    outPos[idx * 3] = tri.a[0] * w + tri.b[0] * u + tri.c[0] * v;
    outPos[idx * 3 + 1] = tri.a[1] * w + tri.b[1] * u + tri.c[1] * v;
    outPos[idx * 3 + 2] = tri.a[2] * w + tri.b[2] * u + tri.c[2] * v;

    outNorm[idx * 3] = tri.normal[0];
    outNorm[idx * 3 + 1] = tri.normal[1];
    outNorm[idx * 3 + 2] = tri.normal[2];

    outPart[idx] = tri.part;
  }
}

/**
 * Samples a tilted 3D torus ring (orbital signature ring) with exact outward normals.
 */
function sampleTiltedTorus(
  majorR: number,
  minorR: number,
  tiltX: number,
  tiltZ: number,
  yOffset: number,
  part: number,
  count: number,
  rng: () => number,
  outPos: Float32Array,
  outNorm: Float32Array,
  outPart: Float32Array,
  offset: number
): void {
  const cosX = Math.cos(tiltX);
  const sinX = Math.sin(tiltX);
  const cosZ = Math.cos(tiltZ);
  const sinZ = Math.sin(tiltZ);

  const rotate = (x: number, y: number, z: number): [number, number, number] => {
    const y1 = y * cosX - z * sinX;
    const z1 = y * sinX + z * cosX;
    const x2 = x * cosZ - y1 * sinZ;
    const y2 = x * sinZ + y1 * cosZ;
    return [x2, y2, z1];
  };

  for (let i = 0; i < count; i++) {
    const u = rng() * Math.PI * 2;
    const v = rng() * Math.PI * 2;
    const cu = Math.cos(u);
    const su = Math.sin(u);
    const cv = Math.cos(v);
    const sv = Math.sin(v);

    const rr = majorR + minorR * cv;
    const lx = rr * cu;
    const ly = minorR * sv;
    const lz = rr * su;

    const lnx = cv * cu;
    const lny = sv;
    const lnz = cv * su;

    const [px, py, pz] = rotate(lx, ly, lz);
    const [nx, ny, nz] = rotate(lnx, lny, lnz);

    const idx = offset + i;
    outPos[idx * 3] = px;
    outPos[idx * 3 + 1] = py + yOffset;
    outPos[idx * 3 + 2] = pz;

    outNorm[idx * 3] = nx;
    outNorm[idx * 3 + 1] = ny;
    outNorm[idx * 3 + 2] = nz;
    outPart[idx] = part;
  }
}

/**
 * Computes ridge/crease and structural thinness shading (aShade) faithfully modeled on
 * dot-portrait_231a7bbf.html's buildDots spatial curvature estimation.
 */
function computeCurvatureShades(
  positions: Float32Array,
  normals: Float32Array,
  parts: Float32Array,
  count: number
): Float32Array {
  const shades = new Float32Array(count * 2);
  const cellSize = 0.085;
  const grid = new Map<string, number[]>();

  for (let i = 0; i < count; i++) {
    const gx = Math.floor(positions[i * 3] / cellSize);
    const gy = Math.floor(positions[i * 3 + 1] / cellSize);
    const gz = Math.floor(positions[i * 3 + 2] / cellSize);
    const key = `${gx},${gy},${gz}`;
    let bucket = grid.get(key);
    if (!bucket) {
      bucket = [];
      grid.set(key, bucket);
    }
    if (bucket.length < 18) {
      bucket.push(i);
    }
  }

  for (let i = 0; i < count; i++) {
    const px = positions[i * 3];
    const py = positions[i * 3 + 1];
    const pz = positions[i * 3 + 2];
    const nx = normals[i * 3];
    const ny = normals[i * 3 + 1];
    const nz = normals[i * 3 + 2];

    const gx = Math.floor(px / cellSize);
    const gy = Math.floor(py / cellSize);
    const gz = Math.floor(pz / cellSize);

    let sumDot = 0;
    let sumNormalAlign = 0;
    let neighbors = 0;

    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          const bucket = grid.get(`${gx + dx},${gy + dy},${gz + dz}`);
          if (!bucket) continue;
          for (let k = 0; k < bucket.length; k++) {
            const j = bucket[k];
            if (j === i) continue;
            const ox = positions[j * 3] - px;
            const oy = positions[j * 3 + 1] - py;
            const oz = positions[j * 3 + 2] - pz;
            const d2 = ox * ox + oy * oy + oz * oz;
            if (d2 < 1e-6 || d2 > cellSize * cellSize * 2.2) continue;
            const invD = 1 / Math.sqrt(d2);
            sumDot += (ox * nx + oy * ny + oz * nz) * invD;
            sumNormalAlign += Math.abs(
              normals[j * 3] * nx + normals[j * 3 + 1] * ny + normals[j * 3 + 2] * nz
            );
            neighbors++;
            if (neighbors >= 12) break;
          }
          if (neighbors >= 12) break;
        }
        if (neighbors >= 12) break;
      }
      if (neighbors >= 12) break;
    }

    let ridge = 0.0;
    let thinness = 0.25;
    if (neighbors > 0) {
      const avgSigned = -sumDot / neighbors;
      const avgDiscontinuity = 1 - sumNormalAlign / neighbors;
      ridge = Math.max(-1, Math.min(1, avgSigned * 2.4 + avgDiscontinuity * 0.75));
      thinness = Math.max(0.1, Math.min(1, 0.25 + avgDiscontinuity * 0.85));
    }
    if (parts[i] >= 1.5) {
      ridge = Math.max(ridge, 0.45);
      thinness = 0.85;
    }
    shades[i * 2] = ridge;
    shades[i * 2 + 1] = thinness;
  }

  return shades;
}

/**
 * Mode 1: 3D Sculpted Turq Emblem (Official Interwoven Knot Logo)
 * Extruded and chamfer-beveled directly from the official Turq logo silhouette,
 * with subtle woven over/under braid depth, luminous extruded side walls, and a
 * razor-fine framing orbital ring.
 */
function generateLatticeCloud(count: number, seed: number): DotCloudData {
  const rng = createSeededRng(seed);
  const positions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const parts = new Float32Array(count);
  const rands = new Float32Array(count);

  for (let i = 0; i < count; i++) rands[i] = rng();

  const field = getTurqLogoField();
  const S = field.size;
  const solidCells = field.solidCells;
  const edgeCells = field.edgeCells;

  const faceCount = Math.floor(count * 0.60);
  const wallCount = Math.floor(count * 0.30);
  const haloCount = count - faceCount - wallCount;

  const worldSpan = 1.92;
  const halfSpan = worldSpan * 0.5;
  const invS = 1 / S;

  // 1. Front & Back beveled sculptural ribbon faces
  for (let i = 0; i < faceCount; i++) {
    const cellIdx = solidCells[Math.floor(rng() * solidCells.length)];
    const cx = cellIdx % S;
    const cy = (cellIdx - cx) / S;

    const jx = (rng() - 0.5) * 0.96;
    const jy = (rng() - 0.5) * 0.96;
    const px = ((cx + 0.5 + jx) * invS) * worldSpan - halfSpan;
    const py = halfSpan - ((cy + 0.5 + jy) * invS) * worldSpan;

    const dIn = field.inwardDist[cellIdx];
    const normDist = Math.min(1, dIn / 4.2);
    // Chamfered prism profile: crisp edge bevel rising to a sculpted spine
    const halfDepth = 0.088 + 0.142 * Math.pow(normDist, 0.54);
    // Subtle woven over/under 3D braid undulation along diagonal ribbon axes
    const zWeave = 0.045 * Math.sin((px + py) * 3.3) * Math.cos((px - py) * 3.3);
    const side = i % 2 === 0 ? 1 : -1;
    const pz = zWeave + side * halfDepth;

    const gx = field.gradX[cellIdx];
    const gy = field.gradY[cellIdx];
    const bevelWeight = normDist < 0.72 ? (1 - normDist / 0.72) * 0.68 : 0.12;
    const [nx, ny, nz] = normalize3(gx * bevelWeight, gy * bevelWeight, side * (1 - bevelWeight * 0.38));

    positions[i * 3] = px;
    positions[i * 3 + 1] = py;
    positions[i * 3 + 2] = pz;
    normals[i * 3] = nx;
    normals[i * 3 + 1] = ny;
    normals[i * 3 + 2] = nz;
    // Chamfered edges glow Turq accent (2), ribbon faces mineral pearl (1), spine ice-mint (0)
    parts[i] = normDist < 0.28 ? 2 : normDist > 0.76 ? 0 : 1;
  }

  // 2. Thick extruded 3D side walls along outer silhouette & interior woven cutouts
  for (let i = 0; i < wallCount; i++) {
    const idx = faceCount + i;
    const cellIdx = edgeCells[Math.floor(rng() * edgeCells.length)];
    const cx = cellIdx % S;
    const cy = (cellIdx - cx) / S;

    const jx = (rng() - 0.5) * 0.65;
    const jy = (rng() - 0.5) * 0.65;
    const px = ((cx + 0.5 + jx) * invS) * worldSpan - halfSpan;
    const py = halfSpan - ((cy + 0.5 + jy) * invS) * worldSpan;

    const zWeave = 0.045 * Math.sin((px + py) * 3.3) * Math.cos((px - py) * 3.3);
    const edgeHalfDepth = 0.112;
    const pz = zWeave + (rng() * 2 - 1) * edgeHalfDepth;

    let gx = field.gradX[cellIdx];
    let gy = field.gradY[cellIdx];
    if (Math.hypot(gx, gy) < 0.1) {
      const [rx, ry] = normalize3(px, py, 0);
      gx = rx;
      gy = ry;
    }
    const [nx, ny, nz] = normalize3(gx, gy, (pz - zWeave) * 0.9);

    positions[idx * 3] = px;
    positions[idx * 3 + 1] = py;
    positions[idx * 3 + 2] = pz;
    normals[idx * 3] = nx;
    normals[idx * 3 + 1] = ny;
    normals[idx * 3 + 2] = nz;
    parts[idx] = 2;
  }

  // 3. Delicate outer Stellar orbital ring framing the 3D logo without obscuring its knot
  sampleTiltedTorus(
    1.15,
    0.019,
    0.34,
    -0.20,
    0.0,
    2,
    haloCount,
    rng,
    positions,
    normals,
    parts,
    faceCount + wallCount
  );

  const shades = computeCurvatureShades(positions, normals, parts, count);
  return { count, positions, normals, parts, rands, shades };
}

/**
 * Mode 2: Soroban C... Smart Account Cryptographic Shield
 */
function generateShieldCloud(count: number, seed: number): DotCloudData {
  const rng = createSeededRng(seed);
  const positions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const parts = new Float32Array(count);
  const rands = new Float32Array(count);

  for (let i = 0; i < count; i++) rands[i] = rng();

  const shieldBodyCount = Math.floor(count * 0.62);
  const shieldRimCount = Math.floor(count * 0.12);
  const prismCoreCount = Math.floor(count * 0.14);
  const haloRingCount = count - shieldBodyCount - shieldRimCount - prismCoreCount;

  for (let i = 0; i < shieldBodyCount; i++) {
    const u = rng() * 2 - 1;
    const v = rng() * 2 - 1;

    const t = (v + 1) * 0.5;
    const widthCurve = Math.pow(t, 0.58) * (0.86 - 0.08 * Math.pow(t - 0.72, 2));
    const x = u * widthCurve;
    const crownLift = 0.08 * Math.cos(u * Math.PI * 0.5) * Math.max(0, t - 0.65) * 3.0;
    const y = v * 0.94 + crownLift - 0.04;

    const absU = Math.abs(u);
    const bevel = Math.max(0, 1 - absU * absU * 0.92 - Math.pow(Math.max(0, t - 0.88) / 0.12, 2) * 0.6);
    const side = i % 2 === 0 ? 1 : -1;
    const ridgeCrest = (1 - absU) * 0.16 * Math.pow(t, 0.35);
    const z = side * (0.048 + bevel * 0.15 + ridgeCrest);

    const nxRaw = Math.sign(u || 1) * (0.34 + absU * 0.42);
    const nyRaw = (t < 0.25 ? -0.35 : 0.08) * (1 - absU * 0.4);
    const nzRaw = side * 0.88;
    const [nx, ny, nz] = normalize3(nxRaw, nyRaw, nzRaw);

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
    normals[i * 3] = nx;
    normals[i * 3 + 1] = ny;
    normals[i * 3 + 2] = nz;
    parts[i] = absU > 0.86 || t > 0.93 ? 2 : 1;
  }

  for (let i = 0; i < shieldRimCount; i++) {
    const idx = shieldBodyCount + i;
    const isCrown = rng() < 0.24;
    let x = 0;
    let y = 0;
    let nxRaw = 0;
    let nyRaw = 0;
    let maxHalfZ = 0.075;

    if (isCrown) {
      const u = rng() * 2 - 1;
      const t = 1.0;
      const widthCurve = 0.86 - 0.08 * Math.pow(t - 0.72, 2);
      x = u * widthCurve;
      const crownLift = 0.08 * Math.cos(u * Math.PI * 0.5) * (1 - 0.65) * 3.0;
      y = 0.94 + crownLift - 0.04;
      nxRaw = u * 0.2;
      nyRaw = 1.0;
      maxHalfZ = 0.055 + (1 - Math.abs(u)) * 0.14;
    } else {
      const v = rng() * 2 - 1;
      const t = (v + 1) * 0.5;
      const sideSign = i % 2 === 0 ? 1 : -1;
      const widthCurve = Math.pow(t, 0.58) * (0.86 - 0.08 * Math.pow(t - 0.72, 2));
      x = sideSign * widthCurve;
      y = v * 0.94 - 0.04;
      nxRaw = sideSign;
      nyRaw = -0.25 * (1 - t);
      maxHalfZ = 0.062;
    }

    const z = (rng() * 2 - 1) * maxHalfZ;
    const [nx, ny, nz] = normalize3(nxRaw, nyRaw, z * 1.4);

    positions[idx * 3] = x;
    positions[idx * 3 + 1] = y;
    positions[idx * 3 + 2] = z;
    normals[idx * 3] = nx;
    normals[idx * 3 + 1] = ny;
    normals[idx * 3 + 2] = nz;
    parts[idx] = 2;
  }

  const prismTris = buildPolyhedronTriangles(0.32, 0, 0.9, 1.15, 0.9, 0.24);
  sampleTriangles(
    prismTris, prismCoreCount, rng, positions, normals, parts, shieldBodyCount + shieldRimCount
  );

  sampleTiltedTorus(
    1.08, 0.032, 0.22, -0.18, 0.0, 2,
    haloRingCount, rng, positions, normals, parts, shieldBodyCount + shieldRimCount + prismCoreCount
  );

  const shades = computeCurvatureShades(positions, normals, parts, count);
  return { count, positions, normals, parts, rands, shades };
}

/**
 * Mode 3: Policy-Gated MCP Agent Mesh
 * Interlocked (3, 2) torus-knot manifold orbiting a protected zero-custody vault core.
 */
function generateMeshCloud(count: number, seed: number): DotCloudData {
  const rng = createSeededRng(seed);
  const positions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const parts = new Float32Array(count);
  const rands = new Float32Array(count);

  for (let i = 0; i < count; i++) rands[i] = rng();

  const knotCount = Math.floor(count * 0.72);
  const vaultCoreCount = count - knotCount;

  const p = 3;
  const q = 2;
  const tubeR = 0.135;

  for (let i = 0; i < knotCount; i++) {
    const t = rng() * Math.PI * 2;
    const phi = rng() * Math.PI * 2;

    const r = 0.56 + 0.24 * Math.cos(q * t);
    const cx = r * Math.cos(p * t);
    const cy = 0.28 * Math.sin(q * t);
    const cz = r * Math.sin(p * t);

    const eps = 0.002;
    const r2 = 0.56 + 0.24 * Math.cos(q * (t + eps));
    const txRaw = r2 * Math.cos(p * (t + eps)) - cx;
    const tyRaw = 0.28 * Math.sin(q * (t + eps)) - cy;
    const tzRaw = r2 * Math.sin(p * (t + eps)) - cz;
    const [tx, ty, tz] = normalize3(txRaw, tyRaw, tzRaw);

    const [rx, ry, rz] = normalize3(cx, cy, cz);
    const bxRaw = ty * rz - tz * ry;
    const byRaw = tz * rx - tx * rz;
    const bzRaw = tx * ry - ty * rx;
    const [bx, by, bz] = normalize3(bxRaw, byRaw, bzRaw);
    const nxBase = by * tz - bz * ty;
    const nyBase = bz * tx - bx * tz;
    const nzBase = bx * ty - by * tx;

    const cPhi = Math.cos(phi);
    const sPhi = Math.sin(phi);
    const nx = nxBase * cPhi + bx * sPhi;
    const ny = nyBase * cPhi + by * sPhi;
    const nz = nzBase * cPhi + bz * sPhi;

    positions[i * 3] = cx + nx * tubeR;
    positions[i * 3 + 1] = cy + ny * tubeR;
    positions[i * 3 + 2] = cz + nz * tubeR;
    normals[i * 3] = nx;
    normals[i * 3 + 1] = ny;
    normals[i * 3 + 2] = nz;
    parts[i] = Math.sin(p * t * 2) > 0.35 ? 2 : 1;
  }

  const coreTris = buildPolyhedronTriangles(0.30, 0, 1, 1, 1, 0.22);
  sampleTriangles(coreTris, vaultCoreCount, rng, positions, normals, parts, knotCount);

  const shades = computeCurvatureShades(positions, normals, parts, count);
  return { count, positions, normals, parts, rands, shades };
}

/**
 * Mode 4: Stellar Protocol 30 Verification Astrolabe
 * Three orthogonal precision cryptographic gimbal rings enclosing a suspended dual-pyramid ledger beacon.
 */
function generateAstrolabeCloud(count: number, seed: number): DotCloudData {
  const rng = createSeededRng(seed);
  const positions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const parts = new Float32Array(count);
  const rands = new Float32Array(count);

  for (let i = 0; i < count; i++) rands[i] = rng();

  const outerRingCount = Math.floor(count * 0.24);
  const midRingCount = Math.floor(count * 0.22);
  const innerRingCount = Math.floor(count * 0.18);
  const meridianCount = Math.floor(count * 0.16);
  const beaconCount = count - outerRingCount - midRingCount - innerRingCount - meridianCount;

  // Outer celestial verification gimbal
  sampleTiltedTorus(
    1.04, 0.052, 0.24, 0.14, 0, 1,
    outerRingCount, rng, positions, normals, parts, 0
  );

  // Mid orthogonal CAP-0087 ring
  sampleTiltedTorus(
    0.84, 0.044, 1.38, -0.42, 0, 2,
    midRingCount, rng, positions, normals, parts, outerRingCount
  );

  // Inner counter-tilted ring
  sampleTiltedTorus(
    0.64, 0.036, -0.92, 0.78, 0, 1,
    innerRingCount, rng, positions, normals, parts, outerRingCount + midRingCount
  );

  // Vertical meridian ring
  sampleTiltedTorus(
    0.94, 0.028, Math.PI * 0.5, 0.18, 0, 2,
    meridianCount, rng, positions, normals, parts, outerRingCount + midRingCount + innerRingCount
  );

  // Central elongated ledger crystal beacon
  const beaconTris = buildPolyhedronTriangles(0.36, 0, 0.85, 1.38, 0.85, 0.30);
  sampleTriangles(
    beaconTris,
    beaconCount,
    rng,
    positions,
    normals,
    parts,
    outerRingCount + midRingCount + innerRingCount + meridianCount
  );

  const shades = computeCurvatureShades(positions, normals, parts, count);
  return { count, positions, normals, parts, rands, shades };
}

/**
 * Generates all four inspectable 3D dot-particle forms plus ambient floating dust.
 */
export function buildTurqDotBundle(pointCount = 24000, dustCount = 640): MultiModeCloudBundle {
  const lattice = generateLatticeCloud(pointCount, 3065148);
  const shield = generateShieldCloud(pointCount, 6500872);
  const mesh = generateMeshCloud(pointCount, 9148302);
  const astrolabe = generateAstrolabeCloud(pointCount, 4092817);

  const dustRng = createSeededRng(202630);
  const dustPositions = new Float32Array(dustCount * 3);
  const dustRands = new Float32Array(dustCount);

  for (let i = 0; i < dustCount; i++) {
    const a = dustRng() * Math.PI * 2;
    const r = 0.8 + dustRng() * 2.9;
    dustPositions[i * 3] = Math.cos(a) * r * 1.45;
    dustPositions[i * 3 + 1] = (dustRng() - 0.5) * 4.2;
    dustPositions[i * 3 + 2] = Math.sin(a) * r * 0.85 - 0.55;
    dustRands[i] = dustRng();
  }

  return {
    count: pointCount,
    lattice,
    shield,
    mesh,
    astrolabe,
    dustPositions,
    dustRands,
    dustCount,
  };
}
