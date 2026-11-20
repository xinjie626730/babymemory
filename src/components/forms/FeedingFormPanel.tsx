// ============================================================
// forms/FeedingFormPanel.tsx — ★喝奶记录表单
// 字段:时间(默认当前,dayjs)、喂养方式(亲喂/瓶喂母乳/配方奶)、
// 奶量 ml(必填>0)、时长(可选)、备注、标签(可选)。
// 桌面端右侧抽屉,移动端底部弹层。校验失败阻止保存并显示错误。
// ============================================================
import { useState } from 'react';
import dayjs from 'dayjs';
import type { FeedingMethod } from '../../types';
import { useStore } from '../../store/useStore';
import { FEED_TAG_OPTIONS, METHOD_LABEL } from '../../utils/storage';

// datetime-local 需要 "YYYY-MM-DDTHH:mm"
const nowLocal = () => dayjs().format('YYYY-MM-DDTHH:mm');

const METHOD_KEYS: FeedingMethod[] = ['breast', 'bottle_breast', 'formula'];

export function FeedingFormPanel() {
  const { closePanel, addFeeding, triggerCelebrate } = useStore((s) => ({
    closePanel: s.closePanel,
    addFeeding: s.addFeeding,
    triggerCelebrate: s.triggerCelebrate,
  }));

  // ----- 表单状态 -----
  const [timeStr, setTimeStr] = useState(nowLocal());
  const [method, setMethod] = useState<FeedingMethod>('breast');
  const [amount, setAmount] = useState('');
  const [duration, setDuration] = useState('');
  const [note, setNote] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  // 奶量字段在「亲喂」时不强制(亲喂通常不计奶量),但仍提示
  const isBreast = method === 'breast';

  function toggleTag(t: string) {
    setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  }

  function handleSave() {
    // ---- 校验 ----
    if (!timeStr) {
      setError('请填写喂养时间');
      return;
    }
    const ts = dayjs(timeStr).valueOf();
    if (Number.isNaN(ts)) {
      setError('喂养时间格式不正确');
      return;
    }
    const amountMl = parseFloat(amount);
    if (!isBreast && (!amount || Number.isNaN(amountMl) || amountMl <= 0)) {
      setError('请填写大于 0 的奶量(ml)');
      return;
    }
    // 配方奶/瓶喂母乳必须有奶量
    if (isBreast) {
      // 亲喂可没奶量,内部记 0,前端提示影响统计
    }
    const durationMin = duration ? parseInt(duration, 10) : undefined;
    if (duration && (!Number.isFinite(durationMin) || (durationMin as number) < 0)) {
      setError('喂养时长需为非负整数');
      return;
    }

    // ---- 保存 ----
    addFeeding({
      method,
      amountMl: isBreast ? 0 : amountMl,
      durationMin,
      timestamp: ts,
      note: note.trim() || undefined,
      tags: tags.length ? tags : undefined,
    });
    // 触发奶瓶弹跳 + 粒子
    triggerCelebrate();
    // 关闭面板
    closePanel();
  }

  return (
    // 移动端:底部弹层;桌面(md+):右侧抽屉
    <div className="fixed z-40 inset-0 flex items-end justify-center md:items-stretch md:justify-end">
      {/* 遮罩 */}
      <div className="absolute inset-0 bg-black/25 backdrop-blur-[2px]" onClick={closePanel} />

      {/* 面板本体 */}
      <div className="relative w-full md:w-[400px] max-h-[88vh] md:max-h-full overflow-y-auto rounded-t-3xl md:rounded-none bg-white md:bg-cream shadow-soft animate-float-in p-5 pb-[calc(20px+env(safe-area-inset-bottom))]">
        {/* 头部 */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-warmText">🍼 喝奶记录</h2>
          <button
            onClick={closePanel}
            className="w-8 h-8 rounded-full bg-[#F6E6DC] text-warmTextSoft hover:bg-[#EED8C8]"
          >
            ✕
          </button>
        </div>

        {/* 喂养时间 */}
        <label className="block text-xs text-warmTextSoft mb-1">喂养时间</label>
        <input
          type="datetime-local"
          value={timeStr}
          onChange={(e) => setTimeStr(e.target.value)}
          className="w-full rounded-xl border border-[#EBD8C8] bg-white px-3 py-2.5 text-sm outline-none focus:border-warmOrange text-warmText mb-3"
        />

        {/* 喂养方式(seg 单选) */}
        <div className="text-xs text-warmTextSoft mb-1.5">喂养方式</div>
        <div className="flex gap-2 mb-3">
          {METHOD_KEYS.map((m) => (
            <button
              key={m}
              onClick={() => setMethod(m)}
              className={`flex-1 rounded-xl py-2 text-sm transition-colors ${
                method === m
                  ? 'bg-warmOrange text-white shadow'
                  : 'bg-[#F6E6DC] text-warmTextSoft'
              }`}
            >
              {METHOD_LABEL[m]}
            </button>
          ))}
        </div>

        {/* 奶量 ml(亲喂时为可选提示) */}
        <label className="block text-xs text-warmTextSoft mb-1">
          奶量 (ml){isBreast ? ' · 亲喂可不填' : ' *'}
        </label>
        <input
          type="number"
          min="0"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder={isBreast ? '如 90(留空表示不计)' : '如 90'}
          className="w-full rounded-xl border border-[#EBD8C8] bg-white px-3 py-2.5 text-sm outline-none focus:border-warmOrange text-warmText mb-3"
        />

        {/* 喂养时长(可选) */}
        <label className="block text-xs text-warmTextSoft mb-1">喂养时长 (分钟,可选)</label>
        <input
          type="number"
          min="0"
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
          placeholder="如 15"
          className="w-full rounded-xl border border-[#EBD8C8] bg-white px-3 py-2.5 text-sm outline-none focus:border-warmOrange text-warmText mb-3"
        />

        {/* 备注(可选) */}
        <label className="block text-xs text-warmTextSoft mb-1">备注(可选)</label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          placeholder="例如:喂完拍了嗝,比较安静"
          className="w-full rounded-xl border border-[#EBD8C8] bg-white px-3 py-2.5 text-sm outline-none focus:border-warmOrange text-warmText mb-3 resize-none"
        />

        {/* 标签(可选 chips) */}
        <div className="text-xs text-warmTextSoft mb-1.5">标签(可选)</div>
        <div className="flex flex-wrap gap-2 mb-4">
          {FEED_TAG_OPTIONS.map((t) => (
            <button
              key={t}
              onClick={() => toggleTag(t)}
              className={`rounded-full px-3 py-1 text-xs transition-colors ${
                tags.includes(t)
                  ? 'bg-milkpink text-[#B06090] font-medium'
                  : 'bg-[#F6E6DC] text-warmTextSoft'
              }`}
            >
              #{t}
            </button>
          ))}
        </div>

        {/* 错误提示 */}
        {error && (
          <div className="rounded-xl bg-red-50 text-red-500 px-3 py-2 text-sm mb-3">
            ⚠ {error}
          </div>
        )}

        {/* 保存 */}
        <button
          onClick={handleSave}
          className="w-full rounded-xl bg-warmOrange py-3 text-white font-semibold shadow-lg active:scale-[0.98] transition-transform"
        >
          保存记录
        </button>
      </div>
    </div>
  );
}