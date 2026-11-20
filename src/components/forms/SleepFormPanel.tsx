// ============================================================
// forms/SleepFormPanel.tsx — 睡眠记录表单(月亮)
// 入睡/醒来时间、时长(自动算或手填)、质量、标签、备注
// ============================================================
import { useState } from 'react';
import dayjs from 'dayjs';
import { useStore } from '../../store/useStore';
import { SLEEP_TAG_OPTIONS, SLEEP_QUALITY_LABEL } from '../../utils/storage';
import type { SleepQuality } from '../../types';

const nowLocal = () => dayjs().format('YYYY-MM-DDTHH:mm');
const QUALITIES: SleepQuality[] = ['good', 'ok', 'restless'];

export function SleepFormPanel() {
  const { closePanel, addSleep, triggerCelebrate } = useStore((s) => ({
    closePanel: s.closePanel,
    addSleep: s.addSleep,
    triggerCelebrate: s.triggerCelebrate,
  }));

  // 默认:一小时前入睡,现在醒
  const [startStr, setStartStr] = useState(dayjs().subtract(1, 'hour').format('YYYY-MM-DDTHH:mm'));
  const [endStr, setEndStr] = useState(nowLocal());
  const [ongoing, setOngoing] = useState(false); // 还在睡
  const [quality, setQuality] = useState<SleepQuality>('good');
  const [tags, setTags] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  function toggleTag(t: string) {
    setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  }

  function handleSave() {
    if (!startStr) { setError('请填写入睡时间'); return; }
    const startTs = dayjs(startStr).valueOf();
    if (Number.isNaN(startTs)) { setError('入睡时间格式不正确'); return; }
    const endTs = ongoing ? undefined : (endStr ? dayjs(endStr).valueOf() : undefined);
    if (!ongoing && endTs && endTs <= startTs) { setError('醒来时间需晚于入睡时间'); return; }

    const durationMin = ongoing
      ? undefined
      : endTs
        ? Math.round((endTs - startTs) / 60000)
        : undefined;

    addSleep({ startTs, endTs, durationMin, quality, note: note.trim() || undefined, tags: tags.length ? tags : undefined });
    triggerCelebrate();
    closePanel();
  }

  return (
    <PanelShell title="🌙 睡眠记录" onClose={closePanel}>
      {/* 入睡时间 */}
      <Field label="入睡时间">
        <input
          type="datetime-local"
          value={startStr}
          onChange={(e) => setStartStr(e.target.value)}
          className={inputCls}
        />
      </Field>

      {/* 还在睡 */}
      <label className="flex items-center gap-2 mb-3 text-sm text-warmText cursor-pointer">
        <input type="checkbox" checked={ongoing} onChange={(e) => setOngoing(e.target.checked)} className="w-4 h-4 accent-[#FF9E7A]" />
        宝宝还在睡(不填醒来时间)
      </label>

      {/* 醒来时间 */}
      {!ongoing && (
        <Field label="醒来时间">
          <input
            type="datetime-local"
            value={endStr}
            onChange={(e) => setEndStr(e.target.value)}
            className={inputCls}
          />
        </Field>
      )}

      {/* 睡眠质量 */}
      <Field label="睡眠质量">
        <div className="flex gap-2">
          {QUALITIES.map((q) => (
            <button
              key={q}
              onClick={() => setQuality(q)}
              className={`flex-1 rounded-xl py-2 text-sm transition-colors ${
                quality === q ? 'bg-[#A3CDF5] text-white font-medium shadow' : 'bg-[#F6E6DC] text-warmTextSoft'
              }`}
            >
              {SLEEP_QUALITY_LABEL[q]}
            </button>
          ))}
        </div>
      </Field>

      {/* 标签 */}
      <Field label="标签(可选)">
        <div className="flex flex-wrap gap-2">
          {SLEEP_TAG_OPTIONS.map((t) => (
            <button
              key={t}
              onClick={() => toggleTag(t)}
              className={`rounded-full px-3 py-1 text-xs transition-colors ${
                tags.includes(t) ? 'bg-[#BFE3F5] text-[#3E7C96] font-medium' : 'bg-[#F6E6DC] text-warmTextSoft'
              }`}
            >
              #{t}
            </button>
          ))}
        </div>
      </Field>

      {/* 备注 */}
      <Field label="备注(可选)">
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          placeholder="例如:放床上拍了两下就睡了"
          className={inputCls + ' resize-none'}
        />
      </Field>

      {error && <ErrorBox text={error} />}

      <SaveBtn onClick={handleSave} label="保存睡眠" />
    </PanelShell>
  );
}

// ---------- 共用小组件(表单壳/字段/错误/保存) ----------
export function PanelShell(props: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed z-40 inset-0 flex items-end justify-center md:items-stretch md:justify-end">
      <div className="absolute inset-0 bg-black/25 backdrop-blur-[2px]" onClick={props.onClose} />
      <div className="relative w-full md:w-[400px] max-h-[88vh] md:max-h-full overflow-y-auto rounded-t-3xl md:rounded-none bg-white md:bg-cream shadow-soft animate-float-in p-5 pb-[calc(20px+env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-warmText">{props.title}</h2>
          <button onClick={props.onClose} className="w-8 h-8 rounded-full bg-[#F6E6DC] text-warmTextSoft hover:bg-[#EED8C8]">✕</button>
        </div>
        {props.children}
      </div>
    </div>
  );
}

export function Field(props: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-3">
      <div className="text-xs text-warmTextSoft mb-1">{props.label}</div>
      {props.children}
    </div>
  );
}

export const inputCls =
  'w-full rounded-xl border border-[#EBD8C8] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#FF9E7A] text-warmText';

export function ErrorBox(props: { text: string }) {
  return (
    <div className="rounded-xl bg-red-50 text-red-500 px-3 py-2 text-sm mb-3">⚠ {props.text}</div>
  );
}

export function SaveBtn(props: { onClick: () => void; label: string }) {
  return (
    <button
      onClick={props.onClick}
      className="w-full rounded-xl bg-[#FF9E7A] py-3 text-white font-semibold shadow-lg active:scale-[0.98] transition-transform"
    >
      {props.label}
    </button>
  );
}