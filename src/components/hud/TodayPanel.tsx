// ============================================================
// hud/TodayPanel.tsx — 顶部 HUD(全类型今日统计)
// 宝宝昵称 + 喂养/睡眠/尿布/测量今日统计 + 宝宝设置/导出/导入
// ============================================================
import { useRef } from 'react';
import dayjs from 'dayjs';
import { useStore, selectDayStats } from '../../store/useStore';

export function TodayPanel(props: {
  onOpenBabySetup: () => void;
  onShowToast: (msg: string) => void;
  /** 点统计格打开对应类型的完整记录列表 */
  onOpenRecords: (kind: 'feeding' | 'sleep' | 'diaper' | 'measure') => void;
}) {
  const baby = useStore((s) => s.baby);
  // 各类型列表(统计派生)
  const feedings = useStore((s) => s.feedings);
  const sleeps = useStore((s) => s.sleeps);
  const diapers = useStore((s) => s.diapers);
  const measures = useStore((s) => s.measures);
  const importJSON = useStore((s) => s.importJSON);
  const exportJSON = useStore((s) => s.exportJSON);

  const stats = selectDayStats({ feedings, sleeps, diapers, measures });
  const lastFeedText = stats.lastFeedTs ? dayjs(stats.lastFeedTs).format('HH:mm') : '—';
  // 睡眠时长显示:x 小时 y 分
  const sleepText =
    stats.sleepMin > 0
      ? stats.sleepMin >= 60
        ? `${Math.floor(stats.sleepMin / 60)}h${stats.sleepMin % 60 ? (stats.sleepMin % 60) + 'm' : ''}`
        : `${stats.sleepMin}m`
      : '0';

  const fileRef = useRef<HTMLInputElement>(null);

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const res = await importJSON(f);
    if (res.ok) props.onShowToast(`已导入 ${res.count} 条记录 🎉`);
    else props.onShowToast(`导入失败:${res.error ?? ''}`);
    e.target.value = '';
  }

  return (
    <div className="absolute top-0 inset-x-0 z-10 px-3 pt-3 pointer-events-none animate-float-in">
      <div className="rounded-2xl bg-white/80 backdrop-blur-md shadow-soft px-4 py-3 pointer-events-auto">
        {/* 第一行:宝宝 + 操作 */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-lg">{baby.gender === 'girl' ? '👧' : '👶'}</span>
            <span className="font-bold text-warmText">{baby.name}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <button onClick={() => props.onOpenBabySetup()} className="rounded-lg bg-milkblue/50 px-2 py-1 text-[#3E8B93] hover:bg-milkblue transition-colors">
              ⚙
            </button>
            <button onClick={exportJSON} className="rounded-lg bg-milkpink/50 px-2 py-1 text-[#B06088] hover:bg-milkpink transition-colors">
              ⬇
            </button>
            <button onClick={() => fileRef.current?.click()} className="rounded-lg bg-milkyellow/50 px-2 py-1 text-[#A07C2A] hover:bg-milkyellow transition-colors">
              ⬆
            </button>
            <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={handleImport} />
          </div>
        </div>

        {/* 今日统计:喂养 / 奶量 / 睡眠 / 尿便 —— 每格可点开完整记录 */}
        <div className="grid grid-cols-4 gap-1 text-center">
          <button onClick={() => props.onOpenRecords('feeding')} className="rounded-xl py-1 active:scale-95 transition-transform">
            <div className="text-xl font-extrabold text-warmOrange">{stats.feedCount}</div>
            <div className="text-[10px] text-warmTextSoft">喂养</div>
          </button>
          <button onClick={() => props.onOpenRecords('feeding')} className="rounded-xl py-1 active:scale-95 transition-transform">
            <div className="text-xl font-extrabold text-[#3E8B93]">{stats.feedMl}</div>
            <div className="text-[10px] text-warmTextSoft">奶量ml</div>
          </button>
          <button onClick={() => props.onOpenRecords('sleep')} className="rounded-xl py-1 active:scale-95 transition-transform">
            <div className="text-xl font-extrabold text-[#7C6AC8]">{sleepText}</div>
            <div className="text-[10px] text-warmTextSoft">睡眠</div>
          </button>
          <button onClick={() => props.onOpenRecords('diaper')} className="rounded-xl py-1 active:scale-95 transition-transform">
            <div className="text-xl font-extrabold text-[#B06088]">{stats.diaperPee}/{stats.diaperPoop}</div>
            <div className="text-[10px] text-warmTextSoft">尿/便</div>
          </button>
        </div>

        {/* 最近喂养 */}
        <div className="mt-1.5 text-[10px] text-warmTextSoft text-right">
          最近喂养 {lastFeedText}
        </div>
      </div>
    </div>
  );
}