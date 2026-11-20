// ============================================================
// pages/MePage.tsx — 「我的」页
// 宝宝资料卡(编辑弹窗复用 BabySetupPanel)+ 数据导出/导入 + 使用说明
// ============================================================
import { useRef } from 'react';
import dayjs from 'dayjs';
import { useStore } from '../../store/useStore';

export function MePage(props: {
  onEditBaby: () => void;
  onShowToast: (m: string) => void;
}) {
  const baby = useStore((s) => s.baby);
  const feedings = useStore((s) => s.feedings);
  const sleeps = useStore((s) => s.sleeps);
  const diapers = useStore((s) => s.diapers);
  const measures = useStore((s) => s.measures);
  const diaries = useStore((s) => s.diaries);
  const milestones = useStore((s) => s.milestones);
  const exportJSON = useStore((s) => s.exportJSON);
  const importJSON = useStore((s) => s.importJSON);

  const fileRef = useRef<HTMLInputElement>(null);

  // 月龄(出生至今)
  const ageText = baby?.birthday
    ? (() => {
        const days = Math.max(0, Math.floor((Date.now() - dayjs(baby.birthday).valueOf()) / 86400000));
        if (days < 31) return `${days} 天大`;
        const months = Math.floor(days / 30.4375);
        return `${months} 个月${days % 30 ? ' + ' + (days % 30) + ' 天' : ''}`;
      })()
    : '未设置';

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const res = await importJSON(f);
    props.onShowToast(res.ok ? `已导入 ${res.count} 条记录 🎉` : `导入失败:${res.error ?? ''}`);
    e.target.value = '';
  }

  // 统计卡片
  const summary = [
    { icon: '🍼', label: '喂养', n: feedings.length },
    { icon: '🌙', label: '睡眠', n: sleeps.length },
    { icon: '🧻', label: '尿布', n: diapers.length },
    { icon: '📏', label: '测量', n: measures.length },
    { icon: '🖼', label: '日记', n: diaries.length },
    { icon: '🌟', label: '里程碑', n: milestones.length },
  ];

  return (
    <div className="h-full overflow-y-auto bg-cream px-3 pt-3 pb-6">
      <h1 className="text-lg font-bold text-warmText mb-3">⚙️ 我的</h1>

      {/* 宝宝资料卡 */}
      <div className="rounded-2xl bg-white/90 backdrop-blur-sm shadow-soft p-4 mb-3">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{baby.gender === 'girl' ? '👧' : '👶'}</span>
          <div className="flex-1 min-w-0">
            <div className="font-bold text-warmText">{baby.name}</div>
            <div className="text-xs text-warmTextSoft mt-0.5">
              {baby.gender === 'girl' ? '女' : '男'}宝 · {ageText}
            </div>
            <div className="text-[11px] text-warmTextSoft mt-0.5">生日 {baby.birthday}</div>
          </div>
          <button
            onClick={props.onEditBaby}
            className="shrink-0 rounded-xl bg-[#FFE8D6] text-[#D8781A] px-3 py-2 text-sm font-medium active:scale-95 transition-transform"
          >
            ✏️ 编辑
          </button>
        </div>
      </div>

      {/* 全部记录统计 */}
      <div className="text-xs text-warmTextSoft mb-2">记录总量</div>
      <div className="rounded-2xl bg-white/90 backdrop-blur-sm shadow-soft p-4 mb-3">
        <div className="grid grid-cols-3 gap-y-3">
          {summary.map((s) => (
            <div key={s.label} className="flex items-center gap-2">
              <span className="text-lg">{s.icon}</span>
              <div>
                <div className="text-base font-extrabold text-warmText">{s.n}</div>
                <div className="text-[10px] text-warmTextSoft">{s.label}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 数据管理 */}
      <div className="text-xs text-warmTextSoft mb-2">数据管理</div>
      <div className="space-y-2 mb-3">
        <button
          onClick={exportJSON}
          className="w-full flex items-center justify-between rounded-2xl bg-white/85 border border-[#F2E3D3] px-4 py-3 active:scale-[0.98] transition-transform"
        >
          <span className="text-sm text-warmText font-medium">⬇️ 导出数据(JSON 备份)</span>
          <span className="text-xs text-warmTextSoft">下载备份文件</span>
        </button>
        <button
          onClick={() => fileRef.current?.click()}
          className="w-full flex items-center justify-between rounded-2xl bg-white/85 border border-[#F2E3D3] px-4 py-3 active:scale-[0.98] transition-transform"
        >
          <span className="text-sm text-warmText font-medium">⬆️ 导入数据(JSON)</span>
          <span className="text-xs text-warmTextSoft">恢复备份</span>
        </button>
        <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={handleImport} />
      </div>

      {/* 提示 */}
      <div className="rounded-2xl bg-milkyellow/30 border border-[#F0E3B8] p-4 text-[12px] leading-relaxed text-[#8A6B2E]">
        💡 <b>数据仅保存在本机</b>(浏览器 localStorage),不会上传到服务器。
        换手机/清缓存前请先「导出」备份;换设备后「导入」即可恢复全部记录。
      </div>
    </div>
  );
}