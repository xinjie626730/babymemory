// ============================================================
// pages/GrowthPage.tsx — 生长曲线页(第五 Tab)
// 指标切换(体重/身高/头围)+ WHO 百分位带 + 宝宝测量数据 + 最近百分位卡
// ============================================================
import { useState } from 'react';
import dayjs from 'dayjs';
import { useStore } from '../../store/useStore';
import { GrowthChart, type ChartPoint } from '../chart/GrowthChart';
import {
  percentileFor, GROW_LABEL, type GrowIndicator,
} from '../../data/whoGrowth';

export function GrowthPage() {
  const baby = useStore((s) => s.baby);
  const measures = useStore((s) => s.measures);

  const [indicator, setIndicator] = useState<GrowIndicator>('weight');

  // 宝宝月龄(用于限制曲线范围/渲染时判断)
  const ageMonthNow =
    baby.birthday
      ? Math.max(0, (Date.now() - dayjs(baby.birthday).valueOf()) / (86400000 * 30.4375))
      : 0;

  // 该指标的所有测量 → 曲线点(按时间正序)
  const points: ChartPoint[] = measures
    .filter((m) => m.metric === indicator)
    .map((m) => ({
      age: m.timestamp ? Math.max(0, (m.timestamp - dayjs(baby.birthday ?? new Date()).valueOf()) / (86400000 * 30.4375)) : 0,
      value: m.value,
    }))
    .sort((a, b) => a.age - b.age);

  const maxAge = Math.max(24, Math.ceil(ageMonthNow / 2) * 2 + 2);

  // 最近一次百分位
  const last = points.length ? points[points.length - 1] : null;
  const lastPct = last
    ? percentileFor(baby.gender === 'girl' ? 'girl' : 'boy', indicator, last.age, last.value)
    : null;

  return (
    <div className="h-full overflow-y-auto bg-cream px-3 pt-3 pb-6">
      {/* 标题 */}
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-lg font-bold text-warmText">📈 生长曲线</h1>
        <span className="text-xs text-warmTextSoft">
          {baby.gender === 'girl' ? '女宝' : '男宝'} · {baby.name}
        </span>
      </div>
      <div className="text-[11px] text-warmTextSoft mb-3">
        按 WHO 婴幼儿生长标准，仅供日常参考
      </div>

      {/* 指标切换 */}
      <div className="flex gap-2 mb-3">
        {(['weight', 'length', 'head'] as GrowIndicator[]).map((v) => (
          <button
            key={v}
            onClick={() => setIndicator(v)}
            className={`flex-1 rounded-xl py-2.5 text-sm transition-colors ${
              indicator === v ? 'bg-[#FF9E7A] text-white font-medium shadow' : 'bg-white/80 text-warmTextSoft border border-[#F2E3D3]'
            }`}
          >
            {GROW_LABEL[v].replace(/\s*\(.*\)/, '')}
          </button>
        ))}
      </div>

      {/* 最近百分位卡 */}
      <div className="rounded-2xl bg-white/90 border border-[#F2E3D3] px-4 py-3 mb-3 flex items-center justify-between">
        <span className="text-sm text-warmText font-medium">
          {last ? `最近 ${last.age.toFixed(1)} 月:${last.value} ${indicator === 'weight' ? 'kg' : 'cm'}` : '还没有测量记录'}
        </span>
        {lastPct !== null && (
          <span className="text-sm font-bold text-[#E8795A]">约 P{Math.round(lastPct)}</span>
        )}
      </div>

      {/* 曲线图 */}
      {points.length ? (
        <div className="rounded-2xl bg-white/90 border border-[#F2E3D3] p-2">
          <GrowthChart gender={baby.gender === 'girl' ? 'girl' : 'boy'} indicator={indicator} points={points} maxAge={Math.min(24, maxAge)} />
        </div>
      ) : (
        <div className="rounded-2xl bg-white/70 border border-dashed border-[#E8D5C0] p-8 text-center text-sm text-warmTextSoft">
          📏 还没有该指标的测量记录
          <div className="mt-2 text-xs">去 🏠 房间点「身高尺」测量一次吧</div>
        </div>
      )}

      {/* 图例 */}
      <div className="mt-3 flex items-center gap-3 text-[11px] text-warmTextSoft">
        <span className="flex items-center gap-1"><span className="inline-block w-3 h-0.5 bg-[#FF6B5E]" />宝宝</span>
        <span className="flex items-center gap-1"><span className="inline-block w-3 h-0.5 bg-[#E8B08C] border-dashed" style={{ borderTop: '2px dashed #E8B08C', background: 'transparent' }} />中位 P50</span>
        <span className="flex items-center gap-1"><span className="inline-block w-3 h-2 bg-[#FBE3D2] rounded-sm" />P3–P97</span>
      </div>
    </div>
  );
}