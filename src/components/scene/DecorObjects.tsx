// ============================================================
// scene/DecorObjects.tsx — 装饰交互物(diorama 版,统一 toon 风格)
// 月亮(悬浮+发光星)/ 尿布台 / 身高尺 / 相框 / 成长树
// 全部可点击(→ HUD 占位提示),hover 放大 + 悬浮
// ============================================================
import { useState, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, RoundedBox } from '@react-three/drei';
import type { Group, Mesh } from 'three';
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

// ---------- 超萌月亮睡眠区 (v2 重制版) ----------
// 拟人化月牙 + 闭眼表情 + 环绕星星 + ZZZ符号 + 小云朵
export function MoonSleepZone({ onClick }: { onClick: () => void }) {
  const starsRef = useRef<Group>(null);
  const zzzRef = useRef<Group>(null);
  const starRefs = useRef<Array<Mesh | null>>([]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    // 星星环绕旋转
    if (starsRef.current) starsRef.current.rotation.y = t * 0.5;

    // 星星闪烁（缩放动画）
    starRefs.current.forEach((star, i) => {
      if (star) {
        const scale = 1 + Math.sin(t * 2 + i * 0.8) * 0.2;
        star.scale.setScalar(scale);
      }
    });

    // ZZZ 飘动
    if (zzzRef.current) {
      zzzRef.current.position.y = Math.sin(t * 1.2) * 0.15;
      zzzRef.current.rotation.z = Math.sin(t * 0.8) * 0.1;
    }
  });

  return (
    <TapObject onClick={onClick} hoverScale={1.12}>
      <Float speed={2.0} rotationIntensity={0.2} floatIntensity={0.9}>
        <group>
          {/* ===== 拟人化月牙（有厚度的3D弯月） ===== */}
          <group position={[0, 0, 0]}>
            {/* 月牙主体（用TorusGeometry的一半） */}
            <mesh castShadow>
              <torusGeometry args={[0.65, 0.25, 16, 32, Math.PI]} />
              <primitive object={toonMat(P.moon)} attach="material" />
            </mesh>
            {/* 月牙厚度填充 */}
            <mesh position={[0, 0, -0.12]}>
              <torusGeometry args={[0.65, 0.25, 16, 32, Math.PI]} />
              <primitive object={toonMat('#E8C87A')} attach="material" />
            </mesh>

            {/* 闭眼表情（ peacefully sleeping） */}
            {([-1, 1] as const).map(s => (
              <group key={`eye-${s}`} position={[s * 0.35, 0.45, 0.2]}>
                {/* 闭眼弧线 */}
                <mesh rotation={[0, 0, s * -0.3]}>
                  <torusGeometry args={[0.08, 0.02, 8, 16, Math.PI]} />
                  <primitive object={toonMat('#5A4A50')} attach="material" />
                </mesh>
                {/* 睫毛 */}
                <mesh position={[s * 0.06, 0.05, 0]} rotation={[0, 0, s * 0.5]}>
                  <boxGeometry args={[0.02, 0.06, 0.02]} />
                  <primitive object={toonMat('#5A4A50')} attach="material" />
                </mesh>
              </group>
            ))}

            {/* 微笑小嘴 */}
            <mesh position={[0, 0.2, 0.22]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.06, 0.015, 8, 16, Math.PI]} />
              <primitive object={toonMat('#C86A62')} attach="material" />
            </mesh>

            {/* 腮红 */}
            {([-1, 1] as const).map(s => (
              <mesh key={`blush-${s}`} position={[s * 0.5, 0.15, 0.18]} scale={[1, 0.7, 0.4]}>
                <sphereGeometry args={[0.1, 12, 10]} />
                <primitive object={toonMat('#FFA9A0', { transparent: true, opacity: 0.6 })} attach="material" />
              </mesh>
            ))}

            {/* 小星星装饰（在月牙上） */}
            <mesh position={[-0.3, 0.6, 0.15]} rotation={[0.3, 0, 0.5]}>
              <octahedronGeometry args={[0.06, 0]} />
              <primitive object={toonMat('#FFFFFF')} attach="material" />
            </mesh>
          </group>

          {/* ===== 环绕的星星（5颗，不同大小，闪烁） ===== */}
          <group ref={starsRef}>
            {([
              [1.2, 0.5, 0, 0.15],
              [0.9, -0.6, 0.3, 0.12],
              [-0.7, 0.8, 0.4, 0.13],
              [-1.0, -0.3, -0.2, 0.11],
              [0.3, 1.1, -0.3, 0.1],
            ] as Array<[number, number, number, number]>).map(([x, y, z, size], i) => (
              <group key={`star-${i}`} position={[x, y, z]}>
                <mesh
                  ref={(el) => { starRefs.current[i] = el; }}
                  rotation={[0.4, i, 0.3 * i]}
                >
                  <octahedronGeometry args={[size, 0]} />
                  <primitive object={toonMat(P.moon)} attach="material" />
                </mesh>
                {/* 星星光芒 */}
                <mesh rotation={[0.4, i, 0.3 * i]} scale={new Array(3).fill(1.5) as [number, number, number]}>
                  <octahedronGeometry args={[size * 0.5, 0]} />
                  <meshBasicMaterial color="#FFE9A8" transparent opacity={0.3} />
                </mesh>
              </group>
            ))}
          </group>

          {/* ===== ZZZ 睡眠符号（飘动） ===== */}
          <group ref={zzzRef} position={[1.3, 0.8, 0.3]}>
            {[
              { size: 0.15, offset: [0, 0, 0] },
              { size: 0.12, offset: [0.25, 0.3, 0] },
              { size: 0.09, offset: [0.45, 0.55, 0] },
            ].map((z, i) => (
              <mesh key={`zzz-${i}`} position={z.offset as [number, number, number]} rotation={[0, 0, 0.3]}>
                <boxGeometry args={[z.size, z.size * 0.6, 0.02]} />
                <primitive object={toonMat('#B8A8D8', { transparent: true, opacity: 0.7 - i * 0.15 })} attach="material" />
              </mesh>
            ))}
          </group>

          {/* ===== 底部小云朵（托着月亮） ===== */}
          <group position={[0, -0.9, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.4, 16, 12]} />
              <primitive object={toonMat(P.cloud)} attach="material" />
            </mesh>
            <mesh position={[0.45, -0.05, 0]} castShadow>
              <sphereGeometry args={[0.3, 14, 10]} />
              <primitive object={toonMat(P.cloud)} attach="material" />
            </mesh>
            <mesh position={[-0.4, -0.08, 0]} castShadow>
              <sphereGeometry args={[0.28, 14, 10]} />
              <primitive object={toonMat(P.cloud)} attach="material" />
            </mesh>
            <mesh position={[0.1, 0.2, 0]} castShadow>
              <sphereGeometry args={[0.25, 12, 10]} />
              <primitive object={toonMat(P.cloud)} attach="material" />
            </mesh>
            {/* 云朵小脸 */}
            {([-1, 1] as const).map(s => (
              <mesh key={`cloud-eye-${s}`} position={[s * 0.12, 0.22, 0.25]}>
                <sphereGeometry args={[0.03, 6, 6]} />
                <meshBasicMaterial color="#5A4A50" />
              </mesh>
            ))}
            <mesh position={[0, 0.12, 0.25]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.04, 0.01, 6, 12, Math.PI]} />
              <primitive object={toonMat('#C86A62')} attach="material" />
            </mesh>
          </group>

          {/* ===== 月亮光晕（柔和的外发光） ===== */}
          <mesh>
            <sphereGeometry args={[1.3, 24, 20]} />
            <meshBasicMaterial
              color="#FFE9A8"
              transparent
              opacity={0.12}
              depthWrite={false}
            />
          </mesh>
        </group>
      </Float>
    </TapObject>
  );
}

