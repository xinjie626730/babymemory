// ============================================================
// forms/MeasureFormPanel.tsx — 身高体重头围记录表单(身高尺)
// 指标(体重/身高/头围)+ 数值 + 时间 + 备注;带最近值对比
// ============================================================
import { useState } from 'react';
import dayjs from 'dayjs';
import { useStore } from '../../store/useStore';
import { MEASURE_LABEL } from '../../utils/storage';
import type { MeasureMetric } from '../../types';
import { PanelShell, Field, inputCls, ErrorBox, SaveBtn } from './SleepFormPanel';

const METRICS: MeasureMetric[] = ['weight', 'length', 'head'];
// 各指标的范围与步进
const METRIC_CFG: Record<MeasureMetric, { min: number; max: number; step: number; ph: string }> = {
  weight: { min: 0.5, max: 30, step: 0.05, ph: '如 4.2' },
  length: { min: 30, max: 120, step: 0.1, ph: '如 52.5' },
  head: { min: 25, max: 60, step: 0.1, ph: '如 35.0' },
};

export function MeasureFormPanel() {
  const { closePanel, addMeasure, triggerCelebrate, measures } = useStore((s) => ({
    closePanel: s.closePanel,
    addMeasure: s.addMeasure,
    triggerCelebrate: s.triggerCelebrate,
    measures: s.measures,
  }));

  const [metric, setMetric] = useState<MeasureMetric>('weight');
  const [value, setValue] = useState('');
  const [timeStr, setTimeStr] = useState(dayjs().format('YYYY-MM-DDTHH:mm'));
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  // 最近一次同指标记录(展示对比)
  const lastSame = measures.find((m) => m.metric === metric);
  const cfg = METRIC_CFG[metric];

  function handleSave() {
    const v = parseFloat(value);
    if (!value || Number.isNaN(v)) { setError('请填写数值'); return; }
    if (v < cfg.min || v > cfg.max) { setError(`${MEASURE_LABEL[metric]} 范围 ${cfg.min}~${cfg.max}`); return; }
    if (!timeStr) { setError('请填写时间'); return; }
    const ts = dayjs(timeStr).valueOf();
    if (Number.isNaN(ts)) { setError('时间格式不正确'); return; }

    addMeasure({ metric, value: v, timestamp: ts, note: note.trim() || undefined });
    triggerCelebrate();
    closePanel();
  }

  return (
    <PanelShell title="📏 身高体重" onClose={closePanel}>
      {/* 指标 */}
      <Field label="测量指标">
        <div className="flex gap-2">
          {METRICS.map((m) => (
            <button
              key={m}
              onClick={() => setMetric(m)}
              className={`flex-1 rounded-xl py-2.5 text-sm transition-colors ${
                metric === m ? 'bg-[#9CD1B6] text-white font-medium shadow' : 'bg-[#F6E6DC] text-warmTextSoft'
              }`}
            >
              {MEASURE_LABEL[m]}
            </button>
          ))}
        </div>
      </Field>

      {/* 最近值提示 */}
      {lastSame && (
        <div className="rounded-xl bg-[#F0FAF4] text-[#3E8C64] px-3 py-2 text-xs mb-3">
          📌 上次 {MEASURE_LABEL[metric]}:{lastSame.value}({dayjs(lastSame.timestamp).format('MM月DD日')})
        </div>
      )}

      {/* 数值 */}
      <Field label={`${MEASURE_LABEL[metric]} 数值`}>
        <input
          type="number"
          min={cfg.min}
          max={cfg.max}
          step={cfg.step}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={cfg.ph}
          className={inputCls}
        />
      </Field>

      {/* 时间 */}
      <Field label="测量时间">
        <input type="datetime-local" value={timeStr} onChange={(e) => setTimeStr(e.target.value)} className={inputCls} />
      </Field>

      {/* 备注 */}
      <Field label="备注(可选)">
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          placeholder="例如:社区医院体检量的"
          className={inputCls + ' resize-none'}
        />
      </Field>

      {error && <ErrorBox text={error} />}
      <SaveBtn onClick={handleSave} label="保存测量" />
    </PanelShell>
  );
}