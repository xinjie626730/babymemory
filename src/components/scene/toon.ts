// ============================================================
// scene/toon.ts — 全局卡通渲染配置(参考 three.js 官方 webgl_materials_toon)
// RedFormat 一维渐变 + NearestFilter → 干净的卡通明暗档位
// ============================================================
import * as THREE from 'three';

// 三档渐变:暗部不死黑(90),中间(170),亮部(255) → 温和卡通
const STEPS = new Uint8Array([90, 170, 255]);

// 官方示例同款:DataTexture + RedFormat 一维渐变
export const TOON_GRADIENT = new THREE.DataTexture(
  STEPS,
  STEPS.length,
  1,
  THREE.RedFormat
);
TOON_GRADIENT.minFilter = THREE.NearestFilter; // 档位干脆利落
TOON_GRADIENT.magFilter = THREE.NearestFilter;
TOON_GRADIENT.needsUpdate = true;

// 卡通描边色(暖深棕,配奶油底色不脏)
export const OUTLINE_COLOR = '#6B4F3A';
export const OUTLINE_THICK = 0.028;

// ---------- 房间配色(饱和粉彩 + 深浅分明) ----------
export const P = {
  // 房间
  slab: '#F2C894',      // 漂浮小岛地板
  wallBack: '#FBE3D2',  // 后墙:奶油桃
  wallLeft: '#D8E9F6',  // 左墙:雾蓝
  baseboard: '#FFFDF6', // 踢脚线
  rugA: '#FFE4EE',      // 地毯外圈
  rugB: '#FFC9DE',      // 地毯环
  rugC: '#FFF7EA',      // 地毯内芯
  // 摇篮
  cribWood: '#E8A876',
  cribWoodD: '#C9855A',
  basketCloth: '#FFE1E7',
  mattress: '#FFF6E8',
  blanket: '#FFD98E',
  pillow: '#FFFEFA',
  // 宝宝
  skin: '#FFE3C9',
  hair: '#8A5A38',
  suit: '#9CD1B6',
  // 奶瓶
  milk: '#FFF4DC',
  nipple: '#FFB3A0',
  cap: '#8FD5C8',
  // 装饰
  balloonA: '#FFA8C5',
  balloonB: '#A3CDF5',
  balloonC: '#FFDE8A',
  moon: '#FFE9A8',
  cloud: '#FFFFFF',
  trunk: '#9E6B47',
  crown: '#8CCF9A',
  fruit: '#FF9AAE',
} as const;

// ---------- 卡通材质工厂(全场景共用) ----------
export function toonMat(
  color: string,
  opt: Partial<THREE.MeshToonMaterialParameters> = {}
) {
  return new THREE.MeshToonMaterial({ color, gradientMap: TOON_GRADIENT, ...opt });
}