// ---------- 超萌尿布台 (v2 重制版) ----------
// 精美台面 + 丰富收纳 + 小玩具 + 抽屉
export function DiaperStation({ onClick }: { onClick: () => void }) {
  return (
    <TapObject onClick={onClick}>
      <group>
        {/* ===== 精美台面（圆角，带装饰） ===== */}
        <RoundedBox args={[2.6, 0.28, 1.4]} radius={0.12} position={[0, 1.05, 0]} castShadow receiveShadow>
          <primitive object={toonMat('#B8E0EA')} attach="material" />
        </RoundedBox>
        {/* 台面装饰边 */}
        <mesh position={[0, 1.05, 0.71]}>
          <boxGeometry args={[2.6, 0.06, 0.02]} />
          <primitive object={toonMat('#FFFFFF')} attach="material" />
        </mesh>
        <mesh position={[0, 1.05, -0.71]}>
          <boxGeometry args={[2.6, 0.06, 0.02]} />
          <primitive object={toonMat('#FFFFFF')} attach="material" />
        </mesh>

        {/* ===== 台腿 x4（带装饰环） ===== */}
        {([-1, 1] as const).flatMap(sx => ([-1, 1] as const).map(sz => (
          <group key={`leg-${sx}-${sz}`} position={[sx * 1.1, 0.48, sz * 0.48]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.1, 0.12, 0.95, 12]} />
              <primitive object={toonMat(P.cribWood)} attach="material" />
            </mesh>
            {/* 腿部装饰环 */}
            <mesh position={[0, 0.2, 0]}>
              <torusGeometry args={[0.11, 0.02, 6, 12]} />
              <primitive object={toonMat(P.cribWoodD)} attach="material" />
            </mesh>
          </group>
        )))}

        {/* ===== 下层收纳架（带物品） ===== */}
        <RoundedBox args={[2.2, 0.14, 1.1]} radius={0.05} position={[0, 0.62, 0]} castShadow>
          <primitive object={toonMat(P.cribWoodD)} attach="material" />
        </RoundedBox>

        {/* ===== 收纳篮（编织篮） ===== */}
        <group position={[-0.7, 0.82, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.42, 0.36, 0.38, 20]} />
            <primitive object={toonMat('#D4A574')} attach="material" />
          </mesh>
          {/* 编织纹理 */}
          {[0.7, 0.82, 0.94].map((y, i) => (
            <mesh key={`basket-ring-${i}`} position={[0, y, 0]}>
              <torusGeometry args={[0.39 + i * 0.01, 0.015, 6, 20]} />
              <primitive object={toonMat('#B8865E')} attach="material" />
            </mesh>
          ))}
          {/* 篮子提手 */}
          {([-1, 1] as const).map(s => (
            <mesh key={`handle-${s}`} position={[s * 0.42, 0.95, 0]} rotation={[0, 0, s * 0.3]}>
              <torusGeometry args={[0.08, 0.02, 6, 12, Math.PI]} />
              <primitive object={toonMat('#B8865E')} attach="material" />
            </mesh>
          ))}
        </group>

        {/* ===== 尿布堆叠（整齐的3层） ===== */}
        {[0, 1, 2].map(i => (
          <group key={`diaper-stack-${i}`} position={[0.2, 0.72 + i * 0.08, 0]}>
            <RoundedBox args={[0.5, 0.07, 0.4]} radius={0.03} castShadow>
              <primitive object={toonMat('#FFFDF4')} attach="material" />
            </RoundedBox>
            {/* 尿布图案 */}
            <mesh position={[0, 0.04, 0]}>
              <circleGeometry args={[0.12, 12]} />
              <primitive object={toonMat(['#FFB3A0', '#A3CDF5', '#C8F5E8'][i])} attach="material" />
            </mesh>
          </group>
        ))}

        {/* ===== 湿巾盒 ===== */}
        <group position={[0.9, 0.78, 0.15]}>
          <RoundedBox args={[0.4, 0.25, 0.3]} radius={0.06} castShadow>
            <primitive object={toonMat('#C8F5E8')} attach="material" />
          </RoundedBox>
          {/* 湿巾盒盖 */}
          <mesh position={[0, 0.13, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 0.03, 16]} />
            <primitive object={toonMat('#FFFFFF')} attach="material" />
          </mesh>
          {/* 湿巾盒装饰 */}
          <mesh position={[0, 0, 0.16]}>
            <boxGeometry args={[0.2, 0.15, 0.01]} />
            <primitive object={toonMat('#98D8C8')} attach="material" />
          </mesh>
        </group>

        {/* ===== 小泰迪熊（放在台面上） ===== */}
        <group position={[-0.3, 1.35, 0.1]} rotation={[0, 0.3, 0]}>
          {/* 熊头 */}
          <mesh castShadow>
            <sphereGeometry args={[0.18, 16, 12]} />
            <primitive object={toonMat('#C68B5E')} attach="material" />
          </mesh>
          {/* 熊耳朵 */}
          {([-1, 1] as const).map(s => (
            <mesh key={`bear-ear-${s}`} position={[s * 0.14, 0.14, 0]} castShadow>
              <sphereGeometry args={[0.07, 10, 8]} />
              <primitive object={toonMat('#B0784E')} attach="material" />
            </mesh>
          ))}
          {/* 熊眼睛 */}
          {([-1, 1] as const).map(s => (
            <mesh key={`bear-eye-${s}`} position={[s * 0.06, 0.02, 0.16]}>
              <sphereGeometry args={[0.02, 6, 6]} />
              <meshBasicMaterial color="#2A1F25" />
            </mesh>
          ))}
          {/* 熊鼻子 */}
          <mesh position={[0, -0.04, 0.17]}>
            <sphereGeometry args={[0.025, 6, 6]} />
            <primitive object={toonMat('#2A1F25')} attach="material" />
          </mesh>
          {/* 熊身体 */}
          <mesh position={[0, -0.22, 0]} scale={[1, 1.1, 0.9]} castShadow>
            <sphereGeometry args={[0.15, 14, 10]} />
            <primitive object={toonMat('#C68B5E')} attach="material" />
          </mesh>
        </group>

        {/* ===== 彩色抽屉（右侧） ===== */}
        <group position={[0.3, 0.4, -0.3]}>
          <RoundedBox args={[0.7, 0.5, 0.5]} radius={0.05} castShadow>
            <primitive object={toonMat('#FFD9E5')} attach="material" />
          </RoundedBox>
          {/* 抽屉把手 */}
          <mesh position={[0, 0.1, 0.26]}>
            <boxGeometry args={[0.25, 0.04, 0.03]} />
            <primitive object={toonMat('#FFB3A0')} attach="material" />
          </mesh>
          {/* 抽屉标签 */}
          <mesh position={[0, -0.1, 0.26]}>
            <boxGeometry args={[0.3, 0.12, 0.01]} />
            <primitive object={toonMat('#FFFFFF')} attach="material" />
          </mesh>
        </group>

        {/* ===== 挂钩上的小毛巾 ===== */}
        <group position={[-1.2, 0.95, 0.5]}>
          {/* 挂钩 */}
          <mesh position={[0, 0.1, 0]}>
            <torusGeometry args={[0.05, 0.015, 6, 12]} />
            <primitive object={toonMat('#C8B49A')} attach="material" />
          </mesh>
          {/* 小毛巾 */}
          <RoundedBox args={[0.3, 0.4, 0.03]} radius={0.05} position={[0, -0.15, 0]} castShadow>
            <primitive object={toonMat('#FFE4EE')} attach="material" />
          </RoundedBox>
          {/* 毛巾装饰 */}
          <mesh position={[0, -0.05, 0.02]}>
            <circleGeometry args={[0.06, 12]} />
            <primitive object={toonMat('#FFB3A0')} attach="material" />
          </mesh>
        </group>

        {/* ===== 台面上小灯（夜灯） ===== */}
        <group position={[1.0, 1.2, -0.4]}>
          {/* 灯罩 */}
          <mesh castShadow>
            <sphereGeometry args={[0.12, 12, 10]} />
            <meshBasicMaterial color="#FFF4C8" transparent opacity={0.8} />
          </mesh>
          {/* 灯座 */}
          <mesh position={[0, -0.12, 0]}>
            <cylinderGeometry args={[0.06, 0.08, 0.08, 12]} />
            <primitive object={toonMat('#FFD98E')} attach="material" />
          </mesh>
          {/* 灯光光晕 */}
          <mesh>
            <sphereGeometry args={[0.25, 12, 10]} />
            <meshBasicMaterial color="#FFF4C8" transparent opacity={0.2} depthWrite={false} />
          </mesh>
        </group>
      </group>
    </TapObject>
  );
}

