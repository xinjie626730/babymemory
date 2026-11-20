// ============================================================
// hud/RecordListPanel.tsx — 单类型完整记录列表面板
// 点顶部统计格打开:喂养/睡眠/尿布/测量 的全部记录,
// 按天分组(今天/昨天/X月X日),支持删除(带确认)
// ============================================================
import dayjs from 'dayjs';
import { useStore } from '../../store/useStore';
import { PanelShell } from '../forms/SleepFormPanel';
import {
  METHOD_LABEL, SLEEP_QUALITY_LABEL, DIAPER_KIND_LABEL, MEASURE_LABEL,
} from '../../utils/storage';
import type {
  FeedingRecord, SleepRecord, DiaperRecord, MeasureRecord,
} from '../../types';

export type RecordKind = 'feeding' | 'sleep' | 'diaper' | 'measure';

// 面板标题(含 emoji)
const KIND_TITLE: Record<RecordKind, string> = {
  feeding: '🍼 喂养记录',
  sleep: '🌙 睡眠记录',
  diaper: '🧻 尿布记录',
  measure: '📏 测量记录',
};

// 单条记录 → 主行 + 次行文案 + 图标
function fmt(kind: RecordKind, r: any): { icon: string; main: string; sub: string; ts: number } {
  if (kind === 'feeding') {
    const f = r as FeedingRecord;
    return {
      icon: f.method === 'formula' ? '🍼' : '🤱',
      main: `${METHOD_LABEL[f.method]}${f.amountMl > 0 ? ` ${f.amountMl}ml` : ''}`,
      sub: [f.durationMin ? `${f.durationMin}min` : '', f.note ?? '', ...(f.tags ?? []).map(t => `#${t}`)].filter(Boolean).join(' · '),
      ts: f.timestamp,
    };
  }
  if (kind === 'sleep') {
    const s = r as SleepRecord;
    return {
      icon: '🌙',
      main: s.durationMin ? `睡了 ${s.durationMin} 分钟` : '还在睡',
      sub: [`${dayjs(s.startTs).format('HH:mm')} 入睡`, s.endTs ? `${dayjs(s.endTs).format('HH:mm')} 醒` : '', s.quality ? SLEEP_QUALITY_LABEL[s.quality] : '', ...(s.tags ?? []).map(t => `#${t}`)].filter(Boolean).join(' · '),
      ts: s.startTs,
    };
  }
  if (kind === 'diaper') {
    const d = r as DiaperRecord;
    return {
      icon: d.kind === 'pee' ? '💦' : d.kind === 'poop' ? '💩' : '🧻',
      main: DIAPER_KIND_LABEL[d.kind] + (d.color ? ` · ${d.color}` : ''),
      sub: d.note ?? '',
      ts: d.timestamp,
    };
  }
  const m = r as MeasureRecord;
  return {
    icon: m.metric === 'weight' ? '⚖️' : m.metric === 'length' ? '📏' : '🎯',
    main: `${MEASURE_LABEL[m.metric]} ${m.value}`,
    sub: m.note ?? '',
    ts: m.timestamp,
  };
}

// 日期分组标签:今天 / 昨天 / X月X日
function dayLabel(ts: number): string {
  const d = dayjs(ts);
  const today = dayjs();
  if (d.isSame(today, 'day')) return '今天';
  if (d.isSame(today.subtract(1, 'day'), 'day')) return '昨天';
  return d.format('M月D日');
}

export function RecordListPanel(props: {
  kind: RecordKind;
  onClose: () => void;
  onShowToast: (msg: string) => void;
}) {
  const s = useStore();
  const removeRecord = useStore((st) => st.removeRecord);

  // 该类型的全部记录(倒序)
  const raw =
    props.kind === 'feeding' ? s.feedings
    : props.kind === 'sleep' ? s.sleeps
    : props.kind === 'diaper' ? s.diapers
    : s.measures;
  const items = (raw as any[]).map((r) => ({ ...fmt(props.kind, r), id: r.id })).sort((a, b) => b.ts - a.ts);

  // 按天分组
  const groups: Array<{ label: string; items: typeof items }> = [];
  for (const it of items) {
    const label = dayLabel(it.ts);
    const last = groups[groups.length - 1];
    if (last && last.label === label) last.items.push(it);
    else groups.push({ label, items: [it] });
  }

  function handleDelete(id: string, main: string) {
    if (window.confirm(`确认删除这条记录吗?\n${main}`)) {
      removeRecord(props.kind, id);
      props.onShowToast('已删除 🗑');
    }
  }

  return (
    <PanelShell title={KIND_TITLE[props.kind]} onClose={props.onClose}>
      {items.length === 0 ? (
        <div className="py-10 text-center text-sm text-warmTextSoft">
          还没有{KIND_TITLE[props.kind].slice(2)} · 去点 3D 场景里的对应物体开始吧
        </div>
      ) : (
        <div className="space-y-4 max-h-[62vh] overflow-y-auto pr-1">
          {groups.map((g) => (
            <div key={g.label}>
              {/* 日期标题 */}
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-bold text-[#B08A5A]">{g.label}</span>
                <span className="text-[10px] text-warmTextSoft">共 {g.items.length} 条</span>
                <div className="flex-1 h-px bg-[#F0E2D2]" />
              </div>
              {/* 记录条目 */}
              <ul className="space-y-2">
                {g.items.map((it) => (
                  <li
                    key={it.id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-[#FFFBF4] px-3 py-2.5 border border-[#F5E6D8]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <span className="text-xl shrink-0">{it.icon}</span>
                      <div className="min-w-0">
                        <div className="text-sm text-warmText font-medium">
                          {dayjs(it.ts).format('HH:mm')}
                          <span className="ml-2 text-xs text-warmTextSoft font-normal">{it.main}</span>
                        </div>
                        {it.sub && <div className="text-[11px] text-warmTextSoft mt-0.5 truncate">{it.sub}</div>}
                      </div>
                    </div>
                    <button
                      onClick={() => handleDelete(it.id, it.main)}
                      className="shrink-0 w-7 h-7 rounded-full bg-[#FFE6E0] text-[#D86A5A] text-xs hover:bg-[#FFD6CE] transition-colors"
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </PanelShell>
  );
}