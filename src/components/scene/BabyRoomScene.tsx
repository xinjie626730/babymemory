// ============================================================
// scene/BabyRoomScene.tsx — 3D 婴儿房主场景 (v2 增强版)
// 漂浮小岛 + 精美摇篮 + 环境特效(萤火虫+体积光+彩色点光)
// ============================================================
import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import type { Group, Points } from 'three';
import * as THREE from 'three';
import { RoomIsland } from './RoomIsland';
import { Cradle } from './Cradle';
import { MilkBottle } from './MilkBottle';
import {
  MoonSleepZone, DiaperStation, GrowthRuler, PhotoFrame, GrowthTree,
  Bunting, Balloons, Cloud,
} from './DecorObjects';

// 整个小岛轻微呼吸浮动(diorama 漂浮感)
function FloatingIsland({ children }: { children: React.ReactNode }) {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ref.current) {
      ref.current.position.y = Math.sin(t * 0.5) * 0.18;
      ref.current.rotation.z = Math.sin(t * 0.35) * 0.004;
    }
  });
  return <group ref={ref}>{children}</group>;
}

// ===== 萤火虫粒子系统 =====
function Fireflies({ count = 40 }: { count?: number }) {
  const ref = useRef<Points>(null);

  const [positions, colors] = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // 随机分布在房间内
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = Math.random() * 6 + 1;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 12;
      // 暖黄色到绿色的渐变
      const color = new THREE.Color().setHSL(0.12 + Math.random() * 0.08, 0.9, 0.6);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }
    return [positions, colors];
  }, [count]);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    const positions = ref.current.geometry.attributes.position.array as Float32Array;

    // 萤火虫飘动动画
    for (let i = 0; i < count; i++) {
      const idx = i * 3;
      const baseY = positions[idx + 1];
      positions[idx] += Math.sin(t * 0.5 + i) * 0.003;
      positions[idx + 1] = baseY + Math.sin(t * 0.8 + i * 0.5) * 0.01;
      positions[idx + 2] += Math.cos(t * 0.4 + i * 0.7) * 0.003;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={count}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.15}
        vertexColors
        transparent
        opacity={0.8}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// ===== 体积光束（从窗户射入） =====
function VolumetricLight() {
  return (
    <group position={[-6.5, 4, -3.4]}>
      {/* 光束（半透明的锥体） */}
      <mesh rotation={[0, Math.PI / 2, -0.3]}>
        <coneGeometry args={[2.5, 10, 4, 1, true]} />
        <meshBasicMaterial
          color="#FFE8C8"
          transparent
          opacity={0.08}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* 光束核心（更亮） */}
      <mesh rotation={[0, Math.PI / 2, -0.3]}>
        <coneGeometry args={[1.2, 10, 4, 1, true]} />
        <meshBasicMaterial
          color="#FFF4E0"
          transparent
          opacity={0.12}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

export function BabyRoomScene(props: { onTapObject: (kind: any) => void }) {
  const tap = (kind: any) => props.onTapObject(kind);

  return (
    <group>
      {/* ===== 增强灯光系统 ===== */}
      <ambientLight intensity={1.2} color="#FFF6E8" />
      <directionalLight
        position={[6, 10, 6]}
        intensity={1.8}
        color="#FFF1DC"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-7, 5, -4]} intensity={0.6} color="#CFE6F8" />

      {/* 彩色点光源（营造氛围） */}
      <pointLight position={[0, 5.5, 3]} intensity={0.5} color="#FFE8C8" distance={16} />
      <pointLight position={[-4, 3, -2]} intensity={0.6} color="#FFD4A8" distance={10} />
      <pointLight position={[4, 2, 2]} intensity={0.4} color="#FFC8E8" distance={12} />
      <pointLight position={[-2, 4, 3]} intensity={0.3} color="#C8E8FF" distance={10} />

      <FloatingIsland>
        {/* 房间小岛(地台 + 三面墙 + 地毯) */}
        <RoomIsland />

        {/* 体积光束 */}
        <VolumetricLight />

        {/* 摇篮(含卡通宝宝),房间中心主角 */}
        <Cradle position={[0, 0, -0.9]} rotationY={0.18} />

        {/* 奶瓶:核心交互物,摇篮右前,悬浮 */}
        <group position={[2.35, 1.35, 1.15]} scale={1.25}>
          <MilkBottle position={[0, 0, 0]} onClick={() => tap('bottle')} />
        </group>

        {/* 月亮睡眠区(左上,悬浮发光) */}
        <group position={[-4.2, 3.6, -2.4]}>
          <MoonSleepZone onClick={() => tap('moon')} />
        </group>

        {/* 尿布台(右侧) */}
        <group position={[4.3, 0, -0.6]} rotation={[0, -0.5, 0]}>
          <DiaperStation onClick={() => tap('diaper')} />
        </group>

        {/* 身高尺(左墙边) */}
        <group position={[-5.2, 0, -1.2]} rotation={[0, 0.8, 0]}>
          <GrowthRuler onClick={() => tap('ruler')} />
        </group>

        {/* 相框(右墙) */}
        <group position={[6.45, 3.8, -2.6]} rotation={[0, -Math.PI / 2, 0]}>
          <PhotoFrame onClick={() => tap('photo')} />
        </group>

        {/* 成长树(左前角) */}
        <group position={[-4.6, 0, 1.8]}>
          <GrowthTree onClick={() => tap('tree')} />
        </group>

        {/* 装饰:墙彩旗 + 角落气球 + 两朵云 */}
        <Bunting position={[-2.4, 5.2, -6.75]} />
        <Balloons position={[3.6, 3.9, 1.6]} />
        <Cloud position={[-3.2, 6.4, -5.6]} scale={1.15} />
        <Cloud position={[3.4, 6.9, -5.2]} scale={0.9} />

        {/* ===== 环境粒子效果 ===== */}
        {/* 氛围微尘粒子（原有的，更密集） */}
        <Sparkles count={40} scale={[11, 6, 10]} position={[0, 3.5, -2]} size={2.5} speed={0.3} color="#FFE9B8" opacity={0.6} />

        {/* 萤火虫粒子 */}
        <Fireflies count={50} />
      </FloatingIsland>
    </group>
  );
}