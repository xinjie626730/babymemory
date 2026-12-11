// ============================================================
// scene/MilkBottle.tsx — 超萌奶瓶 (v2 重制版)
// ============================================================
// 设计亮点:
//   瓶身: 更真实的曲线 + 半透明玻璃 + 内部奶液晃动
//   奶嘴: 卡通造型 + 纹理细节
//   装饰: 可爱瓶套 + 刻度线 + 光晕
//   动画: 悬浮 + 奶液晃动 + 保存庆祝粒子
// ============================================================
import { useRef, useState, useEffect, useCallback } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles, Float } from '@react-three/drei';
import type { Group, Mesh } from 'three';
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

// 更精美的奶瓶剖面（水滴形，上窄下宽，曲线更流畅）
function bottleProfile(): THREE.Vector2[] {
  const pts: Array<[number, number]> = [
    [0.001, -0.8],   // 底部中心
    [0.25, -0.78],   // 底部
    [0.42, -0.7],    // 底部圆润
    [0.5, -0.55],    // 最宽处
    [0.52, -0.3],    // 瓶身主体
    [0.5, 0.0],      // 瓶身主体
    [0.45, 0.25],    // 开始收窄
    [0.38, 0.42],    // 瓶颈过渡
    [0.28, 0.55],    // 瓶颈
    [0.22, 0.65],    // 瓶口
    [0.24, 0.72],    // 瓶口螺纹
    [0.28, 0.78],    // 瓶盖底
  ];
  return pts.map(([r, y]) => new THREE.Vector2(r, y));
}

