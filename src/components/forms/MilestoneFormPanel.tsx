// ============================================================
// forms/MilestoneFormPanel.tsx — 里程碑表单(成长树)
// 标题(预设常见里程碑)+ 日期 + 备注
// ============================================================
import { useState } from 'react';
import dayjs from 'dayjs';
import { useStore } from '../../store/useStore';
import { PanelShell, Field, inputCls, ErrorBox, SaveBtn } from './SleepFormPanel';

// 常见里程碑预设:[emoji, 名称]
const PRESETS: Array<[string, string]> = [
  ['🍼', '第一次喝奶'], ['😀', '第一次笑'], ['🤸', '第一次翻身'], ['🍡', '会抓东西'],
  ['🦷', '长第一颗牙'], ['🧍', '坐稳了'], ['🪜', '学会爬行'], ['👣', '第一次站'],
  ['👋', '第一次叫爸爸妈妈'], ['🎂', '第一个生日'],
];

export function MilestoneFormPanel() {
  const { closePanel, addMilestone, triggerCelebrate } = useStore((s) => ({
    closePanel: s.closePanel,
    addMilestone: s.addMilestone,
    triggerCelebrate: s.triggerCelebrate,
  }));

  const [title, setTitle] = useState('');
  const [dateStr, setDateStr] = useState(dayjs().format('YYYY-MM-DD'));
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleSave() {
    if (!title.trim()) { setError('请填写或选择一个里程碑'); return; }
    if (!dateStr) { setError('请选择日期'); return; }
    // 日期字符串 YYYY-MM-DD 校验
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) { setError('日期格式不正确'); return; }

    addMilestone({ title: title.trim(), date: dateStr, note: note.trim() || undefined });
    triggerCelebrate();
    closePanel();
  }

  return (
    <PanelShell title="🌳 成长里程碑" onClose={closePanel}>
      {/* 快捷预设 */}
      <Field label="点选常见里程碑">
        <div className="flex flex-wrap gap-2">
          {PRESETS.map(([em, label]) => (
            <button
              key={label}
              onClick={() => setTitle(label)}
              className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                title === label ? 'bg-[#C8EFD4] text-[#2E7C50] font-medium' : 'bg-[#F0FAF4] text-[#4E8C6C]'
              }`}
            >
              {em} {label}
            </button>
          ))}
        </div>
      </Field>

      {/* 标题(可改) */}
      <Field label="里程碑名称">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="例如:第一次翻身"
          className={inputCls}
        />
      </Field>

      {/* 日期 */}
      <Field label="日期">
        <input type="date" value={dateStr} onChange={(e) => setDateStr(e.target.value)} className={inputCls} />
      </Field>

      {/* 备注 */}
      <Field label="备注(可选)">
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          placeholder="例如:在游戏垫上自己翻过来的"
          className={inputCls + ' resize-none'}
        />
      </Field>

      {error && <ErrorBox text={error} />}
      <SaveBtn onClick={handleSave} label="记录这个瞬间" />
    </PanelShell>
  );
}