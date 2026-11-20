// ============================================================
// scene/MilkBottle.tsx — 奶瓶(diorama 版)
// capsuleGeometry 胶囊体 + LatheGeometry 车削瓶身(toon 卡通质感)
// 拖拽≠点击判定、hover 放大、保存后弹跳 + 粒子
// ============================================================
import { useRef, useState, useEffect, useCallback } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles, Float } from '@react-three/drei';
import type { Group } from 'three';
import * as THREE from 'three';
import { useStore } from '../../store/useStore';
import { useSceneInteraction } from '../../hooks/useSceneInteraction';
import { toonMat, P } from './toon';

interface MilkBottleProps {
  position?: [number, number, number];
  onClick: () => void;
}

const BOUNCE_AMPLITUDE = 0.5;
const BOUNCE_DURATION = 1.4;

// Lathe 车削奶瓶剖面(圆润水滴形瓶身)
function bottleProfile(): THREE.Vector2[] {
  const pts: Array<[number, number]> = [
    [0.001, -0.75], [0.3, -0.72], [0.44, -0.6], [0.48, -0.3],
    [0.48, 0.1], [0.44, 0.34], [0.3, 0.5], [0.22, 0.62],
    [0.2, 0.72], [0.24, 0.78], [0.26, 0.8],
  ];
  return pts.map(([r, y]) => new THREE.Vector2(r, y));
}

export function MilkBottle({ position = [0, 0, 0], onClick }: MilkBottleProps) {
  const groupRef = useRef<Group>(null);
  const [hovered, setHovered] = useState(false);
  const scaleSmooth = useRef(1);

  // 拖拽 vs 点击判定
  const { onPointerDown, handleTap } = useSceneInteraction();
  const handleBottleTap = useCallback(
    (nativeEvent: PointerEvent) => {
      if (handleTap(true, nativeEvent.clientX, nativeEvent.clientY)) onClick();
    },
    [handleTap, onClick]
  );

  // 保存成功特效
  const celebrateTick = useStore((s) => s.celebrateTick);
  const [bounceStart, setBounceStart] = useState(-99);
  const [showParticles, setShowParticles] = useState(false);
  useEffect(() => {
    if (celebrateTick > 0) {
      setBounceStart(performance.now() / 1000);
      setShowParticles(true);
      const t = setTimeout(() => setShowParticles(false), 1000);
      return () => clearTimeout(t);
    }
  }, [celebrateTick]);

  // 平滑缩放 + 弹跳
  useFrame(() => {
    const g = groupRef.current;
    if (!g) return;
    const target = hovered ? 1.14 : 1;
    scaleSmooth.current += (target - scaleSmooth.current) * 0.16;
    const el = performance.now() / 1000 - bounceStart;
    let bounceY = 0;
    if (el >= 0 && el < BOUNCE_DURATION) {
      const k = el / BOUNCE_DURATION;
      bounceY = BOUNCE_AMPLITUDE * Math.sin(k * Math.PI * 4) * (1 - k);
    }
    g.scale.setScalar(scaleSmooth.current);
    g.position.y = bounceY;
  });

  return (
    <group position={position}>
      {/* Float:整体轻柔上下浮动(drei,参考 island 项目的 Float 组件) */}
      <Float speed={2} rotationIntensity={0.12} floatIntensity={0.55} floatingRange={[-0.15, 0.15]}>
        <group ref={groupRef}>
          {/* 瓶身(Lathe 车削一体瓶,玻璃半透) */}
          <mesh castShadow>
            <latheGeometry args={[bottleProfile(), 32]} />
            <meshPhysicalMaterial
              color="#EAF6F2"
              transparent
              opacity={0.45}
              roughness={0.1}
              metalness={0}
              clearcoat={1}
              clearcoatRoughness={0.15}
            />
          </mesh>
          {/* 奶液(瓶内奶白色,不满瓶) */}
          <mesh position={[0, -0.18, 0]}>
            <cylinderGeometry args={[0.42, 0.38, 0.75, 24]} />
            <primitive object={toonMat(P.milk)} attach="material" />
          </mesh>
          {/* 奶液顶面 */}
          <mesh position={[0, 0.19, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.42, 24]} />
            <primitive object={toonMat(P.milk)} attach="material" />
          </mesh>

          {/* 刻度环 x2(瓶身,暖粉) */}
          {[0.0, 0.22].map(y => (
            <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.485, 0.02, 8, 28]} />
              <primitive object={toonMat(P.nipple)} attach="material" />
            </mesh>
          ))}

          {/* 瓶盖环(薄荷绿) */}
          <mesh position={[0, 0.8, 0]}>
            <cylinderGeometry args={[0.27, 0.24, 0.16, 20]} />
            <primitive object={toonMat(P.cap)} attach="material" />
          </mesh>
          {/* 奶嘴(胶囊,蜜桃粉) */}
          <mesh position={[0, 1.02, 0]} castShadow>
            <capsuleGeometry args={[0.16, 0.14, 6, 14]} />
            <primitive object={toonMat(P.nipple)} attach="material" />
          </mesh>
          <mesh position={[0, 1.18, 0]}>
            <sphereGeometry args={[0.06, 12, 10]} />
            <primitive object={toonMat(P.nipple)} attach="material" />
          </mesh>

          {/* 保存成功粒子 */}
          {showParticles && (
            <Sparkles count={30} scale={[1.8, 2, 1.8]} size={4} speed={0.6} color="#FFC9A0" position={[0, 0.6, 0]} />
          )}
        </group>
      </Float>

      {/* 交互热区(不可见,包住整瓶) */}
      <mesh
        position={[0, 0.15, 0]}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
        onPointerOut={() => setHovered(false)}
        onPointerDown={(e) => { e.stopPropagation(); onPointerDown({ nativeEvent: e.nativeEvent as PointerEvent }); }}
        onPointerUp={(e) => { e.stopPropagation(); handleBottleTap(e.nativeEvent as PointerEvent); }}
      >
        <cylinderGeometry args={[0.62, 0.62, 1.9, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}