// ============================================================
// scene/BabyRoomScene.tsx — 3D 婴儿房主场景(diorama 版)
// 漂浮小岛房间 + 木栅栏摇篮(宝宝) + 奶瓶 + 装饰物
// 参考作品:hexianWeb/island(漂浮岛 + Float 组件 + 氛围粒子)
// ============================================================
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import type { Group } from 'three';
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

export function BabyRoomScene(props: { onTapObject: (kind: any) => void }) {
  const tap = (kind: any) => props.onTapObject(kind);

  return (
    <group>
      {/* 灯光:白天高环境光暖调 + 暖主光 + 冷补光 */}
      <ambientLight intensity={1.1} color="#FFF6E8" />
      <directionalLight
        position={[6, 10, 6]}
        intensity={1.6}
        color="#FFF1DC"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-7, 5, -4]} intensity={0.5} color="#CFE6F8" />
      <pointLight position={[0, 5.5, 3]} intensity={0.4} color="#FFE8C8" distance={16} />

      <FloatingIsland>
        {/* 房间小岛(地台 + 三面墙 + 地毯) */}
        <RoomIsland />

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

        {/* 氛围微尘粒子(柔光漂浮,参考 island 的萤火虫) */}
        <Sparkles count={26} scale={[11, 6, 10]} position={[0, 3.5, -2]} size={2.2} speed={0.25} color="#FFE9B8" opacity={0.5} />
      </FloatingIsland>
    </group>
  );
}