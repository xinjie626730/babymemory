// ============================================================
// pages/StatsPage.tsx — 「统计」页
// 今日汇总四格(喂养/奶量/睡眠/尿便)+ 各类型「查看全部」入口
// ============================================================
import { useMemo } from 'react';
import dayjs from 'dayjs';
import { useStore, selectDayStats } from '../../store/useStore';
import { WeekTrendChart, type DayStat } from '../chart/WeekTrendChart';
import type { RecordKind } from '../hud/RecordListPanel';

const KINDS: Array<{ kind: RecordKind; icon: string; label: string; match: (count: number) => string }> = [
  { kind: 'feeding', icon: '🍼', label: '喂养记录', match: (n) => `${n} 条` },
  { kind: 'sleep', icon: '🌙', label: '睡眠记录', match: (n) => `${n} 条` },
  { kind: 'diaper', icon: '🧻', label: '尿布记录', match: (n) => `${n} 条` },
  { kind: 'measure', icon: '📏', label: '测量记录', match: (n) => `${n} 条` },
];

export function StatsPage(props: {
  onOpenRecords: (kind: RecordKind) => void;
}) {
  const feedings = useStore((s) => s.feedings);
  const sleeps = useStore((s) => s.sleeps);
  const diapers = useStore((s) => s.diapers);
  const measures = useStore((s) => s.measures);
  const diaries = useStore((s) => s.diaries);
  const milestones = useStore((s) => s.milestones);

  const stats = selectDayStats({ feedings, sleeps, diapers, measures });
  const lastFeed = stats.lastFeedTs ? dayjs(stats.lastFeedTs).format('HH:mm') : '—';
  const sleepText =
    stats.sleepMin >= 60
      ? `${Math.floor(stats.sleepMin / 60)}h${stats.sleepMin % 60 ? ' ' + (stats.sleepMin % 60) + 'm' : ''}`
      : `${stats.sleepMin}m`;

  // 各类型总数
  const counts = {
    feeding: feedings.length,
    sleep: sleeps.length,
    diaper: diapers.length,
    measure: measures.length,
    diary: diaries.length,
    milestone: milestones.length,
  };

  // ---- 近 7 天数据(按日聚合) ----
  const weekDays: DayStat[] = useMemo(() => {
    // 找今天往前 6 天 → 今天,共 7 天
    const start = dayjs().subtract(6, 'day').startOf('day');
    // 预建 7 天空位
    const map = new Map<string, DayStat>();
    for (let i = 0; i < 7; i++) {
      const date = start.add(i, 'day').format('YYYY-MM-DD');
      map.set(date, { date, feedCount: 0, feedMl: 0, sleepMin: 0 });
    }
    // 喂养
    for (const r of feedings) {
      const date = dayjs(r.timestamp).format('YYYY-MM-DD');
      const row = map.get(date);
      if (row) { row.feedCount += 1; row.feedMl += r.amountMl; }
    }
    // 睡眠(贡献入睡当天)
    for (const r of sleeps) {
      const date = dayjs(r.startTs).format('YYYY-MM-DD');
      const row = map.get(date);
      if (row) {
        row.sleepMin += r.durationMin ?? (r.endTs ? Math.round((r.endTs - r.startTs) / 60000) : 0);
      }
    }
    return [...map.values()];
  }, [feedings, sleeps]);

  return (
    <div className="h-full overflow-y-auto bg-cream px-3 pt-3 pb-6">
      {/* 标题 */}
      <h1 className="text-lg font-bold text-warmText mb-3">📊 统计</h1>

      {/* 今日汇总大卡 */}
      <div className="rounded-2xl bg-white/90 backdrop-blur-sm shadow-soft p-4 mb-4">
        <div className="text-xs text-warmTextSoft mb-3">今日汇总 · {dayjs().format('M月D日')}</div>
        <div className="grid grid-cols-4 gap-2 text-center">
          <div>
            <div className="text-2xl font-extrabold text-warmOrange">{stats.feedCount}</div>
            <div className="text-[11px] text-warmTextSoft mt-0.5">喂养(次)</div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-[#3E8B93]">{stats.feedMl}</div>
            <div className="text-[11px] text-warmTextSoft mt-0.5">奶量(ml)</div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-[#7C6AC8]">{sleepText}</div>
            <div className="text-[11px] text-warmTextSoft mt-0.5">睡眠</div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-[#B06088]">{stats.diaperPee}/{stats.diaperPoop}</div>
            <div className="text-[11px] text-warmTextSoft mt-0.5">尿/便</div>
          </div>
        </div>
        <div className="mt-3 pt-3 border-t border-[#F2E7D8] flex justify-between text-xs text-warmTextSoft">
          <span>最近喂养: <b className="text-warmText">{lastFeed}</b></span>
          <span>今日测量: <b className="text-warmText">{stats.measureCount}</b> 次</span>
        </div>
      </div>

      {/* 近 7 天趋势(紧随今日汇总,视觉第二焦点) */}
      <div className="rounded-2xl bg-white/90 backdrop-blur-sm shadow-soft p-4 mb-4">
        <div className="text-xs text-warmTextSoft mb-3">近 7 天趋势 · {dayjs().subtract(6, 'day').format('M月D日')} ~ {dayjs().format('M月D日')}</div>
        <WeekTrendChart days={weekDays} />
      </div>

      {/* 各类型记录一览 */}
      <div className="text-xs text-warmTextSoft mb-2">记录分类</div>
      <div className="space-y-2">
        {KINDS.map((k) => (
          <button
            key={k.kind}
            onClick={() => props.onOpenRecords(k.kind)}
            className="w-full flex items-center justify-between rounded-2xl bg-white/85 border border-[#F2E3D3] px-4 py-3 active:scale-[0.98] transition-transform"
          >
            <span className="flex items-center gap-3 text-sm text-warmText font-medium">
              <span className="text-xl">{k.icon}</span>{k.label}
            </span>
            <span className="flex items-center gap-1.5 text-xs text-warmTextSoft">
              {k.match(counts[k.kind])} <span className="text-[#E8A87A]">›</span>
            </span>
          </button>
        ))}
      </div>

      {/* 日记 / 里程碑统计 */}
      <div className="grid grid-cols-2 gap-2 mt-3">
        <div className="rounded-2xl bg-white/85 border border-[#F2E3D3] px-4 py-3">
          <div className="text-lg">🖼</div>
          <div className="text-[11px] text-warmTextSoft mt-1">日记 · <b className="text-[#B06088]">{counts.diary}</b> 篇</div>
        </div>
        <div className="rounded-2xl bg-white/85 border border-[#F2E3D3] px-4 py-3">
          <div className="text-lg">🌟</div>
          <div className="text-[11px] text-warmTextSoft mt-1">里程碑 · <b className="text-[#7C6AC8]">{counts.milestone}</b> 个</div>
        </div>
      </div>
    </div>
  );
}