export function MilkBottle({ position = [0, 0, 0], onClick }: MilkBottleProps) {
  const groupRef = useRef<Group>(null);
  const milkRef = useRef<Mesh>(null);
  const nippleRef = useRef<Group>(null);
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
      const t = setTimeout(() => setShowParticles(false), 1200);
      return () => clearTimeout(t);
    }
  }, [celebrateTick]);

  // 平滑缩放 + 弹跳 + 奶液晃动动画
  useFrame(({ clock }) => {
    const g = groupRef.current;
    if (!g) return;

    const t = clock.getElapsedTime();
    const target = hovered ? 1.15 : 1;
    scaleSmooth.current += (target - scaleSmooth.current) * 0.16;
    const el = performance.now() / 1000 - bounceStart;
    let bounceY = 0;
    if (el >= 0 && el < BOUNCE_DURATION) {
      const k = el / BOUNCE_DURATION;
      bounceY = BOUNCE_AMPLITUDE * Math.sin(k * Math.PI * 4) * (1 - k);
    }
    g.scale.setScalar(scaleSmooth.current);
    g.position.y = bounceY;

    // 奶液晃动（根据瓶身倾斜和弹跳）
    if (milkRef.current) {
      const tiltAngle = Math.sin(t * 1.5) * 0.05 + bounceY * 0.3;
      milkRef.current.rotation.z = tiltAngle;
      milkRef.current.rotation.x = Math.sin(t * 1.2) * 0.03;
    }

    // 奶嘴轻微摆动
    if (nippleRef.current) {
      nippleRef.current.rotation.z = Math.sin(t * 2) * 0.04;
      nippleRef.current.rotation.x = Math.cos(t * 1.7) * 0.03;
    }
  });

  return (
    <group position={position}>
      {/* Float:整体轻柔上下浮动 */}
      <Float speed={2.2} rotationIntensity={0.15} floatIntensity={0.6} floatingRange={[-0.18, 0.18]}>
        <group ref={groupRef}>
          {/* ===== 瓶身（更精美的Lathe车削） ===== */}
          <mesh castShadow>
            <latheGeometry args={[bottleProfile(), 48]} />
            <meshPhysicalMaterial
              color="#E8F5F0"
              transparent
              opacity={0.5}
              roughness={0.05}
              metalness={0}
              clearcoat={1}
              clearcoatRoughness={0.1}
              reflectivity={0.3}
            />
          </mesh>

          {/* ===== 瓶身高光（左侧） ===== */}
          <mesh position={[-0.28, 0.1, 0.3]} scale={[0.3, 1.5, 0.3]}>
            <sphereGeometry args={[0.08, 8, 6]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={0.4} />
          </mesh>

          {/* ===== 奶液（会晃动的液体） ===== */}
          <mesh ref={milkRef} position={[0, -0.2, 0]}>
            <cylinderGeometry args={[0.45, 0.42, 0.7, 32]} />
            <primitive object={toonMat(P.milk)} attach="material" />
          </mesh>
          {/* 奶液顶面 */}
          <mesh position={[0, 0.15, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.45, 32]} />
            <primitive object={toonMat(P.milk)} attach="material" />
          </mesh>
          {/* 奶液小气泡 */}
          {[[-0.15, -0.1, 0.2], [0.2, -0.25, -0.1], [0.05, -0.05, 0.3]].map(([x, y, z], i) => (
            <mesh key={`bubble-${i}`} position={[x, y, z]}>
              <sphereGeometry args={[0.03, 8, 6]} />
              <meshBasicMaterial color="#FFFFFF" transparent opacity={0.6} />
            </mesh>
          ))}

          {/* ===== 精美刻度线（彩色，更清晰） ===== */}
          {[0.0, 0.15, 0.3, 0.45].map((y, i) => (
            <group key={`scale-${i}`} position={[0, y, 0]}>
              {/* 前侧刻度 */}
              <mesh position={[0, 0, 0.51]}>
                <boxGeometry args={[i % 2 === 0 ? 0.25 : 0.15, 0.025, 0.01]} />
                <primitive object={toonMat(['#FF6B6B', '#FFA8C5', '#4ECDC4', '#95E1D3'][i])} attach="material" />
              </mesh>
              {/* 右侧刻度 */}
              <mesh position={[0.51, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                <boxGeometry args={[i % 2 === 0 ? 0.25 : 0.15, 0.025, 0.01]} />
                <primitive object={toonMat(['#FF6B6B', '#FFA8C5', '#4ECDC4', '#95E1D3'][i])} attach="material" />
              </mesh>
            </group>
          ))}

          {/* ===== 可爱瓶套（粉色，带装饰） ===== */}
          <mesh position={[0, -0.35, 0]}>
            <cylinderGeometry args={[0.54, 0.52, 0.5, 32]} />
            <primitive object={toonMat('#FFB3A0')} attach="material" />
          </mesh>
          {/* 瓶套波点装饰 */}
          {[[0.3, 0.25], [-0.25, 0.15], [0.1, -0.05], [-0.3, -0.1]].map(([x, z], i) => (
            <mesh key={`dot-${i}`} position={[x, -0.35, z]}>
              <sphereGeometry args={[0.05, 8, 6]} />
              <primitive object={toonMat(['#FFFFFF', '#FFD98E', '#A3CDF5', '#C8F5E8'][i])} attach="material" />
            </mesh>
          ))}
          {/* 瓶套顶部花边 */}
          <mesh position={[0, -0.1, 0]}>
            <torusGeometry args={[0.53, 0.03, 8, 32]} />
            <primitive object={toonMat('#FFFFFF')} attach="material" />
          </mesh>

          {/* ===== 瓶盖环（薄荷绿，更精美） ===== */}
          <mesh position={[0, 0.85, 0]}>
            <cylinderGeometry args={[0.3, 0.27, 0.18, 32]} />
            <primitive object={toonMat(P.cap)} attach="material" />
          </mesh>
          {/* 瓶盖高光环 */}
          <mesh position={[0, 0.9, 0]}>
            <torusGeometry args={[0.28, 0.02, 8, 32]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={0.5} />
          </mesh>

          {/* ===== 超萌奶嘴（卡通造型 + 摆动动画） ===== */}
          <group ref={nippleRef} position={[0, 1.05, 0]}>
            {/* 奶嘴主体（更圆润） */}
            <mesh castShadow>
              <capsuleGeometry args={[0.18, 0.18, 8, 16]} />
              <primitive object={toonMat(P.nipple)} attach="material" />
            </mesh>
            {/* 奶嘴顶点 */}
            <mesh position={[0, 0.22, 0]}>
              <sphereGeometry args={[0.07, 12, 10]} />
              <primitive object={toonMat(P.nipple)} attach="material" />
            </mesh>
            {/* 奶嘴纹理环 */}
            {[0.05, 0.12].map((y, i) => (
              <mesh key={`nipple-ring-${i}`} position={[0, y, 0]}>
                <torusGeometry args={[0.17 - i * 0.02, 0.015, 6, 20]} />
                <primitive object={toonMat('#E89080')} attach="material" />
              </mesh>
            ))}
            {/* 奶嘴高光 */}
            <mesh position={[-0.08, 0.1, 0.12]}>
              <sphereGeometry args={[0.04, 8, 6]} />
              <meshBasicMaterial color="#FFFFFF" transparent opacity={0.6} />
            </mesh>
          </group>

          {/* ===== 悬浮光晕（柔和的外发光） ===== */}
          <mesh position={[0, 0.3, 0]}>
            <sphereGeometry args={[1.1, 24, 20]} />
            <meshBasicMaterial
              color="#FFE8C8"
              transparent
              opacity={0.08}
              depthWrite={false}
            />
          </mesh>

          {/* ===== 保存成功粒子 ===== */}
          {showParticles && (
            <>
              <Sparkles count={40} scale={[2, 2.5, 2]} size={5} speed={0.8} color="#FFC9A0" position={[0, 0.5, 0]} />
              <Sparkles count={20} scale={[1.5, 2, 1.5]} size={3} speed={0.5} color="#FFFFFF" position={[0, 0.8, 0]} />
            </>
          )}
        </group>
      </Float>

      {/* 交互热区（不可见，包住整瓶） */}
      <mesh
        position={[0, 0.3, 0]}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
        onPointerOut={() => setHovered(false)}
        onPointerDown={(e) => { e.stopPropagation(); onPointerDown({ nativeEvent: e.nativeEvent as PointerEvent }); }}
        onPointerUp={(e) => { e.stopPropagation(); handleBottleTap(e.nativeEvent as PointerEvent); }}
      >
        <cylinderGeometry args={[0.7, 0.7, 2.1, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}
