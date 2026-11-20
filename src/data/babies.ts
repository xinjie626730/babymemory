// ============================================================
// data/babies.ts — 默认宝宝资料(首次打开时使用)
// ============================================================
import type { Baby } from '../types';

// 默认宝宝:昵称「小禾禾」,出生日期留空由用户在设置中填写
export const DEFAULT_BABY: Baby = {
  id: 'baby-default',
  name: '小禾禾',
  gender: 'boy',
  birthday: dayjsLocalToday(),
};

// 出生日期默认用今天(方便从未设置时直接可用)
function dayjsLocalToday(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}