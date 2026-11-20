// ============================================================
// components/chart/GrowthChart.tsx — 生长曲线图(SVG 纯绘制)
// WHO P3/P15/P50/P85/P97 参考带(半透明)+ 宝宝数据点连线
// 归一化 viewBox 自适应宽高,移动端友好
// ============================================================
import { useMemo } from 'react';
import type { Gender, GrowIndicator } from '../../data/whoGrowth';
import { growthCurves, GROW_RANGE, GROW_COLOR } from '../../data/whoGrowth';

export interface ChartPoint {
  age: number;
  value: number;
}

interface Props {
  gender: Gender;
  indicator: GrowIndicator;
  points: ChartPoint[];
  maxAge?: number;
}

const PAD_L = 36, PAD_R = 12, PAD_T = 12, PAD_B = 22;
const W = 100, H = 100; // 归一化逻辑画布

export function GrowthChart({ gender, indicator, points, maxAge = 24 }: Props) {
  const set = growthCurves(gender, indicator);
  const [vMin, vMax] = GROW_RANGE[indicator];

  const x = (age: number) => PAD_L + (age / maxAge) * (W - PAD_L - PAD_R);
  const y = (v: number) => PAD_T + (1 - (v - vMin) / (vMax - vMin)) * (H - PAD_T - PAD_B);

  // 每月采样归一化坐标
  const monthXY = useMemo(() => {
    const mk = (arr: number[]) => arr.map((v, i) => ({ x: +x(i).toFixed(2), y: +y(v).toFixed(2) }));
    return {
      p3: mk(set.p3), p15: mk(set.p15), p50: mk(set.p50), p85: mk(set.p85), p97: mk(set.p97),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gender, indicator]);

  // 曲线 path
  const line = (pts: Array<{ x: number; y: number }>) =>
    pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');

  // 两条曲线之间闭合的带
  const band = (top: Array<{ x: number; y: number }>, bottom: Array<{ x: number; y: number }>) =>
    line(top) + ' ' + line([...bottom].reverse()).replace(/^L/, 'L') + ' Z';

  const p50Path = line(monthXY.p50);
  const band3 = band(monthXY.p97, monthXY.p3);
  const band15 = band(monthXY.p85, monthXY.p15);

  // 宝宝数据点
  const dataPath = points.length > 1
    ? points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p.age).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ')
    : '';

  const yTicks = Array.from({ length: 6 }, (_, i) => +(vMin + ((vMax - vMin) * i) / 5).toFixed(1));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block">
      {/* Y 网格 + 刻度 */}
      {yTicks.map((v) => (
        <g key={v}>
          <line x1={PAD_L} y1={y(v)} x2={W - PAD_R} y2={y(v)} stroke="#F0E2D2" strokeWidth={0.3} />
          <text x={PAD_L - 3} y={y(v) + 2} textAnchor="end" fontSize={6.5} fill="#A68877">
            {v}
          </text>
        </g>
      ))}
      {/* 月龄刻度 */}
      {[0, 6, 12, 18, 24].filter((m) => m <= maxAge).map((m) => (
        <text key={m} x={x(m)} y={H - 4} textAnchor="middle" fontSize={6.5} fill="#A68877">
          {m}月
        </text>
      ))}

      {/* WHO 参考带 */}
      <path d={band3} fill="#FBE3D2" opacity={0.5} />
      <path d={band15} fill="#F7CDB8" opacity={0.5} />
      {/* P50 中线(虚线) */}
      <path d={p50Path} fill="none" stroke={GROW_COLOR[indicator]} strokeWidth={1.3} strokeDasharray="3.5 2.5" opacity={0.75} />
      {/* P3/P15/P85/P97 边线 */}
      <path d={line(monthXY.p3)} fill="none" stroke="#D8BFAC" strokeWidth={0.6} />
      <path d={line(monthXY.p15)} fill="none" stroke="#D8BFAC" strokeWidth={0.6} />
      <path d={line(monthXY.p85)} fill="none" stroke="#D8BFAC" strokeWidth={0.6} />
      <path d={line(monthXY.p97)} fill="none" stroke="#D8BFAC" strokeWidth={0.6} />

      {/* 宝宝数据 */}
      {dataPath && <path d={dataPath} fill="none" stroke="#FF6B5E" strokeWidth={1.7} />}
      {points.map((p, i) => (
        <circle key={i} cx={x(p.age)} cy={y(p.value)} r={2.6} fill="#FF6B5E" stroke="#fff" strokeWidth={0.9}>
          <title>{`${p.age.toFixed(1)} 月 · ${p.value}`}</title>
        </circle>
      ))}
    </svg>
  );
}