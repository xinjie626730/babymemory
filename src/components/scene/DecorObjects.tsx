// ============================================================
// scene/DecorObjects.tsx — 装饰交互物(diorama 版,统一 toon 风格)
// 月亮(悬浮+发光星)/ 尿布台 / 身高尺 / 相框 / 成长树
// 全部可点击(→ HUD 占位提示),hover 放大 + 悬浮
// ============================================================
import { useState, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, RoundedBox } from '@react-three/drei';
import type { Group } from 'three';
import { toonMat, P } from './toon';

// ---- 共用交互壳:hover 放大 + 点击(拖拽判定由外层 useSceneInteraction 统一处理不了,这里简化为 click+stopPropagation) ----
function TapObject(props: {
  onClick: () => void;
  children: React.ReactNode;
  hoverScale?: number;
}) {
  const gRef = useRef<Group>(null);
  const [hovered, setHovered] = useState(false);
  const scaleSmooth = useRef(1);

  useFrame(() => {
    const g = gRef.current;
    if (!g) return;
    const target = hovered ? (props.hoverScale ?? 1.1) : 1;
    scaleSmooth.current += (target - scaleSmooth.current) * 0.16;
    g.scale.setScalar(scaleSmooth.current);
  });

  return (
    <group
      ref={gRef}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => { e.stopPropagation(); props.onClick(); }}
    >
      {props.children}
    </group>
  );
}

// ---------- 月亮睡眠区(悬浮月亮 + 环绕星星,微光) ----------
export function MoonSleepZone({ onClick }: { onClick: () => void }) {
  const starsRef = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (starsRef.current) starsRef.current.rotation.y = clock.getElapsedTime() * 0.4;
  });
  return (
    <TapObject onClick={onClick}>
      <Float speed={2.2} rotationIntensity={0.25} floatIntensity={0.8}>
        <group>
          {/* 弯月(双球相减造型:大月牙黄 + 内球背景色差) */}
          <mesh castShadow>
            <sphereGeometry args={[0.62, 24, 18]} />
            <primitive object={toonMat(P.moon)} attach="material" />
          </mesh>
          {/* 月牙缺口(用墙面色球切入,视觉弯月) */}
          <mesh position={[0.3, 0.18, 0.42]}>
            <sphereGeometry args={[0.5, 20, 16]} />
            <primitive object={toonMat('#FBE3D2')} attach="material" />
          </mesh>
          {/* 环绕小星星 x3 */}
          <group ref={starsRef}>
            {([[1.05, 0.5, 0], [0.75, -0.55, 0.35], [-0.5, 0.7, 0.5]] as Array<[number, number, number]>).map((p, i) => (
              <mesh key={i} position={p} rotation={[0.4, i, 0.3 * i]}>
                <octahedronGeometry args={[0.12, 0]} />
                <primitive object={toonMat(P.moon)} attach="material" />
              </mesh>
            ))}
          </group>
        </group>
      </Float>
    </TapObject>
  );
}

// ---------- 尿布台(台面 + 腿 + 收纳篮 + 尿布卷) ----------
export function DiaperStation({ onClick }: { onClick: () => void }) {
  return (
    <TapObject onClick={onClick}>
      <group>
        {/* 台面 */}
        <RoundedBox args={[2.6, 0.24, 1.4]} radius={0.1} position={[0, 1.05, 0]} castShadow receiveShadow>
          <primitive object={toonMat('#BFE3EC')} attach="material" />
        </RoundedBox>
        {/* 台腿 x4 */}
        {([-1, 1] as const).flatMap(sx => ([-1, 1] as const).map(sz => (
          <mesh key={`${sx}${sz}`} position={[sx * 1.1, 0.48, sz * 0.48]} castShadow>
            <cylinderGeometry args={[0.09, 0.11, 0.95, 10]} />
            <primitive object={toonMat(P.cribWood)} attach="material" />
          </mesh>
        )))}
        {/* 下层收纳架 */}
        <RoundedBox args={[2.2, 0.12, 1.1]} radius={0.05} position={[0, 0.62, 0]} castShadow>
          <primitive object={toonMat(P.cribWoodD)} attach="material" />
        </RoundedBox>
        {/* 收纳篮 */}
        <mesh position={[-0.6, 0.78, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.36, 0.34, 20]} />
          <primitive object={toonMat(P.blanket)} attach="material" />
        </mesh>
        {/* 尿布卷 x3 在收纳架 */}
        {[0.3, 0.85].map((x, i) => (
          <group key={x} position={[x, 0.76, i % 2 ? 0.25 : -0.25]} rotation={[Math.PI / 2, 0, 0.3 * i]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.17, 0.17, 0.5, 14]} />
              <primitive object={toonMat('#FFFDF4')} attach="material" />
            </mesh>
            <mesh>
              <cylinderGeometry args={[0.175, 0.175, 0.12, 14]} />
              <primitive object={toonMat(i % 2 ? P.balloonA : P.balloonB)} attach="material" />
            </mesh>
          </group>
        ))}
      </group>
    </TapObject>
  );
}

