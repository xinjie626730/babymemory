// ============================================================
// hud/Toast.tsx — 轻提示气泡(自动消失)
// ============================================================
import { useEffect } from 'react';

export function Toast(props: { msg: string; onDone: () => void; toastKey: number }) {
  // 3 秒后自动消失
  useEffect(() => {
    const t = setTimeout(() => props.onDone(), 3000);
    return () => clearTimeout(t);
  }, [props.onDone, props.toastKey]);

  return (
    <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-50 animate-toast-in">
      <div className="rounded-full bg-black/70 text-white text-sm px-4 py-2 shadow-lg backdrop-blur">
        {props.msg}
      </div>
    </div>
  );
}