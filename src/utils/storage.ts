// ============================================================
// utils/storage.ts — 工具函数
// id 生成、全类型今日统计、JSON 导出/导入、标签预设、文案
// ============================================================

import dayjs from 'dayjs';
import type { DayStats } from '../types';

// 生成简单唯一 ID(时间戳 + 随机后缀)
export function genId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

// ---- 今日统计(全类型) ------------------------------------------------
// feedings / sleeps / diapers / measures → 今日次数/奶量/睡眠/尿布/测量
export function computeDayStats(
  feedings: Array<{ amountMl: number; timestamp: number }>,
  sleeps: Array<{ startTs: number; durationMin?: number; endTs?: number }>,
  diapers: Array<{ kind: 'pee' | 'poop' | 'both'; timestamp: number }>,
  measures: Array<{ timestamp: number }>
): DayStats {
  const startOfToday = dayjs().startOf('day').valueOf();

  let feedCount = 0, feedMl = 0, lastFeedTs = 0;
  for (const f of feedings) {
    if (f.timestamp > lastFeedTs) lastFeedTs = f.timestamp;
    if (f.timestamp >= startOfToday) {
      feedCount += 1;
      feedMl += f.amountMl;
    }
  }

  let sleepCount = 0, sleepMin = 0;
  for (const sl of sleeps) {
    // 时长:endTs-startTs 优先,否则 durationMin
    const dur = sl.durationMin ?? (sl.endTs ? Math.round((sl.endTs - sl.startTs) / 60000) : 0);
    // 计入今日:入睡在今天(简化口径)
    if (sl.startTs >= startOfToday) {
      sleepCount += 1;
      sleepMin += dur;
    }
  }

  let diaperPee = 0, diaperPoop = 0;
  for (const d of diapers) {
    if (d.timestamp >= startOfToday) {
      if (d.kind === 'pee') diaperPee += 1;
      else if (d.kind === 'poop') diaperPoop += 1;
      else { diaperPee += 1; diaperPoop += 1; } // both
    }
  }

  const measureCount = measures.filter((m) => m.timestamp >= startOfToday).length;

  return { feedCount, feedMl, lastFeedTs, sleepCount, sleepMin, diaperPee, diaperPoop, measureCount };
}

// ---- JSON 导出/导入 ------------------------------------------------
export interface BackupPayload {
  app: 'newbaby';
  version: 2;
  exportedAt: string;
  baby?: unknown;
  data?: Record<string, unknown[]>; // v2:feedings/sleeps/... 全量
  feedings?: unknown[]; // 兼容 v1
}

// 构造导出数据
export function buildBackup(baby: unknown, data: Record<string, unknown[]>): BackupPayload {
  return {
    app: 'newbaby',
    version: 2,
    exportedAt: new Date().toISOString(),
    baby,
    data,
  };
}

export function downloadBlob(filename: string, content: string, mime = 'application/json'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// 解析导入的 JSON,失败抛错
export function parseBackup(json: string): { baby?: unknown; data?: Record<string, unknown[]> } {
  const obj = JSON.parse(json);
  if (!obj || typeof obj !== 'object') throw new Error('备份文件格式不正确');
  // v2:obj.data 是对象;v1:顶层 feedings 数组
  if (obj.data && typeof obj.data === 'object' && !Array.isArray(obj.data)) {
    return { baby: obj.baby, data: obj.data };
  }
  if (Array.isArray(obj.feedings)) {
    return { baby: obj.baby, data: { feedings: obj.feedings } };
  }
  throw new Error('备份文件格式不正确');
}

// ---- 可选标签预设 ---------------------------------------------------
export const FEED_TAG_OPTIONS = ['夜奶', '临睡', '出门', '加餐', '拍嗝后'] as const;
export const SLEEP_TAG_OPTIONS = ['午觉', '夜觉', '抱睡', '落地醒'] as const;

// ---- 文案映射 -------------------------------------------------------
export const METHOD_LABEL: Record<'breast' | 'bottle_breast' | 'formula', string> = {
  breast: '母乳亲喂',
  bottle_breast: '瓶喂母乳',
  formula: '配方奶',
};

export const SLEEP_QUALITY_LABEL: Record<'good' | 'ok' | 'restless', string> = {
  good: '😴 睡得香',
  ok: '🙂 一般',
  restless: '😵 翻来覆去',
};

export const DIAPER_KIND_LABEL: Record<'pee' | 'poop' | 'both', string> = {
  pee: '💦 嘘嘘',
  poop: '💩 便便',
  both: '💦💩 都有',
};

export const POOP_COLOR_OPTIONS = ['黄', '金黄', '绿', '褐', '黑', '稀水'] as const;

export const MEASURE_LABEL: Record<'weight' | 'length' | 'head', string> = {
  weight: '体重 (kg)',
  length: '身高 (cm)',
  head: '头围 (cm)',
};