// ---------- 身高尺(立式 + 刻度 + 顶星星) ----------
export function GrowthRuler({ onClick }: { onClick: () => void }) {
  return (
    <TapObject onClick={onClick}>
      <group>
        {/* 尺板 */}
        <RoundedBox args={[0.6, 4.2, 0.16]} radius={0.07} position={[0, 2.1, 0]} castShadow receiveShadow>
          <primitive object={toonMat(P.blanket)} attach="material" />
        </RoundedBox>
        {/* 底座 */}
        <RoundedBox args={[1.0, 0.3, 0.5]} radius={0.12} position={[0, 0.15, 0.05]} castShadow>
          <primitive object={toonMat(P.cribWood)} attach="material" />
        </RoundedBox>
        {/* 刻度(左侧长短交替) */}
        {Array.from({ length: 10 }).map((_, i) => (
          <mesh key={i} position={[-0.2, 0.7 + i * 0.36, 0.1]}>
            <boxGeometry args={[i % 2 === 0 ? 0.22 : 0.13, 0.035, 0.03]} />
            <primitive object={toonMat('#8A7355')} attach="material" />
          </mesh>
        ))}
        {/* 顶部小星星 */}
        <mesh position={[0, 4.45, 0]} rotation={[0.3, 0, 0.4]}>
          <octahedronGeometry args={[0.2, 0]} />
          <primitive object={toonMat(P.moon)} attach="material" />
        </mesh>
      </group>
    </TapObject>
  );
}

// ---------- 相框(墙上,内嵌宝宝简笔画) ----------
export function PhotoFrame({ onClick }: { onClick: () => void }) {
  return (
    <TapObject onClick={onClick} hoverScale={1.08}>
      <group>
        {/* 木框 */}
        <RoundedBox args={[1.5, 1.8, 0.18]} radius={0.08} castShadow>
          <primitive object={toonMat('#B98960')} attach="material" />
        </RoundedBox>
        {/* 内芯 */}
        <mesh position={[0, 0, 0.11]}>
          <boxGeometry args={[1.24, 1.54, 0.04]} />
          <primitive object={toonMat('#FFF8EA')} attach="material" />
        </mesh>
        {/* 简笔宝宝:圆头 + 身体 */}
        <mesh position={[0, 0.36, 0.15]}>
          <sphereGeometry args={[0.3, 16, 12]} />
          <primitive object={toonMat(P.skin)} attach="material" />
        </mesh>
        <mesh position={[0, -0.22, 0.15]} scale={[1, 1.1, 0.7]}>
          <sphereGeometry args={[0.32, 16, 12]} />
          <primitive object={toonMat(P.balloonB)} attach="material" />
        </mesh>
        {/* 简笔笑脸 */}
        {([-1, 1] as const).map(s => (
          <mesh key={s} position={[s * 0.11, 0.4, 0.42]}>
            <sphereGeometry args={[0.03, 8, 6]} />
            <primitive object={toonMat('#5A4A50')} attach="material" />
          </mesh>
        ))}
        <mesh position={[0, 0.28, 0.42]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.07, 0.016, 6, 16, Math.PI]} />
          <primitive object={toonMat('#CE7A72')} attach="material" />
        </mesh>
        {/* 相框小挂绳 */}
        <mesh position={[0, 1.05, 0]} rotation={[0, 0, 0]}>
          <torusGeometry args={[0.09, 0.025, 6, 14]} />
          <primitive object={toonMat(P.cribWoodD)} attach="material" />
        </mesh>
      </group>
    </TapObject>
  );
}

