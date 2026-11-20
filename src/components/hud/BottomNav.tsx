// ============================================================
// hud/BottomNav.tsx — 底部导航(五模块)
// 🏠 房间(3D) / 🕘 记录 / 📊 统计 / 📈 生长 / ⚙️ 我的
// 白底玻璃 + 上边框 + safe-area 底部留白;激活 Tab 粉橙高亮
// ============================================================

export type TabKey = 'room' | 'records' | 'stats' | 'growth' | 'me';

const TABS: Array<{ key: TabKey; icon: string; label: string }> = [
  { key: 'room', icon: '🏠', label: '房间' },
  { key: 'records', icon: '🕘', label: '记录' },
  { key: 'stats', icon: '📊', label: '统计' },
  { key: 'growth', icon: '📈', label: '生长' },
  { key: 'me', icon: '⚙️', label: '我的' },
];

export function BottomNav(props: { tab: TabKey; onChange: (t: TabKey) => void }) {
  return (
    <nav
      className="shrink-0 bg-white/90 backdrop-blur-md border-t border-[#F3E6D8]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="flex">
        {TABS.map((t) => {
          const active = t.key === props.tab;
          return (
            <button
              key={t.key}
              onClick={() => props.onChange(t.key)}
              className="flex-1 flex flex-col items-center gap-0.5 py-2.5 transition-colors"
            >
              <span
                className={`flex items-center justify-center w-9 h-7 rounded-full text-xl transition-all ${
                  active ? 'bg-[#FFE8D6] scale-110' : 'opacity-80'
                }`}
              >
                {t.icon}
              </span>
              <span className={`text-[11px] ${active ? 'text-[#E87A5A] font-semibold' : 'text-warmTextSoft'}`}>
                {t.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}