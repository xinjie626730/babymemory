// ============================================================
// hooks/useSceneInteraction.ts — 区分「拖拽旋转」与「点击物体」
// OrbitControls 处理旋转缩放;这里在 pointerdown 记录起点,
// pointerup 时位移 < 阈值且时间 < 阈值 → 判定为「点击」。
// 返回 handleTap(tap:boolean, clientX, clientY):若判定为点击则回调。
// ============================================================
import { useRef, useCallback } from 'react';

// 点击判定阈值
const MOVE_THRESHOLD_PX = 6; // 位移 < 6px
const TIME_THRESHOLD_MS = 400; // 时长 < 400ms

export function useSceneInteraction() {
  // pointerdown 的起点位置与时间
  const downRef = useRef<{ x: number; y: number; t: number } | null>(null);

  // pointerdown:记录起点(供后续点击判定)
  const onPointerDown = useCallback((e: { nativeEvent?: PointerEvent }) => {
    const n = e.nativeEvent;
    if (n) {
      downRef.current = { x: n.clientX, y: n.clientY, t: Date.now() };
    }
  }, []);

  // pointerup:判定是否为「点击」(位移小 + 时间短)
  // 调用方传入是否点中了目标物体 + 鼠标位置;返回是否算一次点击
  const handleTap = useCallback((tappedAny: boolean, clientX: number, clientY: number): boolean => {
    const down = downRef.current;
    const dist = down ? Math.hypot(clientX - down.x, clientY - down.y) : 9999;
    const dt = down ? Date.now() - down.t : 9999;
    // 位移小 + 时间短 + 确实点中目标 → 视为点击
    if (tappedAny && dist <= MOVE_THRESHOLD_PX && dt <= TIME_THRESHOLD_MS) {
      return true;
    }
    return false;
  }, []);

  return { onPointerDown, handleTap };
}