// ---------- 超萌小熊身高尺 (v2 重制版) ----------
// 小熊造型 + 彩色刻度 + 成长标记牌 + 顶部星星
export function GrowthRuler({ onClick }: { onClick: () => void }) {
  return (
    <TapObject onClick={onClick}>
      <group>
        {/* ===== 底座 ===== */}
        <RoundedBox args={[1.2, 0.35, 0.6]} radius={0.15} position={[0, 0.18, 0.05]} castShadow>
          <primitive object={toonMat(P.cribWood)} attach="material" />
        </RoundedBox>
        {/* 底座装饰 */}
        <mesh position={[0, 0.36, 0.05]}>
          <boxGeometry args={[1.2, 0.04, 0.6]} />
          <primitive object={toonMat('#FFFFFF')} attach="material" />
        </mesh>

        {/* ===== 小熊身体（尺板主体） ===== */}
        <group position={[0, 2.3, 0]}>
          {/* 身体（圆润的尺板） */}
          <RoundedBox args={[0.7, 4.0, 0.2]} radius={0.1} castShadow receiveShadow>
            <primitive object={toonMat('#D4A574')} attach="material" />
          </RoundedBox>
          {/* 肚皮 */}
          <mesh position={[0, -0.5, 0.11]}>
            <circleGeometry args={[0.25, 20]} />
            <primitive object={toonMat('#E8C9A8')} attach="material" />
          </mesh>

          {/* ===== 小熊头（顶部） ===== */}
          <group position={[0, 2.3, 0]}>
            {/* 头 */}
            <mesh castShadow>
              <sphereGeometry args={[0.45, 20, 16]} />
              <primitive object={toonMat('#D4A574')} attach="material" />
            </mesh>
            {/* 耳朵 */}
            {([-1, 1] as const).map(s => (
              <group key={`ear-${s}`} position={[s * 0.35, 0.35, 0]}>
                <mesh castShadow>
                  <sphereGeometry args={[0.18, 14, 10]} />
                  <primitive object={toonMat('#C68B5E')} attach="material" />
                </mesh>
                {/* 耳朵内侧 */}
                <mesh position={[0, 0, 0.08]} scale={[0.7, 0.7, 0.5]}>
                  <sphereGeometry args={[0.12, 10, 8]} />
                  <primitive object={toonMat('#E8C9A8')} attach="material" />
                </mesh>
              </group>
            ))}
            {/* 眼睛 */}
            {([-1, 1] as const).map(s => (
              <group key={`eye-${s}`} position={[s * 0.15, 0.05, 0.4]}>
                <mesh>
                  <sphereGeometry args={[0.06, 10, 8]} />
                  <primitive object={toonMat('#2A1F25')} attach="material" />
                </mesh>
                <mesh position={[0.02, 0.02, 0.04]}>
                  <sphereGeometry args={[0.02, 6, 6]} />
                  <meshBasicMaterial color="#FFFFFF" />
                </mesh>
              </group>
            ))}
            {/* 鼻子 */}
            <mesh position={[0, -0.12, 0.42]}>
              <sphereGeometry args={[0.05, 8, 6]} />
              <primitive object={toonMat('#2A1F25')} attach="material" />
            </mesh>
            {/* 嘴巴 */}
            <mesh position={[0, -0.2, 0.4]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.06, 0.015, 6, 12, Math.PI]} />
              <primitive object={toonMat('#8B5A3C')} attach="material" />
            </mesh>
            {/* 腮红 */}
            {([-1, 1] as const).map(s => (
              <mesh key={`blush-${s}`} position={[s * 0.28, -0.1, 0.35]} scale={[1, 0.7, 0.5]}>
                <sphereGeometry args={[0.08, 8, 6]} />
                <primitive object={toonMat('#FFA9A0', { transparent: true, opacity: 0.6 })} attach="material" />
              </mesh>
            ))}
          </group>

          {/* ===== 彩色刻度（左侧，更清晰） ===== */}
          {Array.from({ length: 12 }).map((_, i) => (
            <group key={`scale-${i}`} position={[-0.25, -1.5 + i * 0.32, 0.11]}>
              {/* 长短刻度线 */}
              <mesh>
                <boxGeometry args={[i % 2 === 0 ? 0.28 : 0.18, 0.04, 0.02]} />
                <primitive object={toonMat(['#FF6B6B', '#FFA8C5', '#4ECDC4', '#95E1D3', '#FFD93D'][i % 5])} attach="material" />
              </mesh>
              {/* 数字标记（每2格一个大刻度） */}
              {i % 2 === 0 && (
                <mesh position={[0.35, 0, 0]}>
                  <circleGeometry args={[0.06, 12]} />
                  <primitive object={toonMat('#FFFFFF')} attach="material" />
                </mesh>
              )}
            </group>
          ))}

          {/* ===== 侧面成长标记牌（3个小相框） ===== */}
          {[
            { y: -1.0, color: '#FFB3A0' },
            { y: 0.2, color: '#A3CDF5' },
            { y: 1.4, color: '#C8F5E8' },
          ].map((mark, i) => (
            <group key={`mark-${i}`} position={[0.38, mark.y, 0.05]}>
              {/* 小相框 */}
              <RoundedBox args={[0.25, 0.3, 0.04]} radius={0.03} castShadow>
                <primitive object={toonMat(mark.color)} attach="material" />
              </RoundedBox>
              {/* 相框内芯 */}
              <mesh position={[0, 0, 0.03]}>
                <boxGeometry args={[0.18, 0.22, 0.01]} />
                <primitive object={toonMat('#FFF8EA')} attach="material" />
              </mesh>
              {/* 小星星标记 */}
              <mesh position={[0, 0, 0.04]}>
                <octahedronGeometry args={[0.05, 0]} />
                <primitive object={toonMat('#FFD700')} attach="material" />
              </mesh>
            </group>
          ))}
        </group>

        {/* ===== 顶部大星星（带光芒） ===== */}
        <group position={[0, 4.95, 0]}>
          {/* 主星星 */}
          <mesh rotation={[0.3, 0, 0.4]} castShadow>
            <octahedronGeometry args={[0.3, 0]} />
            <primitive object={toonMat(P.moon)} attach="material" />
          </mesh>
          {/* 星星光芒 */}
          {[0, 1, 2, 3].map(i => {
            const angle = (i / 4) * Math.PI * 2;
            return (
              <mesh key={`ray-${i}`} position={[Math.cos(angle) * 0.25, Math.sin(angle) * 0.25, 0]} rotation={[0, 0, angle]}>
                <boxGeometry args={[0.35, 0.04, 0.02]} />
                <meshBasicMaterial color="#FFE9A8" transparent opacity={0.6} />
              </mesh>
            );
          })}
          {/* 星星光晕 */}
          <mesh>
            <sphereGeometry args={[0.5, 16, 12]} />
            <meshBasicMaterial color="#FFE9A8" transparent opacity={0.15} depthWrite={false} />
          </mesh>
        </group>

        {/* ===== 底部装饰（小草和小花） ===== */}
        {[
          { x: -0.7, z: 0.3, color: '#FFB6C1' },
          { x: 0.7, z: 0.3, color: '#DDA0DD' },
          { x: -0.6, z: -0.2, color: '#98FB98' },
          { x: 0.6, z: -0.2, color: '#FFD700' },
        ].map((plant, i) => (
          <group key={`plant-${i}`} position={[plant.x, 0.35, plant.z]}>
            <mesh castShadow>
              <coneGeometry args={[0.08, 0.25, 6]} />
              <primitive object={toonMat('#8CCF9A')} attach="material" />
            </mesh>
            <mesh position={[0, 0.25, 0]}>
              <sphereGeometry args={[0.06, 8, 6]} />
              <primitive object={toonMat(plant.color)} attach="material" />
            </mesh>
          </group>
        ))}
      </group>
    </TapObject>
  );
}

