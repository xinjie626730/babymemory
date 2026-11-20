// ============================================================
// forms/DiaryFormPanel.tsx — 日记表单(相框)
// 标题 + 心情 + 照片(upload→压缩→base64) + 内容 + 日期
// 照片存 localStorage(dataURL),离线可用
// ============================================================
import { useState, useRef } from 'react';
import dayjs from 'dayjs';
import { useStore } from '../../store/useStore';
import { PanelShell, Field, inputCls, ErrorBox, SaveBtn } from './SleepFormPanel';

const MOODS = ['😊', '😴', '😋', '😢', '🤒', '🎉'] as const;

export function DiaryFormPanel() {
  const { closePanel, addDiary, triggerCelebrate } = useStore((s) => ({
    closePanel: s.closePanel,
    addDiary: s.addDiary,
    triggerCelebrate: s.triggerCelebrate,
  }));

  const [title, setTitle] = useState('');
  const [mood, setMood] = useState<string>('😊');
  const [content, setContent] = useState('');
  const [dateStr, setDateStr] = useState(dayjs().format('YYYY-MM-DDTHH:mm'));
  const [photo, setPhoto] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // 选择图片 → 压缩到最长边 ~720 再转 base64(控制 localStorage 体积)
  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith('image/')) { setError('请选择图片文件'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        // 压缩
        const maxEdge = 720;
        let { width, height } = img;
        if (Math.max(width, height) > maxEdge) {
          const scale = maxEdge / Math.max(width, height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width; canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, width, height);
        setPhoto(canvas.toDataURL('image/jpeg', 0.7));
        setError(null);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(f);
    e.target.value = '';
  }

  function handleSave() {
    if (!title.trim()) { setError('请填写标题'); return; }
    if (!dateStr) { setError('请填写日期'); return; }
    const ts = dayjs(dateStr).valueOf();
    if (Number.isNaN(ts)) { setError('日期格式不正确'); return; }

    addDiary({ title: title.trim(), content: content.trim() || undefined, mood, photo, timestamp: ts });
    triggerCelebrate();
    closePanel();
  }

  return (
    <PanelShell title="🖼 宝宝日记" onClose={closePanel}>
      {/* 标题 */}
      <Field label="标题">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="例如:第一次笑出声"
          className={inputCls}
        />
      </Field>

      {/* 心情 */}
      <Field label="今天的心情">
        <div className="flex gap-2">
          {MOODS.map((m) => (
            <button
              key={m}
              onClick={() => setMood(m)}
              className={`flex-1 rounded-xl py-2 text-2xl transition-all ${
                mood === m ? 'bg-[#FFE9C8] scale-105 shadow' : 'bg-[#F6E6DC] opacity-60'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </Field>

      {/* 照片上传 */}
      <Field label="照片(可选)">
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
        {photo ? (
          <div className="rounded-xl overflow-hidden relative border border-[#F2E3D3]">
            <img src={photo} alt="日记照片" className="w-full max-h-56 object-cover" />
            <button
              onClick={() => setPhoto(undefined)}
              className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 text-white text-xs"
            >
              ✕
            </button>
          </div>
        ) : (
          <button
            onClick={() => fileRef.current?.click()}
            className="w-full rounded-xl border border-dashed border-[#E0C8B0] bg-[#FFF9F2] py-6 text-sm text-warmTextSoft active:scale-[0.98] transition-transform"
          >
            📷 点此添加照片
          </button>
        )}
      </Field>

      {/* 内容 */}
      <Field label="内容(可选)">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={4}
          placeholder="记录今天的小事……"
          className={inputCls + ' resize-none'}
        />
      </Field>

      {/* 日期 */}
      <Field label="日期">
        <input type="datetime-local" value={dateStr} onChange={(e) => setDateStr(e.target.value)} className={inputCls} />
      </Field>

      {error && <ErrorBox text={error} />}
      <SaveBtn onClick={handleSave} label="保存日记" />
    </PanelShell>
  );
}