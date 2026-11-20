// ============================================================
// scene/RoomIsland.tsx — 漂浮 diorama 房间小岛
// 参考作品:hexianWeb/island(圆形地台 + 三面墙 + 日夜切换)
// 三面墙 + 圆形地台 + 圆形地毯 + 踢脚线,漂浮感 diorama 构图
// ============================================================
import { RoundedBox } from '@react-three/drei';
import { P, toonMat } from './toon';

// 圆形地台小岛(带厚度,像一块切下来的蛋糕/小岛漂在空中)
function IslandSlab() {
  return (
    <group>
      {/* 地台主体(圆柱,厚底) */}
      <mesh position={[0, -0.4, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[7.2, 6.6, 0.9, 48]} />
        <primitive object={toonMat(P.slab)} attach="material" />
      </mesh>
      {/* 底部土层(深一号,双层结构更立体) */}
      <mesh position={[0, -1.15, 0]} castShadow>
        <cylinderGeometry args={[6.6, 6.0, 0.7, 48]} />
        <primitive object={toonMat('#D8A468')} attach="material" />
      </mesh>
      {/* 最底小土块(尖底,漂浮岛收尾) */}
      <mesh position={[0, -1.75, 0]} castShadow>
        <coneGeometry args={[6.0, 1.4, 48]} />
        <primitive object={toonMat('#C08F55')} attach="material" />
      </mesh>
    </group>
  );
}

// L 型三面墙(后 + 左 + 右,无天花板,视野通透)
function Walls() {
  const H = 7.5; // 墙高
  const T = 0.45; // 墙厚
  return (
    <group>
      {/* 后墙 */}
      <mesh position={[0, H / 2, -7.1]} castShadow receiveShadow>
        <boxGeometry args={[13.5, H, T]} />
        <primitive object={toonMat(P.wallBack)} attach="material" />
      </mesh>
      {/* 左墙 */}
      <mesh position={[-6.75, H / 2, -3.4]} castShadow receiveShadow>
        <boxGeometry args={[T, H, 7.5]} />
        <primitive object={toonMat(P.wallLeft)} attach="material" />
      </mesh>
      {/* 右墙 */}
      <mesh position={[6.75, H / 2, -3.4]} castShadow receiveShadow>
        <boxGeometry args={[T, H, 7.5]} />
        <primitive object={toonMat(P.wallLeft)} attach="material" />
      </mesh>
      {/* 踢脚线(奶油白,三面) */}
      <mesh position={[0, 0.28, -6.82]}>
        <boxGeometry args={[13.5, 0.56, 0.14]} />
        <primitive object={toonMat(P.baseboard)} attach="material" />
      </mesh>
      <mesh position={[-6.47, 0.28, -3.4]}>
        <boxGeometry args={[0.14, 0.56, 7.5]} />
        <primitive object={toonMat(P.baseboard)} attach="material" />
      </mesh>
      <mesh position={[6.47, 0.28, -3.4]}>
        <boxGeometry args={[0.14, 0.56, 7.5]} />
        <primitive object={toonMat(P.baseboard)} attach="material" />
      </mesh>
      {/* 左墙圆形窗(雾蓝窗框 + 天空色窗芯) */}
      <group position={[-6.45, 4.2, -3.4]}>
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <cylinderGeometry args={[1.5, 1.5, 0.5, 32]} />
          <primitive object={toonMat('#FFFDF6')} attach="material" />
        </mesh>
        <mesh rotation={[0, Math.PI / 2, 0]} position={[-0.05, 0, 0]}>
          <cylinderGeometry args={[1.25, 1.25, 0.55, 32]} />
          <primitive object={toonMat('#BFE8F5')} attach="material" />
        </mesh>
        {/* 窗棂十字 */}
        <mesh rotation={[Math.PI / 2, Math.PI / 2, 0]} position={[-0.1, 0, 0]}>
          <boxGeometry args={[0.06, 2.5, 0.14]} />
          <primitive object={toonMat('#FFFDF6')} attach="material" />
        </mesh>
        <mesh position={[-0.1, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <boxGeometry args={[0.06, 0.14, 2.5]} />
          <primitive object={toonMat('#FFFDF6')} attach="material" />
        </mesh>
      </group>
    </group>
  );
}

// 圆形大地毯(同心三色,视觉锚定中心)
function Rug() {
  return (
    <group position={[0.4, 0.03, -0.2]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[3.6, 48]} />
        <primitive object={toonMat(P.rugA)} attach="material" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} receiveShadow>
        <ringGeometry args={[2.5, 3.1, 48]} />
        <primitive object={toonMat(P.rugB)} attach="material" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.024, 0]} receiveShadow>
        <circleGeometry args={[2.4, 48]} />
        <primitive object={toonMat(P.rugC)} attach="material" />
      </mesh>
    </group>
  );
}

// 地台底部挂小草/小石头(漂浮岛细节)
function HangingBits() {
  const bits: Array<[number, number, number]> = [
    [3.2, -1.5, 2.1], [-2.8, -1.35, 2.4], [1.5, -1.6, -2.8], [-3.6, -1.45, -1.2],
    [4.6, -1.4, -1.6], [-1.4, -1.55, 3.4], [0.6, -1.65, 3.8],
  ];
  return (
    <group>
      {bits.map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]}>
          <dodecahedronGeometry args={[0.14 + (i % 3) * 0.05, 0]} />
          <primitive object={toonMat(i % 2 ? '#C08F55' : '#8CCF9A')} attach="material" />
        </mesh>
      ))}
    </group>
  );
}

// 组合:地台 + 墙 + 地毯
export function RoomIsland() {
  return (
    <group>
      <IslandSlab />
      <Walls />
      <Rug />
      <HangingBits />
      {/* 岛下软阴影(贴地大渐隐圆,增强漂浮感) — 用深色圆片 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -6.2, 0]}>
        <circleGeometry args={[5.5, 48]} />
        <meshBasicMaterial color="#E8CBA8" transparent opacity={0.5} />
      </mesh>
    </group>
  );
}

// 便捷输出 RoundedBox 供其他组件使用(drei 圆角盒:卡通必备)
export { RoundedBox };