// ---------- 成长树(树干 + 三层圆冠 + 粉果) ----------
export function GrowthTree({ onClick }: { onClick: () => void }) {
  const crownRef = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (crownRef.current) {
      crownRef.current.rotation.z = Math.sin(clock.getElapsedTime() * 0.7) * 0.03; // 微风摇曳
    }
  });
  return (
    <TapObject onClick={onClick}>
      <group>
        {/* 树干(锥柱) */}
        <mesh position={[0, 0.9, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.26, 1.8, 10]} />
          <primitive object={toonMat(P.trunk)} attach="material" />
        </mesh>
        {/* 树冠(三层球,微摇) */}
        <group ref={crownRef}>
          <mesh position={[0, 2.4, 0]} castShadow>
            <sphereGeometry args={[0.95, 20, 16]} />
            <primitive object={toonMat(P.crown)} attach="material" />
          </mesh>
          <mesh position={[0.35, 2.0, 0.15]} castShadow>
            <sphereGeometry args={[0.6, 16, 12]} />
            <primitive object={toonMat('#7CC28C')} attach="material" />
          </mesh>
          <mesh position={[-0.4, 2.15, -0.1]} castShadow>
            <sphereGeometry args={[0.55, 16, 12]} />
            <primitive object={toonMat('#98D8A8')} attach="material" />
          </mesh>
          {/* 粉色小果子 x4 */}
          {([[0.5, 2.7, 0.4], [-0.45, 2.5, 0.5], [0.1, 2.9, -0.2], [-0.2, 2.2, 0.75]] as Array<[number, number, number]>).map((p, i) => (
            <mesh key={i} position={p}>
              <sphereGeometry args={[0.11, 10, 8]} />
              <primitive object={toonMat(P.fruit)} attach="material" />
            </mesh>
          ))}
        </group>
        {/* 树底小草 */}
        {([[0.6, 0.1], [-0.65, -0.1], [0.1, -0.7]] as Array<[number, number]>).map(([x, z], i) => (
          <mesh key={i} position={[x, 0.16, z]} rotation={[0, i, 0.15]}>
            <coneGeometry args={[0.12, 0.34, 6]} />
            <primitive object={toonMat('#8CCF9A')} attach="material" />
          </mesh>
        ))}
      </group>
    </TapObject>
  );
}

// ---------- 悬挂彩旗带(墙上装饰,三色串) ----------
export function Bunting({ position }: { position: [number, number, number] }) {
  const colors = [P.balloonA, P.balloonB, P.balloonC, P.balloonA, P.balloonB];
  return (
    <group position={position}>
      {/* 旗绳 */}
      <mesh rotation={[0, 0, 0.04]}>
        <cylinderGeometry args={[0.015, 0.015, 4.4, 6]} />
        <meshBasicMaterial color="#C8B49A" />
      </mesh>
      {/* 三角旗(等边三角:CircleGeometry 3 段) */}
      {[-1.8, -0.9, 0, 0.9, 1.8].map((x, i) => (
        <mesh key={x} position={[x, -0.28 - Math.abs(x) * 0.06, 0]} rotation={[0, 0, Math.PI]}>
          <circleGeometry args={[0.26, 3]} />
          <primitive object={toonMat(colors[i % colors.length])} attach="material" />
        </mesh>
      ))}
    </group>
  );
}

// ---------- 气球串 x3(角落装饰,带 Float 悬浮) ----------
export function Balloons({ position }: { position: [number, number, number] }) {
  const balloons: Array<[string, number, number, number]> = [
    [P.balloonA, 0, 0, 0],
    [P.balloonB, 0.65, -0.35, 0.2],
    [P.balloonC, -0.55, -0.25, -0.15],
  ];
  return (
    <group position={position}>
      <Float speed={2.4} rotationIntensity={0.2} floatIntensity={1.1}>
        <group>
          {balloons.map(([c, x, y, z], i) => (
            <group key={i} position={[x, y, z]}>
              <mesh scale={[1, 1.12, 1]} castShadow>
                <sphereGeometry args={[0.42, 18, 14]} />
                <primitive object={toonMat(c)} attach="material" />
              </mesh>
              {/* 高光 */}
              <mesh position={[-0.13, 0.16, 0.3]} scale={[0.7, 1, 0.4]}>
                <sphereGeometry args={[0.08, 8, 6]} />
                <meshBasicMaterial color="#FFFFFF" />
              </mesh>
              {/* 打结点 */}
              <mesh position={[0, -0.5, 0]}>
                <coneGeometry args={[0.06, 0.09, 8]} />
                <primitive object={toonMat(c)} attach="material" />
              </mesh>
              {/* 线 */}
              <mesh position={[0, -0.85, 0]}>
                <cylinderGeometry args={[0.008, 0.008, 0.7, 5]} />
                <meshBasicMaterial color="#C8B49A" />
              </mesh>
            </group>
          ))}
        </group>
      </Float>
    </group>
  );
}

// ---------- 漂浮白云(高空,慢悠悠) ----------
export function Cloud({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <Float speed={1.2} rotationIntensity={0.05} floatIntensity={0.6}>
      <group position={position} scale={scale}>
        <mesh castShadow>
          <sphereGeometry args={[0.55, 14, 10]} />
          <primitive object={toonMat(P.cloud)} attach="material" />
        </mesh>
        <mesh position={[0.5, -0.08, 0]}>
          <sphereGeometry args={[0.38, 12, 10]} />
          <primitive object={toonMat(P.cloud)} attach="material" />
        </mesh>
        <mesh position={[-0.46, -0.1, 0]}>
          <sphereGeometry args={[0.34, 12, 10]} />
          <primitive object={toonMat(P.cloud)} attach="material" />
        </mesh>
        <mesh position={[0.1, 0.32, 0.1]}>
          <sphereGeometry args={[0.3, 12, 10]} />
          <primitive object={toonMat(P.cloud)} attach="material" />
        </mesh>
      </group>
    </Float>
  );
}