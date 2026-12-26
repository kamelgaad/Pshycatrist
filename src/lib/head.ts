/** The line drawing, in its own coordinates (y down). The hero and the small drawings use it. */
type P = readonly [number, number];
/** One unbroken line: neck, face, crown, nape, shoulder. Faces left. */
export const HEAD: readonly P[] = [
  [1235, 556], [1233, 535], [1225, 500], [1212, 470], [1199, 457], [1180, 452.5], [1140, 454.5], [1124, 451], [1115, 437], [1118, 418], [1112, 403], [1118, 393.5],
  [1112, 384], [1118, 369], [1113, 361], [1103, 350], [1110, 341], [1130, 328], [1140, 310], [1141.5, 285], [1148, 255], [1165, 228], [1195, 207], [1230, 194], [1270, 190],
  [1310, 196], [1345, 213], [1373, 240], [1390, 275], [1395, 305], [1391, 337], [1380, 365], [1360, 391], [1333, 411], [1322, 424], [1319, 445], [1323, 467], [1335, 495], [1355, 520], [1385, 540], [1429, 552],
];
export const EYE: readonly P[] = [[1160, 323], [1167, 327.5], [1177, 329], [1187, 327.5], [1197, 323]];
export const MOUTH: readonly P[] = [[1118, 393.5], [1126, 395], [1135, 394.5]];
export const BROW: readonly P[] = [[1167, 297], [1179, 293.5], [1196, 299]];
export const STEMS: readonly (readonly P[])[] = [
  [[1322, 457], [1330, 430], [1350, 408], [1385, 388], [1410, 362], [1427, 330], [1435, 300], [1437, 258]],
  [[1434, 306], [1443, 283], [1460, 262]], [[1433, 311], [1439, 302], [1446, 297]], [[1388, 386], [1410, 377], [1431, 369]], [[1371, 397], [1390, 393], [1408, 395]],
];
/** Base, tip, and half width of each leaf. */
export const LEAVES: readonly { base: P; tip: P; w: number }[] = [
  { base: [1437, 258], tip: [1446, 181], w: 21 }, { base: [1460, 262], tip: [1525, 222], w: 19 }, { base: [1446, 297], tip: [1495, 285], w: 12 },
  { base: [1431, 369], tip: [1497, 335], w: 18 }, { base: [1408, 395], tip: [1464, 419], w: 14 },
];
export const BLOB: readonly P[] = [
  [1235, 113], [1180, 124], [1130, 154], [1087, 200], [1067, 260], [1073, 320], [1074, 362], [1060, 396], [1033, 405], [995, 398], [958, 409], [937, 437], [932, 472], [950, 512], [1000, 530],
  [1050, 537], [1100, 556], [1170, 572], [1230, 562], [1290, 536], [1350, 520], [1430, 508], [1500, 470], [1548, 400], [1561, 330], [1543, 270], [1503, 232], [1450, 214], [1400, 212], [1360, 186], [1322, 148], [1285, 122],
];
/** Middle of the scribble. */
export const MIND = { x: 1283, y: 272 };

const r = (n: number) => +n.toFixed(1);
/** A smooth SVG path through the points. */
export function smooth(points: readonly P[], closed = false) {
  const n = points.length, at = (i: number) => (closed ? points[(i + n) % n] : points[Math.min(n - 1, Math.max(0, i))]);
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < n + (closed ? 1 : 0); i++) {
    const [a, b, c, e] = [at(i - 2), at(i - 1), at(i), at(i + 1)];
    d += `C${r(b[0] + (c[0] - a[0]) / 6)} ${r(b[1] + (c[1] - a[1]) / 6)} ${r(c[0] - (e[0] - b[0]) / 6)} ${r(c[1] - (e[1] - b[1]) / 6)} ${c[0]} ${c[1]}`;
  }
  return closed ? `${d}Z` : d;
}
/** The four control points on each side of a leaf, as [near base, near tip] left then right. */
export function leafSides({ base, tip, w }: (typeof LEAVES)[number]) {
  const dx = tip[0] - base[0], dy = tip[1] - base[1], l = Math.hypot(dx, dy), nx = (-dy / l) * w, ny = (dx / l) * w;
  const at = (t: number, s: number): P => [r(base[0] + dx * t + nx * s), r(base[1] + dy * t + ny * s)];
  return { left: [at(0.22, 1), at(0.62, 1)] as const, right: [at(0.62, -1), at(0.22, -1)] as const, vein: at(0.68, 0) };
}
/**
 * The tangle: a loop that wanders from the front of the head to the back while
 * its middle drifts. `u` runs along the line from 0 to 1; offsets are from MIND.
 */
export function tangle(u: number, time: number): [number, number, number] {
  const a = u * Math.PI * 2 * 9.5, w = time * 0.32;
  const size = 35 + 6 * Math.sin(a * 0.31 + w);
  return [
    -46 * Math.cos(u * 8.2 + 0.25 * Math.sin(w)) + size * Math.cos(a + 0.5 * Math.sin(w * 0.9)),
    -14 * Math.cos(u * 8.2) + 13 * Math.sin(u * 15 + w * 0.8) + size * 0.9 * Math.sin(a + 0.5 * Math.sin(w * 0.9)),
    16 * Math.sin(a * 0.7 + w),
  ];
}
