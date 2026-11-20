// ============================================================
// pages/RecordsPage.tsx — 「记录」页
// 顶部类型筛选 chips(全部/六类)+ 按天分组的完整时间线 + 删除确认
// ============================================================
import dayjs from 'dayjs';
import { useStore } from '../../store/useStore';
import { buildTimeline, groupByDay, type AllRecordKind } from '../../utils/timeline';

const FILTERS: Array<{ key: AllRecordKind | 'all'; label: string }> = [
  { key: 'all', label: '全部' },
  { key: 'feeding', label: '🍼 喂养' },
  { key: 'sleep', label: '🌙 睡眠' },
  { key: 'diaper', label: '🧻 尿布' },
  { key: 'measure', label: '📏 测量' },
  { key: 'diary', label: '🖼 日记' },
  { key: 'milestone', label: '🌟 里程碑' },
];

export function RecordsPage(props: {
  filter: AllRecordKind | 'all';
  onChangeFilter: (f: AllRecordKind | 'all') => void;
  onShowToast: (m: string) => void;
}) {
  const s = useStore();
  const removeRecord = useStore((st) => st.removeRecord);

  // 全部时间线(按类型过滤)
  const all = buildTimeline({
    feedings: s.feedings,
    sleeps: s.sleeps,
    diapers: s.diapers,
    measures: s.measures,
    diaries: s.diaries,
    milestones: s.milestones,
  });
  const filtered = props.filter === 'all' ? all : all.filter((it) => it.kind === props.filter);
  const groups = groupByDay(filtered);

  function handleDelete(item: { kind: AllRecordKind; key: string; main: string }) {
    if (window.confirm(`确认删除这条记录吗?\n${item.main}`)) {
      removeRecord(item.kind, item.key);
      props.onShowToast('已删除 🗑');
    }
  }

  return (
    <div className="h-full overflow-y-auto bg-cream px-3 pt-3 pb-6">
      {/* 标题 */}
      <div className="flex items-center gap-2 mb-3">
        <h1 className="text-lg font-bold text-warmText">🕘 全部记录</h1>
        <span className="text-xs text-warmTextSoft">{filtered.length} 条</span>
      </div>

      {/* 类型筛选 chips(自动换行,7项全部完整露出;小屏不截断) */}
      <div className="flex flex-wrap gap-2 pb-2 mb-1">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => props.onChangeFilter(f.key)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-[13px] transition-colors ${
              props.filter === f.key
                ? 'bg-[#FF9E7A] text-white font-medium shadow'
                : 'bg-white/80 text-warmTextSoft border border-[#F2E3D3]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* 列表 / 空状态 */}
      {groups.length === 0 ? (
        <div className="py-16 text-center text-sm text-warmTextSoft">
          {props.filter === 'all' ? (
            <>还没有任何记录 · 去 <b className="text-warmOrange">房间</b> 点 3D 里的物体开始吧</>
          ) : (
            '这个类型还没有记录'
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {groups.map((g) => (
            <div key={g.label}>
              {/* 日期标题 */}
              <div className="flex items-center gap-2 mb-2 px-1">
                <span className="text-xs font-bold text-[#B08A5A]">{g.label}</span>
                <span className="text-[10px] text-warmTextSoft">共 {g.items.length} 条</span>
                <div className="flex-1 h-px bg-[#F0E2D2]" />
              </div>
              {/* 记录条目 */}
              <ul className="space-y-2">
                {g.items.map((it) => (
                  <li
                    key={it.key}
                    className="flex items-center justify-between gap-2 rounded-xl bg-white/85 px-3 py-2.5 border border-[#F5E6D8]"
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
                      onClick={() => handleDelete(it)}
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
    </div>
  );
}