// ============================================================
// scene/Cradle.tsx — 精美木摇篮 + 超萌卡通宝宝 (v2 重制版)
// ============================================================
// 设计亮点:
//   摇篮: 编织纹理 + 蕾丝床围 + 精美床铃 + 蓬软床垫
//   宝宝: 大眼睛(带眨眼) + 胖脸颊 + 抱小熊 + 丰富动画
//   动画: 呼吸 + 歪头 + 眨眼 + 挥手 + 床铃旋转
// ============================================================
import { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import type { Group, Mesh } from 'three';
import { toonMat, P } from './toon';

export function Cradle(props: {
  position?: [number, number, number];
  rotationY?: number;
}) {
  const babyRef = useRef<Group>(null);
  const headRef = useRef<Group>(null);
  const leftArmRef = useRef<Group>(null);
  const rightArmRef = useRef<Group>(null);
  const mobileRef = useRef<Group>(null);
  const leftEyeRef = useRef<Mesh>(null);
  const rightEyeRef = useRef<Mesh>(null);
  const bearRef = useRef<Group>(null);

  const [blinkState, setBlinkState] = useState(false);
  const [waveState, setWaveState] = useState(false);

  // 自动眨眼计时器
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setBlinkState(true);
      setTimeout(() => setBlinkState(false), 150);
    }, 3000 + Math.random() * 2000);
    return () => clearInterval(blinkInterval);
  }, []);

  // 随机挥手动画
  useEffect(() => {
    const waveInterval = setInterval(() => {
      setWaveState(true);
      setTimeout(() => setWaveState(false), 1200);
    }, 5000 + Math.random() * 3000);
    return () => clearInterval(waveInterval);
  }, []);

  // 动画循环
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    // 宝宝呼吸起伏
    if (babyRef.current) {
      babyRef.current.position.y = 0.04 + Math.sin(t * 1.6) * 0.025;
    }

    // 歪头卖萌（更明显的幅度）
    if (headRef.current) {
      headRef.current.rotation.z = Math.sin(t * 0.7) * 0.08;
      headRef.current.rotation.x = Math.sin(t * 0.5) * 0.03;
    }

    // 眨眼动画（缩放Y轴）
    const eyeScaleY = blinkState ? 0.1 : 1;
    if (leftEyeRef.current) {
      leftEyeRef.current.scale.y += (eyeScaleY - leftEyeRef.current.scale.y) * 0.3;
    }
    if (rightEyeRef.current) {
      rightEyeRef.current.scale.y += (eyeScaleY - rightEyeRef.current.scale.y) * 0.3;
    }

    // 挥手动画
    if (rightArmRef.current) {
      const targetRotation = waveState ? Math.sin(t * 8) * 0.5 - 0.5 : 0;
      rightArmRef.current.rotation.z +=
        (targetRotation - rightArmRef.current.rotation.z) * 0.15;
    }

    // 左手偶尔摆动
    if (leftArmRef.current) {
      leftArmRef.current.rotation.z = Math.sin(t * 1.2) * 0.1;
    }

    // 床铃慢速旋转
    if (mobileRef.current) {
      mobileRef.current.rotation.y = t * 0.3;
    }

    // 小熊轻微晃动
    if (bearRef.current) {
      bearRef.current.rotation.z = Math.sin(t * 2) * 0.05;
    }
  });

  const W = 3.6, D = 4.6, H = 2.2; // 床宽/深/栏高（略微放大）

  return (
    <group position={props.position} rotation={[0, props.rotationY ?? 0, 0]}>
      {/* ===== 精美床柱（四角，带装饰环） ===== */}
      {([
        [-W / 2, -D / 2], [W / 2, -D / 2], [-W / 2, D / 2], [W / 2, D / 2],
      ] as Array<[number, number]>).map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          {/* 主柱体 */}
          <mesh position={[0, H / 2 + 0.3, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.18, H + 0.6, 16]} />
            <primitive object={toonMat(P.cribWood)} attach="material" />
          </mesh>
          {/* 装饰环（上中下三个） */}
          {[0.3, H / 2 + 0.3, H + 0.1].map((y, j) => (
            <mesh key={j} position={[0, y, 0]} castShadow>
              <torusGeometry args={[0.22, 0.04, 8, 16]} />
              <primitive object={toonMat(P.cribWoodD)} attach="material" />
            </mesh>
          ))}
          {/* 圆头柱顶（更圆润） */}
          <mesh position={[0, H + 0.72, 0]} castShadow>
            <sphereGeometry args={[0.26, 20, 16]} />
            <primitive object={toonMat(P.cribWoodD)} attach="material" />
          </mesh>
          {/* 顶部小球装饰 */}
          <mesh position={[0, H + 1.0, 0]} castShadow>
            <sphereGeometry args={[0.12, 12, 10]} />
            <primitive object={toonMat('#FFD98E')} attach="material" />
          </mesh>
        </group>
      ))}

      {/* ===== 床板 + 床腿 ===== */}
      <RoundedBox
        args={[W - 0.3, 0.32, D - 0.3]}
        radius={0.1}
        position={[0, 0.55, 0]}
        castShadow
        receiveShadow
      >
        <primitive object={toonMat(P.cribWood)} attach="material" />
      </RoundedBox>
      {([-1, 1] as const).flatMap(sx => ([-1, 1] as const).map(sz => (
        <group key={`${sx}${sz}`} position={[sx * (W / 2 - 0.35), 0.2, sz * (D / 2 - 0.35)]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.13, 0.15, 0.45, 12]} />
            <primitive object={toonMat(P.cribWoodD)} attach="material" />
          </mesh>
          {/* 床腿小脚轮 */}
          <mesh position={[0, -0.18, 0]} castShadow>
            <sphereGeometry args={[0.1, 10, 8]} />
            <primitive object={toonMat('#8B6F47')} attach="material" />
          </mesh>
        </group>
      )))}

      {/* ===== 超蓬软床垫 ===== */}
      <RoundedBox
        args={[W - 0.5, 0.85, D - 0.5]}
        radius={0.35}
        position={[0, 1.05, 0]}
        castShadow
        receiveShadow
      >
        <primitive object={toonMat(P.mattress)} attach="material" />
      </RoundedBox>

      {/* ===== 蕾丝床围（波浪形，前侧敞开） ===== */}
      {/* 后床围 */}
      <mesh position={[0, H, -D / 2]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <capsuleGeometry args={[0.18, W - 0.6, 8, 16]} />
        <primitive object={toonMat(P.basketCloth)} attach="material" />
      </mesh>
      {/* 蕾丝花边（后） */}
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={`lace-b-${i}`} position={[-1.4 + i * 0.4, H - 0.25, -D / 2 + 0.05]}>
          <sphereGeometry args={[0.12, 10, 8]} />
          <primitive object={toonMat('#FFFEFA')} attach="material" />
        </mesh>
      ))}

      {/* 左床围 */}
      <mesh position={[-W / 2, H, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <capsuleGeometry args={[0.18, D - 0.6, 8, 16]} />
        <primitive object={toonMat(P.basketCloth)} attach="material" />
      </mesh>
      {/* 蕾丝花边（左） */}
      {Array.from({ length: 9 }).map((_, i) => (
        <mesh key={`lace-l-${i}`} position={[-W / 2 + 0.05, H - 0.25, -1.8 + i * 0.45]}>
          <sphereGeometry args={[0.12, 10, 8]} />
          <primitive object={toonMat('#FFFEFA')} attach="material" />
        </mesh>
      ))}

      {/* 右床围 */}
      <mesh position={[W / 2, H, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <capsuleGeometry args={[0.18, D - 0.6, 8, 16]} />
        <primitive object={toonMat(P.basketCloth)} attach="material" />
      </mesh>
      {/* 蕾丝花边（右） */}
      {Array.from({ length: 9 }).map((_, i) => (
        <mesh key={`lace-r-${i}`} position={[W / 2 - 0.05, H - 0.25, -1.8 + i * 0.45]}>
          <sphereGeometry args={[0.12, 10, 8]} />
          <primitive object={toonMat('#FFFEFA')} attach="material" />
        </mesh>
      ))}

      {/* ===== 精美栅栏（后/左/右三侧，前侧敞开） ===== */}
      {/* 后排栅栏 - 更密集 */}
      {[-1.5, -0.75, 0, 0.75, 1.5].map(x => (
        <mesh key={`b-${x}`} position={[x, H / 2 + 0.3, -D / 2 + 0.05]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, H, 10]} />
          <primitive object={toonMat(P.cribWoodD)} attach="material" />
        </mesh>
      ))}
      {/* 左右排栅栏 - 更密集 */}
      {[-1.8, -0.9, 0, 0.9, 1.8].map(z => ([-1, 1] as const).map(s => (
        <mesh key={`s-${s}-${z}`} position={[s * (W / 2 - 0.05), H / 2 + 0.3, z]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, H, 10]} />
          <primitive object={toonMat(P.cribWoodD)} attach="material" />
        </mesh>
      )))}

      {/* ===== 顶部横杆（连接床柱，更稳固） ===== */}
      <mesh position={[0, H + 0.5, -D / 2]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, W, 8]} />
        <primitive object={toonMat(P.cribWood)} attach="material" />
      </mesh>
      <mesh position={[-W / 2, H + 0.5, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, D, 8]} />
        <primitive object={toonMat(P.cribWood)} attach="material" />
      </mesh>
      <mesh position={[W / 2, H + 0.5, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, D, 8]} />
        <primitive object={toonMat(P.cribWood)} attach="material" />
      </mesh>

      {/* ===== 超萌小枕头（带小耳朵） ===== */}
      <group position={[0, 1.52, -D / 2 + 0.9]} rotation={[0.18, 0, 0]}>
        <RoundedBox args={[1.8, 0.55, 0.95]} radius={0.26} castShadow>
          <primitive object={toonMat(P.pillow)} attach="material" />
        </RoundedBox>
        {/* 枕头小耳朵装饰 */}
        {([-1, 1] as const).map(s => (
          <mesh key={s} position={[s * 0.7, 0.35, 0]} scale={[1, 0.6, 0.5]} castShadow>
            <sphereGeometry args={[0.2, 12, 10]} />
            <primitive object={toonMat('#FFD9E5')} attach="material" />
          </mesh>
        ))}
      </group>

      {/* ===== 超萌小毯子（带褶皱细节） ===== */}
      <RoundedBox
        args={[2.4, 0.38, 1.4]}
        radius={0.18}
        position={[0, 1.35, 1.4]}
        rotation={[0.3, 0, 0]}
        castShadow
      >
        <primitive object={toonMat(P.blanket)} attach="material" />
      </RoundedBox>
      {/* 毯子小装饰（波点） */}
      {[[0.5, 0.3], [-0.3, 0.6], [0.8, 0.8]].map(([x, z], i) => (
        <mesh key={`dot-${i}`} position={[x, 1.56, z]} rotation={[0.3, 0, 0]}>
          <sphereGeometry args={[0.08, 8, 6]} />
          <primitive object={toonMat(i % 2 ? '#FFA8C5' : '#A3CDF5')} attach="material" />
        </mesh>
      ))}

      {/* ===== 超萌卡通宝宝（抱着小熊，大眼睛，胖脸颊） ===== */}
      <group position={[0, 2.05, -0.2]} rotation={[0, 0, 0]} scale={1.25} ref={babyRef}>
        {/* 身体（连体衣，薄荷绿，超圆胖） */}
        <mesh position={[0, 0.1, 0.1]} scale={[1, 0.95, 1]} castShadow>
          <sphereGeometry args={[0.82, 28, 20]} />
          <primitive object={toonMat(P.suit)} attach="material" />
        </mesh>
        {/* 肚皮奶白椭圆（更大更明显） */}
        <mesh position={[0, 0.06, 0.65]} scale={[1, 1.2, 0.5]}>
          <sphereGeometry args={[0.45, 20, 16]} />
          <primitive object={toonMat('#FFF9EC')} attach="material" />
        </mesh>
        {/* 连体衣小扣子 */}
        {[-0.15, 0, 0.15].map((x, i) => (
          <mesh key={`btn-${i}`} position={[x, 0.35, 0.82]}>
            <sphereGeometry args={[0.05, 8, 6]} />
            <primitive object={toonMat('#FFB3A0')} attach="material" />
          </mesh>
        ))}

        {/* 头部组（歪头卖萌） */}
        <group ref={headRef} position={[0, 1.55, 0.2]}>
          {/* 头（超大超圆） */}
          <mesh scale={[1.06, 1, 1]} castShadow>
            <sphereGeometry args={[0.68, 32, 24]} />
            <primitive object={toonMat(P.skin)} attach="material" />
          </mesh>

          {/* 头发（更丰富的造型） */}
          <mesh position={[0, 0.28, -0.18]} scale={[1.1, 0.65, 1.05]}>
            <sphereGeometry args={[0.62, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <primitive object={toonMat(P.hair)} attach="material" />
          </mesh>
          {/* 呆毛（更可爱） */}
          <mesh position={[0.08, 0.72, -0.12]} scale={[0.5, 1.6, 0.5]}>
            <sphereGeometry args={[0.1, 12, 10]} />
            <primitive object={toonMat(P.hair)} attach="material" />
          </mesh>
          {/* 侧边小发卷 */}
          {([-1, 1] as const).map(s => (
            <mesh key={`curl-${s}`} position={[s * 0.62, 0.15, 0.05]} rotation={[0, 0, s * 0.3]}>
              <torusGeometry args={[0.12, 0.05, 8, 12]} />
              <primitive object={toonMat(P.hair)} attach="material" />
            </mesh>
          ))}

          {/* 耳朵（更圆润） */}
          {([-1, 1] as const).map(s => (
            <group key={`ear-${s}`} position={[s * 0.65, 0, 0]} scale={[0.5, 0.85, 0.6]}>
              <mesh castShadow>
                <sphereGeometry args={[0.16, 14, 12]} />
                <primitive object={toonMat(P.skin)} attach="material" />
              </mesh>
              {/* 耳朵内侧 */}
              <mesh position={[s * 0.03, 0, 0.08]} scale={[0.6, 0.6, 0.4]}>
                <sphereGeometry args={[0.1, 10, 8]} />
                <primitive object={toonMat('#FFC9A8')} attach="material" />
              </mesh>
            </group>
          ))}

          {/* 大眼睛（带眨眼动画 + 高光 + 睫毛） */}
          {([-1, 1] as const).map(s => (
            <group key={`eye-${s}`} position={[s * 0.26, 0.12, 0.56]}>
              {/* 眼白 */}
              <mesh>
                <sphereGeometry args={[0.15, 16, 14]} />
                <primitive object={toonMat('#FFFFFF')} attach="material" />
              </mesh>
              {/* 黑瞳（带缩放动画） */}
              <mesh ref={s === -1 ? leftEyeRef : rightEyeRef} position={[0, 0, 0.06]}>
                <sphereGeometry args={[0.13, 14, 12]} />
                <primitive object={toonMat('#2A1F25')} attach="material" />
              </mesh>
              {/* 大高光 */}
              <mesh position={[0.05, 0.07, 0.15]}>
                <sphereGeometry args={[0.055, 10, 8]} />
                <meshBasicMaterial color="#FFFFFF" />
              </mesh>
              {/* 小高光 */}
              <mesh position={[-0.04, -0.03, 0.14]}>
                <sphereGeometry args={[0.03, 8, 6]} />
                <meshBasicMaterial color="#FFFFFF" />
              </mesh>
              {/* 睫毛 */}
              {Array.from({ length: 3 }).map((_, i) => (
                <mesh key={`lash-${i}`} position={[(i - 1) * 0.06, 0.18, 0.12]} rotation={[0, 0, s * (0.3 + i * 0.2)]}>
                  <boxGeometry args={[0.015, 0.08, 0.015]} />
                  <primitive object={toonMat('#3A2A30')} attach="material" />
                </mesh>
              ))}
            </group>
          ))}

          {/* 眉毛（更生动） */}
          {([-1, 1] as const).map(s => (
            <mesh key={`brow-${s}`} position={[s * 0.25, 0.32, 0.58]} rotation={[0, 0, s * 0.18]} scale={[1, 0.45, 0.4]}>
              <sphereGeometry args={[0.09, 10, 8]} />
              <primitive object={toonMat(P.hair)} attach="material" />
            </mesh>
          ))}

          {/* 超萌腮红（更明显 + 渐变） */}
          {([-1, 1] as const).map(s => (
            <group key={`blush-${s}`} position={[s * 0.48, -0.1, 0.46]} scale={[1, 0.8, 0.5]}>
              <mesh>
                <sphereGeometry args={[0.18, 14, 12]} />
                <primitive object={toonMat('#FFA9A0', { transparent: true, opacity: 0.75 })} attach="material" />
              </mesh>
              <mesh scale={[0.7, 0.7, 0.7]}>
                <sphereGeometry args={[0.15, 12, 10]} />
                <primitive object={toonMat('#FFB8B0', { transparent: true, opacity: 0.6 })} attach="material" />
              </mesh>
            </group>
          ))}

          {/* 小鼻子（更立体） */}
          <mesh position={[0, -0.02, 0.68]} scale={[1, 0.85, 0.85]}>
            <sphereGeometry args={[0.055, 12, 10]} />
            <primitive object={toonMat('#F5C0A0')} attach="material" />
          </mesh>

          {/* 微笑嘴巴（张嘴笑，更可爱） */}
          <mesh position={[0, -0.16, 0.6]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.12, 0.03, 8, 20, Math.PI]} />
            <primitive object={toonMat('#C86A62')} attach="material" />
          </mesh>
          {/* 小舌头 */}
          <mesh position={[0, -0.22, 0.58]} scale={[1, 0.65, 0.65]}>
            <sphereGeometry args={[0.07, 12, 10]} />
            <primitive object={toonMat('#F0888A')} attach="material" />
          </mesh>
          {/* 笑容酒窝 */}
          {([-1, 1] as const).map(s => (
            <mesh key={`dimple-${s}`} position={[s * 0.2, -0.18, 0.58]}>
              <sphereGeometry args={[0.03, 6, 6]} />
              <primitive object={toonMat('#E8A898')} attach="material" />
            </mesh>
          ))}
        </group>

        {/* 抱着的小熊玩偶 */}
        <group ref={bearRef} position={[0, 0.35, 0.5]} scale={0.6}>
          {/* 小熊头 */}
          <mesh castShadow>
            <sphereGeometry args={[0.35, 18, 14]} />
            <primitive object={toonMat('#C68B5E')} attach="material" />
          </mesh>
          {/* 小熊耳朵 */}
          {([-1, 1] as const).map(s => (
            <mesh key={`bear-ear-${s}`} position={[s * 0.28, 0.28, 0]} castShadow>
              <sphereGeometry args={[0.12, 10, 8]} />
              <primitive object={toonMat('#B0784E')} attach="material" />
            </mesh>
          ))}
          {/* 小熊眼睛 */}
          {([-1, 1] as const).map(s => (
            <mesh key={`bear-eye-${s}`} position={[s * 0.12, 0.05, 0.3]}>
              <sphereGeometry args={[0.04, 8, 6]} />
              <meshBasicMaterial color="#2A1F25" />
            </mesh>
          ))}
          {/* 小熊鼻子 */}
          <mesh position={[0, -0.08, 0.32]}>
            <sphereGeometry args={[0.05, 8, 6]} />
            <primitive object={toonMat('#2A1F25')} attach="material" />
          </mesh>
          {/* 小熊身体 */}
          <mesh position={[0, -0.4, 0]} scale={[1, 1.2, 0.9]} castShadow>
            <sphereGeometry args={[0.32, 16, 12]} />
            <primitive object={toonMat('#C68B5E')} attach="material" />
          </mesh>
          {/* 小熊肚子 */}
          <mesh position={[0, -0.4, 0.25]} scale={[0.7, 0.8, 0.4]}>
            <sphereGeometry args={[0.22, 12, 10]} />
            <primitive object={toonMat('#E8C9A8')} attach="material" />
          </mesh>
        </group>

        {/* 小手臂（一只挥手，一只抱熊） */}
        {/* 左手（抱熊） */}
        <group ref={leftArmRef} position={[-0.55, 0.25, 0.35]}>
          <mesh castShadow>
            <sphereGeometry args={[0.17, 14, 12]} />
            <primitive object={toonMat(P.skin)} attach="material" />
          </mesh>
          {/* 小手 */}
          <mesh position={[0, -0.08, 0.15]} castShadow>
            <sphereGeometry args={[0.1, 10, 8]} />
            <primitive object={toonMat(P.skin)} attach="material" />
          </mesh>
        </group>

        {/* 右手（挥手动画） */}
        <group ref={rightArmRef} position={[0.55, 0.25, 0.35]}>
          <mesh castShadow>
            <sphereGeometry args={[0.17, 14, 12]} />
            <primitive object={toonMat(P.skin)} attach="material" />
          </mesh>
          {/* 小手 */}
          <mesh position={[0, -0.08, 0.15]} castShadow>
            <sphereGeometry args={[0.1, 10, 8]} />
            <primitive object={toonMat(P.skin)} attach="material" />
          </mesh>
        </group>

        {/* 小脚丫（露出床沿） */}
        {([-1, 1] as const).map(s => (
          <group key={`foot-${s}`} position={[s * 0.3, -0.55, 0.55]}>
            <mesh castShadow>
              <sphereGeometry args={[0.15, 12, 10]} />
              <primitive object={toonMat(P.skin)} attach="material" />
            </mesh>
            {/* 脚趾 */}
            {Array.from({ length: 3 }).map((_, i) => (
              <mesh key={`toe-${i}`} position={[(i - 1) * 0.07, 0.05, 0.12]}>
                <sphereGeometry args={[0.04, 6, 6]} />
                <primitive object={toonMat(P.skin)} attach="material" />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* ===== 精美床铃（星星、月亮、云朵、爱心） ===== */}
      <group position={[0, 4.4, 0]} ref={mobileRef}>
        {/* 悬挂杆 */}
        <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0.4, 0]} castShadow>
          <capsuleGeometry args={[0.06, W - 0.3, 6, 10]} />
          <primitive object={toonMat(P.cribWoodD)} attach="material" />
        </mesh>
        {/* 中心装饰球 */}
        <mesh position={[0, 0.4, 0]} castShadow>
          <sphereGeometry args={[0.15, 12, 10]} />
          <primitive object={toonMat('#FFD98E')} attach="material" />
        </mesh>

        {/* 五个挂件（更丰富） */}
        {([
          [-1.2, '#FFFFFF', 'cloud'],
          [-0.6, '#FFE9A8', 'star'],
          [0, '#FFB3A0', 'heart'],
          [0.6, '#A3CDF5', 'star'],
          [1.2, '#FFFFFF', 'cloud'],
        ] as Array<[number, string, string]>).map(([x, c, kind], i) => (
          <group key={i} position={[x, -0.2, 0]}>
            {/* 挂绳 */}
            <mesh>
              <cylinderGeometry args={[0.015, 0.015, 0.9, 6]} />
              <meshBasicMaterial color="#C8B49A" />
            </mesh>

            {/* 挂件本体 */}
            {kind === 'cloud' && (
              <group position={[0, -0.65, 0]}>
                <mesh castShadow>
                  <sphereGeometry args={[0.24, 14, 12]} />
                  <primitive object={toonMat(c)} attach="material" />
                </mesh>
                <mesh position={[0.2, -0.03, 0]} castShadow>
                  <sphereGeometry args={[0.16, 12, 10]} />
                  <primitive object={toonMat(c)} attach="material" />
                </mesh>
                <mesh position={[-0.18, -0.04, 0]} castShadow>
                  <sphereGeometry args={[0.14, 12, 10]} />
                  <primitive object={toonMat(c)} attach="material" />
                </mesh>
                {/* 云朵小眼睛 */}
                {([-1, 1] as const).map(s => (
                  <mesh key={s} position={[s * 0.08, 0.03, 0.2]}>
                    <sphereGeometry args={[0.025, 6, 6]} />
                    <meshBasicMaterial color="#5A4A50" />
                  </mesh>
                ))}
              </group>
            )}

            {kind === 'star' && (
              <group position={[0, -0.65, 0]} rotation={[0.3, 0, 0.2]}>
                {/* 五角星（用两个四棱锥组合） */}
                <mesh castShadow>
                  <octahedronGeometry args={[0.2, 0]} />
                  <primitive object={toonMat(c)} attach="material" />
                </mesh>
                <mesh position={[0, -0.25, 0]} rotation={[Math.PI, 0, 0]}>
                  <octahedronGeometry args={[0.2, 0]} />
                  <primitive object={toonMat(c)} attach="material" />
                </mesh>
              </group>
            )}

            {kind === 'heart' && (
              <group position={[0, -0.65, 0]} rotation={[0, 0, Math.PI]}>
                {/* 爱心（两个球 + 锥体） */}
                <mesh position={[-0.08, 0.08, 0]} castShadow>
                  <sphereGeometry args={[0.12, 12, 10]} />
                  <primitive object={toonMat(c)} attach="material" />
                </mesh>
                <mesh position={[0.08, 0.08, 0]} castShadow>
                  <sphereGeometry args={[0.12, 12, 10]} />
                  <primitive object={toonMat(c)} attach="material" />
                </mesh>
                <mesh position={[0, -0.05, 0]} rotation={[0, 0, Math.PI / 4]}>
                  <boxGeometry args={[0.2, 0.2, 0.12]} />
                  <primitive object={toonMat(c)} attach="material" />
                </mesh>
              </group>
            )}
          </group>
        ))}
      </group>
    </group>
  );
}
