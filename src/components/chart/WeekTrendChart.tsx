// ============================================================
// chart/WeekTrendChart.tsx — 近 7 天趋势图(纯 SVG 柱状图)
// 三条数据:喂养次数 / 总奶量ml / 睡眠分钟 —— 同柱三段堆叠
// 修正:归一化高度各自取 max 的 90%,三段固定在柱子内,绝不越界
// ============================================================
import { useMemo } from 'react';
import dayjs from 'dayjs';

export interface DayStat {
  date: string;
  feedCount: number;
  feedMl: number;
  sleepMin: number;
}

interface Props {
  days: DayStat[];
}

const COLORS = { feed: '#FF9E7A', milk: '#7CB7E8', sleep: '#9B7AD8' };

export function WeekTrendChart({ days }: Props) {
  const W = 100, H = 52, PAD = { t: 8, b: 14, l: 6, r: 6 };
  const innerW = W - PAD.l - PAD.r;
  const innerH = H - PAD.t - PAD.b;

  // 各自 max(给个最小地板值)供归一化
  const maxes = useMemo(() => ({
    feed: Math.max(1, ...days.map(d => d.feedCount)),
    milk: Math.max(1, ...days.map(d => d.feedMl)),
    sleep: Math.max(1, ...days.map(d => d.sleepMin)),
  }), [days]);

  // 柱高分配:三段各占柱内 1/3 高度,H 段内再按比例
  const SEG = innerH / 3;

  const bw = innerW / days.length;
  const barW = bw * 0.6;
  const gap = (bw - barW) / 2;

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block">
        {/* 三段分隔线(浅) */}
        {[1, 2].map((i) => (
          <line key={i} x1={PAD.l} y1={PAD.t + i * SEG} x2={W - PAD.r} y2={PAD.t + i * SEG} stroke="#F5E8D8" strokeWidth={0.3} strokeDasharray="2 2" />
        ))}
        {/* 底部基线 */}
        <line x1={PAD.l} y1={PAD.t + innerH} x2={W - PAD.r} y2={PAD.t + innerH} stroke="#EBD9C4" strokeWidth={0.4} />

        {days.map((d, i) => {
          const cx = PAD.l + i * bw + gap;
          // 三段各自的顶/底,按在该段内的比例伸缩,绝不越出自己的段
          // 睡眠段:中段(最下可视化排序:睡眠最下)
          const sBase = PAD.t + innerH;           // 柱底
          const sH = (d.sleepMin / maxes.sleep) * SEG * 0.94;
          const mBase = sBase - SEG;              // 中段底
          const mH = (d.feedMl / maxes.milk) * SEG * 0.94;
          const fBase = mBase - SEG;              // 上段底
          const fH = (d.feedCount / maxes.feed) * SEG * 0.94;

          const r = 0.8;
          const dayLabel = dayjs(d.date).format('dd');
          return (
            <g key={d.date}>
              {/* 睡眠(下段,紫) */}
              {sH > 0 && <rect x={cx} y={sBase - sH} width={barW} height={sH} fill={COLORS.sleep} rx={r} />}
              {/* 奶量(中段,蓝) */}
              {mH > 0 && <rect x={cx} y={mBase - mH} width={barW} height={mH} fill={COLORS.milk} rx={r} />}
              {/* 喂养(上段,橙) */}
              {fH > 0 && <rect x={cx} y={fBase - fH} width={barW} height={fH} fill={COLORS.feed} rx={r} />}
              {/* 日期 */}
              <text x={cx + barW / 2} y={H - 2} textAnchor="middle" fontSize={5.5} fill="#A68877">
                {dayLabel}
              </text>
              <title>{`${dayjs(d.date).format('M月D日')}\n喂养 ${d.feedCount} 次 / 奶量 ${d.feedMl}ml / 睡眠 ${d.sleepMin}分`}</title>
            </g>
          );
        })}
      </svg>
      {/* 图例 */}
      <div className="flex justify-center gap-3 mt-1 text-[10px] text-warmTextSoft">
        <span className="flex items-center gap-1"><span className="inline-block w-2.5 h-2.5 rounded-sm" style={{ background: COLORS.feed }} />喂养</span>
        <span className="flex items-center gap-1"><span className="inline-block w-2.5 h-2.5 rounded-sm" style={{ background: COLORS.milk }} />奶量</span>
        <span className="flex items-center gap-1"><span className="inline-block w-2.5 h-2.5 rounded-sm" style={{ background: COLORS.sleep }} />睡眠</span>
      </div>
    </div>
  );
}