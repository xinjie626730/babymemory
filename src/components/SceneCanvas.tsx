// ============================================================
// SceneCanvas.tsx — R3F Canvas 根组件 (v2 增强版)
// 后期处理(Bloom+Vignette) + 软阴影 + 移动端降载 + 体积光
// ============================================================
import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, AdaptiveDpr } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, ToneMapping } from '@react-three/postprocessing';
import { BabyRoomScene } from './scene/BabyRoomScene';
import { useStore } from '../store/useStore';

// 移动端判定(触屏设备)
const isMobile =
  typeof window !== 'undefined' &&
  ('ontouchstart' in window || navigator.maxTouchPoints > 0);

export default function SceneCanvas() {
  const openPanel = useStore((s) => s.openPanel);

  return (
    <Canvas
      className="!touch-none"
      dpr={isMobile ? [1, 1.5] : [1, 2]}
      shadows={isMobile ? false : true}
      camera={{ position: [7.5, 6.2, 9.5], fov: 40, near: 0.1, far: 120 }}
      gl={{ antialias: !isMobile, alpha: false, powerPreference: 'default' }}
    >
      {/* 暖奶油背景 + 轻雾(纵深感) */}
      <color attach="background" args={['#FFEFD9']} />
      <fog attach="fog" args={['#FFEFD9', 24, 60]} />

      <Suspense fallback={null}>
        <BabyRoomScene onTapObject={openPanel} />
      </Suspense>

      {/* 轨道控制:旋转/缩放限位,防穿地/穿墙 */}
      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        minPolarAngle={0.6}
        maxPolarAngle={Math.PI / 2.12}
        minDistance={6}
        maxDistance={20}
        target={[0, 2.2, -0.6]}
      />

      {/* ===== 后期处理效果 ===== */}
      {!isMobile && (
        <EffectComposer>
          {/* Bloom 发光效果（让亮部发光） */}
          <Bloom
            intensity={0.6}
            luminanceThreshold={0.8}
            luminanceSmoothing={0.2}
            mipmapBlur={true}
          />
          {/* 色调映射（更电影感） */}
          <ToneMapping />
          {/* 暗角效果（聚焦中心） */}
          <Vignette eskil={false} offset={0.3} darkness={0.7} />
        </EffectComposer>
      )}

      {/* 移动端自适应降载 */}
      <AdaptiveDpr pixelated />
    </Canvas>
  );
}