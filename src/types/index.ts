// ============================================================
// types/index.ts — 数据模型定义(全部记录类型)
// 喂养/睡眠/尿布/测量/日记/里程碑 + 宝宝 + 统计
// ============================================================

// 喂养方式:母乳亲喂 / 瓶喂母乳 / 配方奶
export type FeedingMethod = 'breast' | 'bottle_breast' | 'formula';

// 喂养记录
export interface FeedingRecord {
  id: string;
  babyId: string;
  type: 'feeding';
  method: FeedingMethod;
  amountMl: number;
  durationMin?: number; // 可选:喂养时长(分钟)
  timestamp: number; // 毫秒时间戳
  note?: string;
  tags?: string[];
}

// 睡眠质量
export type SleepQuality = 'good' | 'ok' | 'restless';

// 睡眠记录(月亮)
export interface SleepRecord {
  id: string;
  babyId: string;
  type: 'sleep';
  startTs: number; // 入睡时间
  endTs?: number; // 醒来时间(空 = 还在睡)
  durationMin?: number; // 时长(分钟,由起止计算或手填)
  quality?: SleepQuality;
  note?: string;
  tags?: string[];
}

// 尿布类型
export type DiaperKind = 'pee' | 'poop' | 'both';

// 尿布记录(尿布台)
export interface DiaperRecord {
  id: string;
  babyId: string;
  type: 'diaper';
  kind: DiaperKind;
  color?: string; // 便便颜色(黄/绿/褐/黑/稀水)
  timestamp: number;
  note?: string;
}

// 测量指标
export type MeasureMetric = 'weight' | 'length' | 'head';

// 测量记录(身高尺)
export interface MeasureRecord {
  id: string;
  babyId: string;
  type: 'measure';
  metric: MeasureMetric;
  value: number;
  timestamp: number;
  note?: string;
}

// 日记(相框)
export interface DiaryRecord {
  id: string;
  babyId: string;
  type: 'diary';
  title: string;
  content?: string;
  mood?: string; // 表情
  photo?: string; // base64 照片(data URL),可选
  timestamp: number;
}

// 里程碑(成长树)
export interface MilestoneRecord {
  id: string;
  babyId: string;
  type: 'milestone';
  title: string;
  date: string; // YYYY-MM-DD
  note?: string;
}

// 宝宝资料
export interface Baby {
  id: string;
  name: string;
  gender: 'boy' | 'girl';
  birthday: string; // YYYY-MM-DD
}

// 今日统计(由各记录派生)
export interface DayStats {
  feedCount: number; // 今日喂养次数
  feedMl: number; // 今日总奶量(ml)
  lastFeedTs: number; // 最近喂养(0=无)
  sleepCount: number; // 今日睡眠次数
  sleepMin: number; // 今日睡眠总时长(分)
  diaperPee: number; // 今日嘘嘘次数
  diaperPoop: number; // 今日便便次数
  measureCount: number; // 今日测量次数
}

// 场景可点击的物体类型
export type SceneObjectKind = 'bottle' | 'moon' | 'diaper' | 'ruler' | 'photo' | 'tree' | 'cradle';

// 打开的面板配置
export interface PanelState {
  open: boolean;
  kind: SceneObjectKind | null;
}