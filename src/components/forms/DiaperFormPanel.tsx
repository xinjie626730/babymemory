// ============================================================
// forms/DiaperFormPanel.tsx — 尿布记录表单(尿布台)
// 类型(嘘嘘/便便/都有)、便便颜色、时间、备注
// ============================================================
import { useState } from 'react';
import dayjs from 'dayjs';
import { useStore } from '../../store/useStore';
import { DIAPER_KIND_LABEL, POOP_COLOR_OPTIONS } from '../../utils/storage';
import type { DiaperKind } from '../../types';
import { PanelShell, Field, inputCls, ErrorBox, SaveBtn } from './SleepFormPanel';

const KINDS: DiaperKind[] = ['pee', 'poop', 'both'];

export function DiaperFormPanel() {
  const { closePanel, addDiaper, triggerCelebrate } = useStore((s) => ({
    closePanel: s.closePanel,
    addDiaper: s.addDiaper,
    triggerCelebrate: s.triggerCelebrate,
  }));

  const [timeStr, setTimeStr] = useState(dayjs().format('YYYY-MM-DDTHH:mm'));
  const [kind, setKind] = useState<DiaperKind>('pee');
  const [color, setColor] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  const needPoop = kind === 'poop' || kind === 'both';

  function handleSave() {
    if (!timeStr) { setError('请填写时间'); return; }
    const ts = dayjs(timeStr).valueOf();
    if (Number.isNaN(ts)) { setError('时间格式不正确'); return; }
    if (needPoop && !color) { setError('请选择便便颜色'); return; }

    addDiaper({
      kind,
      color: needPoop ? (color as string) : undefined,
      timestamp: ts,
      note: note.trim() || undefined,
    });
    triggerCelebrate();
    closePanel();
  }

  return (
    <PanelShell title="🧻 尿布记录" onClose={closePanel}>
      {/* 类型 */}
      <Field label="尿布情况">
        <div className="flex gap-2">
          {KINDS.map((k) => (
            <button
              key={k}
              onClick={() => setKind(k)}
              className={`flex-1 rounded-xl py-2.5 text-sm transition-colors ${
                kind === k ? 'bg-[#FFD98E] text-[#8A6420] font-medium shadow' : 'bg-[#F6E6DC] text-warmTextSoft'
              }`}
            >
              {DIAPER_KIND_LABEL[k]}
            </button>
          ))}
        </div>
      </Field>

      {/* 便便颜色(仅便便/都有) */}
      {needPoop && (
        <Field label="便便颜色">
          <div className="flex flex-wrap gap-2">
            {POOP_COLOR_OPTIONS.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={`rounded-full px-3.5 py-1.5 text-xs transition-colors ${
                  color === c ? 'bg-[#FFD9E3] text-[#B06088] font-medium' : 'bg-[#F6E6DC] text-warmTextSoft'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </Field>
      )}

      {/* 时间 */}
      <Field label="时间">
        <input type="datetime-local" value={timeStr} onChange={(e) => setTimeStr(e.target.value)} className={inputCls} />
      </Field>

      {/* 备注 */}
      <Field label="备注(可选)">
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          placeholder="例如:红屁屁擦了护臀膏"
          className={inputCls + ' resize-none'}
        />
      </Field>

      {error && <ErrorBox text={error} />}
      <SaveBtn onClick={handleSave} label="保存尿布记录" />
    </PanelShell>
  );
}