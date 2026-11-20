// ============================================================
// scene/Cradle.tsx — 木栅栏婴儿床 + 卡通宝宝(diorama 版)
// RoundedBox 圆角几何(卡通质感)+ 栅栏床 + 半坐宝宝脸朝镜头
// 宝宝带呼吸 + 歪头卖萌动画(参考 island 的 Float 组件思路)
// ============================================================
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import type { Group } from 'three';
import { toonMat, P } from './toon';

export function Cradle(props: { position?: [number, number, number]; rotationY?: number }) {
  const babyRef = useRef<Group>(null);
  const headRef = useRef<Group>(null);
  const cloudRef = useRef<Group>(null);

  // 呼吸起伏 + 歪头 + 床顶云朵挂饰慢转
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (babyRef.current) {
      babyRef.current.position.y = 0.04 + Math.sin(t * 1.8) * 0.02;
    }
    if (headRef.current) {
      headRef.current.rotation.z = Math.sin(t * 0.8) * 0.06;
    }
    if (cloudRef.current) {
      cloudRef.current.rotation.y = t * 0.25;
    }
  });

  const W = 3.4, D = 4.4, H = 2.1; // 床宽/深/栏高

  return (
    <group position={props.position} rotation={[0, props.rotationY ?? 0, 0]}>
      {/* ===== 床柱(四角,圆头) ===== */}
      {([
        [-W / 2, -D / 2], [W / 2, -D / 2], [-W / 2, D / 2], [W / 2, D / 2],
      ] as Array<[number, number]>).map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, H / 2 + 0.3, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.16, H + 0.6, 12]} />
            <primitive object={toonMat(P.cribWood)} attach="material" />
          </mesh>
          {/* 圆头柱顶 */}
          <mesh position={[0, H + 0.68, 0]} castShadow>
            <sphereGeometry args={[0.22, 16, 12]} />
            <primitive object={toonMat(P.cribWoodD)} attach="material" />
          </mesh>
        </group>
      ))}

      {/* ===== 床板 + 床腿 ===== */}
      <RoundedBox args={[W - 0.3, 0.3, D - 0.3]} radius={0.08} position={[0, 0.55, 0]} castShadow receiveShadow>
        <primitive object={toonMat(P.cribWood)} attach="material" />
      </RoundedBox>
      {([-1, 1] as const).flatMap(sx => ([-1, 1] as const).map(sz => (
        <mesh key={`${sx}${sz}`} position={[sx * (W / 2 - 0.35), 0.2, sz * (D / 2 - 0.35)]} castShadow>
          <cylinderGeometry args={[0.12, 0.14, 0.45, 10]} />
          <primitive object={toonMat(P.cribWoodD)} attach="material" />
        </mesh>
      )))}

      {/* ===== 床垫(蓬软圆角厚块) ===== */}
      <RoundedBox args={[W - 0.5, 0.75, D - 0.5]} radius={0.3} position={[0, 1.0, 0]} castShadow receiveShadow>
        <primitive object={toonMat(P.mattress)} attach="material" />
      </RoundedBox>

      {/* ===== 床围软包(后/左/右三条;前侧敞开让宝宝可见,粉色) ===== */}
      <mesh position={[0, H, -D / 2]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <capsuleGeometry args={[0.16, W - 0.6, 6, 12]} />
        <primitive object={toonMat(P.basketCloth)} attach="material" />
      </mesh>
      <mesh position={[-W / 2, H, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <capsuleGeometry args={[0.16, D - 0.6, 6, 12]} />
        <primitive object={toonMat(P.basketCloth)} attach="material" />
      </mesh>
      <mesh position={[W / 2, H, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <capsuleGeometry args={[0.16, D - 0.6, 6, 12]} />
        <primitive object={toonMat(P.basketCloth)} attach="material" />
      </mesh>

      {/* ===== 栅栏(仅后/左/右三侧;前侧敞开,让宝宝可见) ===== */}
      {/* 后排 */}
      {[-1.2, -0.4, 0.4, 1.2].map(x => (
        <mesh key={`b${x}`} position={[x, H / 2 + 0.3, -D / 2 + 0.05]} castShadow>
          <cylinderGeometry args={[0.07, 0.07, H, 8]} />
          <primitive object={toonMat(P.cribWoodD)} attach="material" />
        </mesh>
      ))}
      {/* 左右排 */}
      {[-1.5, -0.5, 0.5, 1.5].map(z => ([-1, 1] as const).map(s => (
        <mesh key={`s${s}${z}`} position={[s * (W / 2 - 0.05), H / 2 + 0.3, z]} castShadow>
          <cylinderGeometry args={[0.07, 0.07, H, 8]} />
          <primitive object={toonMat(P.cribWoodD)} attach="material" />
        </mesh>
      )))}

      {/* ===== 小枕头(床头) ===== */}
      <RoundedBox args={[1.7, 0.5, 0.9]} radius={0.24} position={[0, 1.42, -D / 2 + 0.85]} rotation={[0.18, 0, 0]} castShadow>
        <primitive object={toonMat(P.pillow)} attach="material" />
      </RoundedBox>

      {/* ===== 小毯子(暖黄,盖床尾下半截,不挡宝宝脸) ===== */}
      <RoundedBox args={[2.3, 0.34, 1.35]} radius={0.16} position={[0, 1.28, 1.35]} rotation={[0.28, 0, 0]} castShadow>
        <primitive object={toonMat(P.blanket)} attach="material" />
      </RoundedBox>

      {/* ===== 卡通宝宝(坐在床垫上,脸朝 +z 相机;身体半陷床垫,头肩充分露出) ===== */}
      {/* 床垫顶面≈1.375;身体球心 y+0.1、r0.78 → group y=2.0 让臀部微陷、头到 2.85 */}
      <group position={[0, 2.0, -0.25]} rotation={[0, 0, 0]} scale={1.22} ref={babyRef}>
        {/* 身体(连体衣,薄荷绿,圆胖) */}
        <mesh position={[0, 0.1, 0.1]} scale={[1, 0.95, 1]} castShadow>
          <sphereGeometry args={[0.78, 24, 18]} />
          <primitive object={toonMat(P.suit)} attach="material" />
        </mesh>
        {/* 肚皮奶白椭圆 */}
        <mesh position={[0, 0.06, 0.62]} scale={[1, 1.15, 0.45]}>
          <sphereGeometry args={[0.42, 18, 14]} />
          <primitive object={toonMat('#FFF9EC')} attach="material" />
        </mesh>

        {/* 头部组(歪头卖萌动画)—— 抬高到身体球之上,彻底露出整张脸 */}
        <group ref={headRef} position={[0, 1.5, 0.18]}>
          <mesh scale={[1.04, 1, 1]} castShadow>
            <sphereGeometry args={[0.62, 26, 20]} />
            <primitive object={toonMat(P.skin)} attach="material" />
          </mesh>
          {/* 头发:一顶焦糖小帽 + 呆毛 */}
          <mesh position={[0, 0.24, -0.16]} scale={[1.08, 0.62, 1.02]}>
            <sphereGeometry args={[0.58, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <primitive object={toonMat(P.hair)} attach="material" />
          </mesh>
          <mesh position={[0.06, 0.66, -0.1]} scale={[0.5, 1.5, 0.5]}>
            <sphereGeometry args={[0.1, 10, 8]} />
            <primitive object={toonMat(P.hair)} attach="material" />
          </mesh>
          {/* 耳朵 */}
          {([-1, 1] as const).map(s => (
            <mesh key={s} position={[s * 0.6, 0, 0]} scale={[0.45, 0.8, 0.55]}>
              <sphereGeometry args={[0.15, 12, 10]} />
              <primitive object={toonMat(P.skin)} attach="material" />
            </mesh>
          ))}
          {/* 眼睛(黑瞳 + 白高光,贴脸正前;放大更萌) */}
          {([-1, 1] as const).map(s => (
            <group key={s} position={[s * 0.24, 0.1, 0.52]}>
              <mesh>
                <sphereGeometry args={[0.13, 14, 12]} />
                <primitive object={toonMat('#40313A')} attach="material" />
              </mesh>
              <mesh position={[0.05, 0.06, 0.09]}>
                <sphereGeometry args={[0.045, 10, 8]} />
                <meshBasicMaterial color="#FFFFFF" />
              </mesh>
            </group>
          ))}
          {/* 眉毛 */}
          {([-1, 1] as const).map(s => (
            <mesh key={s} position={[s * 0.22, 0.26, 0.55]} rotation={[0, 0, s * 0.15]} scale={[1, 0.4, 0.4]}>
              <sphereGeometry args={[0.08, 8, 6]} />
              <primitive object={toonMat(P.hair)} attach="material" />
            </mesh>
          ))}
          {/* 腮红(放大,贴脸正前更明显) */}
          {([-1, 1] as const).map(s => (
            <mesh key={s} position={[s * 0.44, -0.12, 0.44]} scale={[1, 0.75, 0.45]}>
              <sphereGeometry args={[0.16, 12, 10]} />
              <primitive object={toonMat('#FBA9A0', { transparent: true, opacity: 0.85 })} attach="material" />
            </mesh>
          ))}
          {/* 鼻子小圆点 */}
          <mesh position={[0, 0, 0.62]} scale={[1, 0.8, 0.8]}>
            <sphereGeometry args={[0.05, 10, 8]} />
            <primitive object={toonMat('#F5C9A8')} attach="material" />
          </mesh>
          {/* 微笑(半环)+ 小舌头 */}
          <mesh position={[0, -0.14, 0.56]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.1, 0.028, 8, 20, Math.PI]} />
            <primitive object={toonMat('#CE7A72')} attach="material" />
          </mesh>
          <mesh position={[0, -0.2, 0.55]} scale={[1, 0.6, 0.6]}>
            <sphereGeometry args={[0.06, 10, 8]} />
            <primitive object={toonMat('#F2A294')} attach="material" />
          </mesh>
        </group>

        {/* 小手臂(举在胸前) */}
        {([-1, 1] as const).map(s => (
          <mesh key={s} position={[s * 0.52, 0.18, 0.42]} castShadow>
            <sphereGeometry args={[0.16, 12, 10]} />
            <primitive object={toonMat(P.skin)} attach="material" />
          </mesh>
        ))}
      </group>

      {/* ===== 床顶挂饰:小云朵 + 小星星(慢旋转) ===== */}
      <group position={[0, 4.3, 0]} ref={cloudRef}>
        {/* 悬挂杆 */}
        <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0.4, 0]}>
          <capsuleGeometry args={[0.05, W - 0.4, 4, 8]} />
          <primitive object={toonMat(P.cribWoodD)} attach="material" />
        </mesh>
        {/* 三串挂件:小云 / 小星 / 小云 */}
        {([
          [-0.9, '#FFFFFF', 'cloud'], [0, '#FFE9A8', 'star'], [0.9, '#FFFFFF', 'cloud'],
        ] as Array<[number, string, string]>).map(([x, c, kind], i) => (
          <group key={i} position={[x, -0.35, 0]}>
            <mesh>
              <cylinderGeometry args={[0.015, 0.015, 0.7, 6]} />
              <meshBasicMaterial color="#C8B49A" />
            </mesh>
            {kind === 'cloud' ? (
              <group position={[0, -0.45, 0]}>
                <mesh>
                  <sphereGeometry args={[0.22, 12, 10]} />
                  <primitive object={toonMat(c)} attach="material" />
                </mesh>
                <mesh position={[0.18, -0.03, 0]}>
                  <sphereGeometry args={[0.15, 10, 8]} />
                  <primitive object={toonMat(c)} attach="material" />
                </mesh>
                <mesh position={[-0.16, -0.04, 0]}>
                  <sphereGeometry args={[0.13, 10, 8]} />
                  <primitive object={toonMat(c)} attach="material" />
                </mesh>
              </group>
            ) : (
              <mesh position={[0, -0.5, 0]} rotation={[0.5, 0, 0.3]}>
                <octahedronGeometry args={[0.16, 0]} />
                <primitive object={toonMat(c)} attach="material" />
              </mesh>
            )}
          </group>
        ))}
      </group>
    </group>
  );
}