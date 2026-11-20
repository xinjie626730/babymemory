// ============================================================
// data/whoGrowth.ts — WHO 0-24月 生长标准(参考 web/data/who_growth.js)
// 锚点 + Catmull-Rom 平滑插值 → 0~24 每月各百分位值
// ⚠ 仅供育儿记录参考,非医学诊断依据
// ============================================================

export type Gender = 'boy' | 'girl';
export type GrowIndicator = 'weight' | 'length' | 'head'; // 体重kg / 身长cm / 头围cm

// 锚点表:每个锚点为 [月龄, P3, P15, P50, P85, P97]
const LENGTH_BOY: Array<[number, number, number, number, number, number]> = [
  [0, 46.3, 48.0, 49.9, 51.8, 53.4],
  [1, 50.8, 52.8, 54.7, 56.7, 58.6],
  [3, 57.1, 59.2, 61.4, 63.5, 65.5],
  [6, 63.6, 65.5, 67.6, 69.6, 71.6],
  [9, 68.0, 69.9, 72.0, 74.2, 76.5],
  [12, 71.3, 73.4, 75.7, 78.0, 80.5],
  [15, 74.1, 76.4, 78.9, 81.5, 84.2],
  [18, 76.9, 79.4, 82.3, 85.1, 88.1],
  [21, 79.5, 82.2, 85.2, 88.4, 91.7],
  [24, 80.5, 83.6, 87.1, 90.7, 93.9],
];
const LENGTH_GIRL: Array<[number, number, number, number, number, number]> = [
  [0, 45.6, 47.3, 49.1, 51.0, 52.7],
  [1, 49.8, 51.7, 53.7, 55.6, 57.6],
  [3, 55.6, 57.7, 59.8, 62.0, 63.8],
  [6, 61.9, 63.8, 65.7, 67.7, 69.6],
  [9, 66.2, 68.2, 70.1, 72.1, 74.1],
  [12, 69.6, 71.7, 74.0, 76.4, 78.9],
  [15, 72.1, 74.4, 76.9, 79.4, 81.9],
  [18, 74.9, 77.3, 80.0, 82.7, 85.5],
  [21, 77.3, 79.9, 82.7, 85.6, 88.6],
  [24, 78.0, 81.3, 85.7, 89.5, 92.7],
];
const WEIGHT_BOY: Array<[number, number, number, number, number, number]> = [
  [0, 2.5, 2.9, 3.3, 3.9, 4.4],
  [1, 3.4, 3.9, 4.5, 5.1, 5.8],
  [3, 5.0, 5.7, 6.4, 7.2, 8.0],
  [6, 6.4, 7.1, 7.9, 8.8, 9.8],
  [9, 7.2, 8.0, 8.9, 9.9, 11.0],
  [12, 8.0, 8.8, 9.6, 10.7, 12.0],
  [15, 8.6, 9.5, 10.3, 11.6, 13.0],
  [18, 9.1, 10.0, 10.9, 12.3, 13.8],
  [21, 9.5, 10.5, 11.5, 13.0, 14.6],
  [24, 9.7, 11.0, 12.2, 13.6, 15.3],
];
const WEIGHT_GIRL: Array<[number, number, number, number, number, number]> = [
  [0, 2.4, 2.8, 3.2, 3.7, 4.2],
  [1, 3.2, 3.6, 4.2, 4.8, 5.5],
  [3, 4.5, 5.2, 5.8, 6.6, 7.5],
  [6, 5.8, 6.5, 7.3, 8.2, 9.2],
  [9, 6.5, 7.3, 8.2, 9.2, 10.3],
  [12, 7.0, 7.9, 8.9, 10.1, 11.5],
  [15, 7.5, 8.6, 9.6, 10.9, 12.5],
  [18, 8.1, 9.1, 10.2, 11.7, 13.4],
  [21, 8.6, 9.6, 10.9, 12.5, 14.3],
  [24, 9.0, 10.7, 11.5, 13.2, 14.8],
];
const HEAD_BOY: Array<[number, number, number, number, number, number]> = [
  [0, 32.1, 33.3, 34.5, 35.7, 37.0],
  [1, 34.8, 36.0, 37.3, 38.6, 39.8],
  [3, 38.1, 39.3, 40.5, 41.7, 43.0],
  [6, 41.0, 42.1, 43.3, 44.5, 45.6],
  [9, 42.9, 44.1, 45.2, 46.3, 47.4],
  [12, 44.1, 45.2, 46.1, 47.2, 48.4],
  [15, 45.0, 46.0, 47.0, 47.9, 49.2],
  [18, 45.7, 46.6, 47.6, 48.6, 49.8],
  [21, 46.2, 47.1, 48.0, 49.0, 50.1],
  [24, 46.5, 47.4, 48.3, 49.2, 50.4],
];
const HEAD_GIRL: Array<[number, number, number, number, number, number]> = [
  [0, 31.7, 32.8, 33.9, 35.1, 36.2],
  [1, 34.2, 35.3, 36.5, 37.7, 38.9],
  [3, 37.3, 38.4, 39.5, 40.7, 41.7],
  [6, 40.0, 41.1, 42.2, 43.3, 44.4],
  [9, 42.0, 43.0, 44.0, 45.0, 46.0],
  [12, 43.0, 44.0, 45.0, 46.0, 47.0],
  [15, 43.9, 44.8, 45.8, 46.7, 47.7],
  [18, 44.5, 45.4, 46.4, 47.3, 48.3],
  [21, 45.0, 45.9, 46.8, 47.7, 48.7],
  [24, 45.4, 46.3, 47.2, 48.1, 49.2],
];