// ---------- 超萌相框 (v2 重制版) ----------
// 精美雕花边框 + 宝宝照片 + 装饰花朵 + 悬浮动画
export function PhotoFrame({ onClick }: { onClick: () => void }) {
  return (
    <TapObject onClick={onClick} hoverScale={1.1}>
      <group>
        {/* ===== 外层木框 ===== */}
        <RoundedBox args={[1.6, 1.9, 0.2]} radius={0.1} castShadow>
          <primitive object={toonMat('#B98960')} attach="material" />
        </RoundedBox>
        {/* ===== 雕花边框（金色装饰） ===== */}
        <mesh position={[0, 0, 0.11]}>
          <boxGeometry args={[1.45, 1.75, 0.02]} />
          <primitive object={toonMat('#D4AF37')} attach="material" />
        </mesh>
        {/* 四角装饰花 */}
        {[
          [-0.65, 0.8], [0.65, 0.8],
          [-0.65, -0.8], [0.65, -0.8],
        ].map(([x, y], i) => (
          <group key={`corner-${i}`} position={[x, y, 0.13]}>
            <mesh>
              <sphereGeometry args={[0.08, 10, 8]} />
              <primitive object={toonMat('#FFD700')} attach="material" />
            </mesh>
            {[0, 1, 2, 3].map(j => {
              const angle = (j / 4) * Math.PI * 2;
              return (
                <mesh key={`petal-${j}`} position={[Math.cos(angle) * 0.1, Math.sin(angle) * 0.1, 0]}>
                  <sphereGeometry args={[0.04, 6, 6]} />
                  <primitive object={toonMat('#FFD700')} attach="material" />
                </mesh>
              );
            })}
          </group>
        ))}
        {/* ===== 内芯（照片） ===== */}
        <mesh position={[0, 0, 0.13]}>
          <boxGeometry args={[1.3, 1.6, 0.03]} />
          <primitive object={toonMat('#FFF8EA')} attach="material" />
        </mesh>
        {/* ===== 宝宝照片（更精美） ===== */}
        <group position={[0, 0.1, 0.16]}>
          {/* 照片背景（渐变色） */}
          <mesh position={[0, 0, -0.01]}>
            <planeGeometry args={[1.1, 1.3]} />
            <meshBasicMaterial color="#E8F4F8" />
          </mesh>
          {/* 宝宝头 */}
          <mesh position={[0, 0.35, 0.05]}>
            <sphereGeometry args={[0.35, 20, 16]} />
            <primitive object={toonMat(P.skin)} attach="material" />
          </mesh>
          {/* 头发 */}
          <mesh position={[0, 0.55, -0.05]} scale={[1.1, 0.6, 1]}>
            <sphereGeometry args={[0.32, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <primitive object={toonMat(P.hair)} attach="material" />
          </mesh>
          {/* 宝宝身体 */}
          <mesh position={[0, -0.3, 0.05]} scale={[1, 1.1, 0.8]}>
            <sphereGeometry args={[0.4, 18, 14]} />
            <primitive object={toonMat('#FFB6C1')} attach="material" />
          </mesh>
          {/* 笑脸 */}
          {([-1, 1] as const).map(s => (
            <group key={`face-${s}`}>
              {/* 眼睛 */}
              <mesh position={[s * 0.13, 0.4, 0.38]}>
                <sphereGeometry args={[0.04, 8, 6]} />
                <primitive object={toonMat('#2A1F25')} attach="material" />
              </mesh>
              {/* 眼睛高光 */}
              <mesh position={[s * 0.13 + 0.015, 0.42, 0.42]}>
                <sphereGeometry args={[0.015, 6, 6]} />
                <meshBasicMaterial color="#FFFFFF" />
              </mesh>
              {/* 腮红 */}
              <mesh position={[s * 0.22, 0.3, 0.35]} scale={[1, 0.7, 0.5]}>
                <sphereGeometry args={[0.06, 8, 6]} />
                <primitive object={toonMat('#FFA9A0', { transparent: true, opacity: 0.6 })} attach="material" />
              </mesh>
            </group>
          ))}
          {/* 微笑 */}
          <mesh position={[0, 0.28, 0.38]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.08, 0.018, 6, 16, Math.PI]} />
            <primitive object={toonMat('#C86A62')} attach="material" />
          </mesh>
          {/* 小星星装饰（照片角落） */}
          <mesh position={[0.45, -0.55, 0.05]} rotation={[0.3, 0, 0.5]}>
            <octahedronGeometry args={[0.06, 0]} />
            <primitive object={toonMat('#FFD700')} attach="material" />
          </mesh>
        </group>

        {/* ===== 装饰花朵（相框边） ===== */}
        {[
          { x: -0.85, y: -0.9, color: '#FFB6C1' },
          { x: 0.85, y: -0.9, color: '#DDA0DD' },
        ].map((flower, i) => (
          <group key={`flower-deco-${i}`} position={[flower.x, flower.y, 0.15]}>
            {[0, 1, 2, 3, 4].map(j => {
              const angle = (j / 5) * Math.PI * 2;
              return (
                <mesh key={`petal-${j}`} position={[Math.cos(angle) * 0.1, Math.sin(angle) * 0.1, 0]}>
                  <sphereGeometry args={[0.06, 8, 6]} />
                  <primitive object={toonMat(flower.color)} attach="material" />
                </mesh>
              );
            })}
            <mesh>
              <sphereGeometry args={[0.05, 8, 6]} />
              <primitive object={toonMat('#FFD700')} attach="material" />
            </mesh>
          </group>
        ))}

        {/* ===== 相框挂绳 ===== */}
        <group position={[0, 1.1, 0]}>
          <mesh rotation={[0, 0, 0]}>
            <torusGeometry args={[0.1, 0.025, 6, 14]} />
            <primitive object={toonMat('#D4AF37')} attach="material" />
          </mesh>
          {/* 挂绳两根 */}
          {([-1, 1] as const).map(s => (
            <mesh key={`rope-${s}`} position={[s * 0.3, -0.3, 0]} rotation={[0, 0, s * 0.3]}>
              <cylinderGeometry args={[0.01, 0.01, 0.8, 4]} />
              <meshBasicMaterial color="#C8B49A" />
            </mesh>
          ))}
        </group>

        {/* ===== 相框光晕（温暖感） ===== */}
        <mesh>
          <sphereGeometry args={[1.2, 16, 12]} />
          <meshBasicMaterial color="#FFE8C8" transparent opacity={0.08} depthWrite={false} />
        </mesh>
      </group>
    </TapObject>
  );
}

// ---------- 超萌成长树 (v2 重制版) ----------
// 自然的多层树冠 + 果实 + 花朵 + 蝴蝶 + 礼物盒
export function GrowthTree({ onClick }: { onClick: () => void }) {
  const crownRef = useRef<Group>(null);
  const butterflyRef = useRef<Group>(null);
  const butterflyWingRef = useRef<Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    // 树冠微风摇曳（更自然）
    if (crownRef.current) {
      crownRef.current.rotation.z = Math.sin(t * 0.6) * 0.04;
      crownRef.current.rotation.x = Math.sin(t * 0.4) * 0.02;
    }
    // 蝴蝶飞舞
    if (butterflyRef.current) {
      const angle = t * 0.8;
      butterflyRef.current.position.x = Math.cos(angle) * 1.5;
      butterflyRef.current.position.z = Math.sin(angle) * 1.5;
      butterflyRef.current.position.y = 2.8 + Math.sin(t * 2) * 0.3;
      butterflyRef.current.rotation.y = -angle;
    }
    // 蝴蝶翅膀扇动
    if (butterflyWingRef.current) {
      butterflyWingRef.current.scale.x = Math.sin(t * 8) * 0.5 + 0.8;
    }
  });

  return (
    <TapObject onClick={onClick}>
      <group>
        {/* ===== 树干（更粗壮，带纹理） ===== */}
        <mesh position={[0, 0.9, 0]} castShadow>
          <cylinderGeometry args={[0.18, 0.3, 1.8, 12]} />
          <primitive object={toonMat(P.trunk)} attach="material" />
        </mesh>
        {/* 树干纹理环 */}
        {[0.4, 0.9, 1.4].map((y, i) => (
          <mesh key={`trunk-ring-${i}`} position={[0, y, 0]}>
            <torusGeometry args={[0.2 - i * 0.01, 0.02, 6, 16]} />
            <primitive object={toonMat('#7A5235')} attach="material" />
          </mesh>
        ))}
        {/* 树根 */}
        {[0, 1, 2, 3, 4].map(i => {
          const angle = (i / 5) * Math.PI * 2;
          return (
            <mesh key={`root-${i}`} position={[Math.cos(angle) * 0.25, 0.05, Math.sin(angle) * 0.25]} rotation={[0, -angle, 0.3]}>
              <coneGeometry args={[0.08, 0.3, 6]} />
              <primitive object={toonMat(P.trunk)} attach="material" />
            </mesh>
          );
        })}

        {/* ===== 树冠（多层不规则球形，更自然） ===== */}
        <group ref={crownRef} position={[0, 0, 0]}>
          {/* 主树冠 */}
          <mesh position={[0, 2.5, 0]} castShadow>
            <sphereGeometry args={[1.0, 24, 18]} />
            <primitive object={toonMat(P.crown)} attach="material" />
          </mesh>
          {/* 左侧副树冠 */}
          <mesh position={[-0.7, 2.1, 0.2]} scale={[0.9, 0.85, 0.9]} castShadow>
            <sphereGeometry args={[0.7, 20, 14]} />
            <primitive object={toonMat('#7CC28C')} attach="material" />
          </mesh>
          {/* 右侧副树冠 */}
          <mesh position={[0.65, 2.2, -0.15]} scale={[0.85, 0.9, 0.85]} castShadow>
            <sphereGeometry args={[0.65, 20, 14]} />
            <primitive object={toonMat('#98D8A8')} attach="material" />
          </mesh>
          {/* 顶部小树冠 */}
          <mesh position={[0.1, 3.2, 0]} scale={[0.8, 0.75, 0.8]} castShadow>
            <sphereGeometry args={[0.6, 18, 12]} />
            <primitive object={toonMat('#8CCF9A')} attach="material" />
          </mesh>

          {/* ===== 粉色小果子（5颗，更大更明显） ===== */}
          {([
            [0.6, 2.8, 0.5],
            [-0.55, 2.6, 0.55],
            [0.2, 3.0, -0.3],
            [-0.3, 2.3, 0.8],
            [0.7, 2.4, -0.4],
          ] as Array<[number, number, number]>).map((p, i) => (
            <group key={`fruit-${i}`} position={p}>
              <mesh castShadow>
                <sphereGeometry args={[0.13, 12, 10]} />
                <primitive object={toonMat(P.fruit)} attach="material" />
              </mesh>
              {/* 果子高光 */}
              <mesh position={[-0.04, 0.05, 0.08]}>
                <sphereGeometry args={[0.04, 6, 6]} />
                <meshBasicMaterial color="#FFFFFF" />
              </mesh>
              {/* 果子叶子 */}
              <mesh position={[0, 0.13, 0]} rotation={[0, 0, 0.3]} scale={[1.5, 0.5, 0.8]}>
                <sphereGeometry args={[0.05, 6, 6]} />
                <primitive object={toonMat('#5BA85B')} attach="material" />
              </mesh>
            </group>
          ))}

          {/* ===== 小花（粉白色，3朵） ===== */}
          {([
            [0.4, 3.3, 0.3],
            [-0.5, 2.9, -0.2],
            [0.1, 2.2, 0.7],
          ] as Array<[number, number, number]>).map((p, i) => (
            <group key={`flower-${i}`} position={p}>
              {/* 花瓣 */}
              {[0, 1, 2, 3, 4].map(j => {
                const angle = (j / 5) * Math.PI * 2;
                return (
                  <mesh key={`petal-${j}`} position={[Math.cos(angle) * 0.08, 0, Math.sin(angle) * 0.08]} rotation={[0, -angle, 0]} scale={[1, 0.5, 1.5]}>
                    <sphereGeometry args={[0.05, 8, 6]} />
                    <primitive object={toonMat(i % 2 ? '#FFD9E5' : '#FFFFFF')} attach="material" />
                  </mesh>
                );
              })}
              {/* 花心 */}
              <mesh>
                <sphereGeometry args={[0.04, 8, 6]} />
                <primitive object={toonMat('#FFD700')} attach="material" />
              </mesh>
            </group>
          ))}
        </group>

        {/* ===== 蝴蝶（飞舞） ===== */}
        <group ref={butterflyRef} position={[1.5, 2.8, 0]}>
          <group ref={butterflyWingRef}>
            {/* 左翅膀 */}
            <mesh position={[-0.1, 0, 0]} rotation={[0, 0, 0.3]} scale={[1, 1, 0.3]}>
              <sphereGeometry args={[0.12, 8, 6]} />
              <primitive object={toonMat('#FFB6C1')} attach="material" />
            </mesh>
            {/* 右翅膀 */}
            <mesh position={[0.1, 0, 0]} rotation={[0, 0, -0.3]} scale={[1, 1, 0.3]}>
              <sphereGeometry args={[0.12, 8, 6]} />
              <primitive object={toonMat('#FFB6C1')} attach="material" />
            </mesh>
          </group>
          {/* 蝴蝶身体 */}
          <mesh>
            <capsuleGeometry args={[0.03, 0.15, 4, 8]} />
            <primitive object={toonMat('#5A4A50')} attach="material" />
          </mesh>
        </group>

        {/* ===== 树下小礼物盒（里程碑奖励） ===== */}
        <group position={[0.8, 0.15, 0.6]} rotation={[0, 0.3, 0]}>
          {/* 礼物盒 */}
          <RoundedBox args={[0.6, 0.4, 0.6]} radius={0.05} position={[0, 0.2, 0]} castShadow>
            <primitive object={toonMat('#FF6B6B')} attach="material" />
          </RoundedBox>
          {/* 礼物丝带（垂直） */}
          <mesh position={[0, 0.2, 0]}>
            <boxGeometry args={[0.08, 0.42, 0.62]} />
            <primitive object={toonMat('#FFD93D')} attach="material" />
          </mesh>
          {/* 礼物丝带（水平） */}
          <mesh position={[0, 0.2, 0]}>
            <boxGeometry args={[0.62, 0.42, 0.08]} />
            <primitive object={toonMat('#FFD93D')} attach="material" />
          </mesh>
          {/* 蝴蝶结 */}
          <mesh position={[0, 0.45, 0]} rotation={[0, 0, 0]}>
            <torusGeometry args={[0.1, 0.03, 8, 16]} />
            <primitive object={toonMat('#FFD93D')} attach="material" />
          </mesh>
        </group>

        {/* ===== 树底小草（更丰富） ===== */}
        {([
          [0.7, 0.1], [-0.75, -0.1], [0.15, -0.8], [-0.2, 0.75], [0.9, 0.3], [-0.9, 0.2],
        ] as Array<[number, number]>).map(([x, z], i) => (
          <group key={`grass-${i}`} position={[x, 0.16, z]} rotation={[0, i, 0.15]}>
            <mesh castShadow>
              <coneGeometry args={[0.12, 0.35, 6]} />
              <primitive object={toonMat('#8CCF9A')} attach="material" />
            </mesh>
            {/* 小花朵 */}
            {i % 2 === 0 && (
              <mesh position={[0, 0.35, 0]}>
                <sphereGeometry args={[0.05, 6, 6]} />
                <primitive object={toonMat(['#FFB6C1', '#FFD700', '#DDA0DD'][i % 3])} attach="material" />
              </mesh>
            )}
          </group>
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