const PCT = [3, 15, 50, 85, 97]; // 仅用这 5 条主曲线

// Catmull-Rom 三次插值
function cubic(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t, t3 = t2 * t;
  return 0.5 * (
    2 * p1 +
    (-p0 + p2) * t +
    (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
    (-p0 + 3 * p1 - 3 * p2 + p3) * t3
  );
}

// 对锚点表按月插值(pctIdx:列索引,1=P3..5=P97)→ length 25 数组
function buildCurve(anchors: ReturnType<typeof asRows>, pctIdx: number): number[] {
  const out: number[] = [];
  for (let m = 0; m <= 24; m++) {
    let i = 0;
    while (i < anchors.length - 2 && anchors[i + 1][0] <= m) i++;
    const a = anchors[Math.max(0, i - 1)], b = anchors[i], c = anchors[i + 1], d = anchors[Math.min(anchors.length - 1, i + 2)];
    const span = c[0] - b[0];
    const t = span > 0 ? (m - b[0]) / span : 0;
    out.push(cubic(rowAt(a, pctIdx), rowAt(b, pctIdx), rowAt(c, pctIdx), rowAt(d, pctIdx), t));
  }
  return out;
  function rowAt(r: Array<number> | undefined, p: number) { return r ? r[p] : 0; }
}
// 兼容 TS 强类型:把各表统一按 [0]=月,[1..5]=百分位 存取
function asRows(arr: Array<[number, number, number, number, number, number]>) {
  return arr as unknown as Array<number[]>;
}

// 各指标每月的 5 条曲线(P3/P15/P50/P85/P97)
export interface GrowthSet {
  p3: number[]; p15: number[]; p50: number[]; p85: number[]; p97: number[];
}

const buildSet = (anchors: ReturnType<typeof asRows>): GrowthSet => ({
  p3: buildCurve(anchors, 1),
  p15: buildCurve(anchors, 2),
  p50: buildCurve(anchors, 3),
  p85: buildCurve(anchors, 4),
  p97: buildCurve(anchors, 5),
});

const DATA: Record<Gender, Record<GrowIndicator, GrowthSet>> = {
  boy: {
    weight: buildSet(asRows(WEIGHT_BOY)),
    length: buildSet(asRows(LENGTH_BOY)),
    head: buildSet(asRows(HEAD_BOY)),
  },
  girl: {
    weight: buildSet(asRows(WEIGHT_GIRL)),
    length: buildSet(asRows(LENGTH_GIRL)),
    head: buildSet(asRows(HEAD_GIRL)),
  },
};

// 获取某性别某指标的生长集
export function growthCurves(gender: Gender, indicator: GrowIndicator): GrowthSet {
  return DATA[gender][indicator];
}

// 由数值估算百分位(线性夹取,约 -1..101)
export function percentileFor(gender: Gender, indicator: GrowIndicator, ageMonth: number, value: number): number {
  const set = DATA[gender][indicator];
  const m = Math.max(0, Math.min(24, Math.round(ageMonth)));
  const arr = [set.p3[m], set.p15[m], set.p50[m], set.p85[m], set.p97[m]];
  const pcts = PCT;
  if (value <= arr[0]) return 0;
  if (value >= arr[4]) return 100;
  for (let i = 0; i < 4; i++) {
    if (value >= arr[i] && value <= arr[i + 1]) {
      const t = (value - arr[i]) / (arr[i + 1] - arr[i]);
      return Math.round(pcts[i] + (pcts[i + 1] - pcts[i]) * t);
    }
  }
  return 50;
}

export const GROW_LABEL: Record<GrowIndicator, string> = {
  weight: '体重 (kg)',
  length: '身高 (cm)',
  head: '头围 (cm)',
};

export const GROW_COLOR: Record<GrowIndicator, string> = {
  weight: '#FF8A65', // 暖橙
  length: '#4FA8D8', // 天蓝
  head: '#9B7AD8',   // 淡紫
};

// 各指标 0-24月大致范围(用于 Y 轴固定刻度)
export const GROW_RANGE: Record<GrowIndicator, [number, number]> = {
  weight: [2, 17],
  length: [44, 96],
  head: [30, 51],
};