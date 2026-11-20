// ============================================================
// utils/timeline.ts — 记录聚合工具(供记录页/统计页/悬浮卡共用)
// 六类记录 → 统一时间线条目 + 按天分组 + 日期标签
// ============================================================
import dayjs from 'dayjs';
import type {
  FeedingRecord, SleepRecord, DiaperRecord, MeasureRecord, DiaryRecord, MilestoneRecord,
} from '../types';
import { METHOD_LABEL, SLEEP_QUALITY_LABEL, DIAPER_KIND_LABEL, MEASURE_LABEL } from './storage';

// 记录类型(全部六类)
export type AllRecordKind = 'feeding' | 'sleep' | 'diaper' | 'measure' | 'diary' | 'milestone';

// 统一时间线条目
export interface TimelineItem {
  key: string;
  ts: number;
  icon: string;
  main: string;
  sub: string;
  kind: AllRecordKind;
}

// 六类记录 → 统一时间线（按 ts 倒序）
export function buildTimeline(input: {
  feedings: FeedingRecord[];
  sleeps: SleepRecord[];
  diapers: DiaperRecord[];
  measures: MeasureRecord[];
  diaries: DiaryRecord[];
  milestones: MilestoneRecord[];
}): TimelineItem[] {
  return [
    ...input.feedings.map((r: FeedingRecord): TimelineItem => ({
      key: r.id, ts: r.timestamp, kind: 'feeding',
      icon: r.method === 'formula' ? '🍼' : '🤱',
      main: `${METHOD_LABEL[r.method]}${r.amountMl > 0 ? ` ${r.amountMl}ml` : ''}`,
      sub: [r.durationMin ? `${r.durationMin}min` : '', r.note ?? '', ...(r.tags ?? []).map(t => `#${t}`)].filter(Boolean).join(' · '),
    })),
    ...input.sleeps.map((r: SleepRecord): TimelineItem => ({
      key: r.id, ts: r.startTs, kind: 'sleep',
      icon: '🌙',
      main: r.durationMin ? `睡了 ${r.durationMin} 分钟` : '还在睡',
      sub: [dayjs(r.startTs).format('HH:mm') + ' 入睡', r.quality ? SLEEP_QUALITY_LABEL[r.quality] : '', ...(r.tags ?? []).map(t => `#${t}`)].filter(Boolean).join(' · '),
    })),
    ...input.diapers.map((r: DiaperRecord): TimelineItem => ({
      key: r.id, ts: r.timestamp, kind: 'diaper',
      icon: r.kind === 'pee' ? '💦' : r.kind === 'poop' ? '💩' : '🧻',
      main: DIAPER_KIND_LABEL[r.kind] + (r.color ? ` · ${r.color}` : ''),
      sub: r.note ?? '',
    })),
    ...input.measures.map((r: MeasureRecord): TimelineItem => ({
      key: r.id, ts: r.timestamp, kind: 'measure',
      icon: r.metric === 'weight' ? '⚖️' : r.metric === 'length' ? '📏' : '🎯',
      main: `${MEASURE_LABEL[r.metric]} ${r.value}`,
      sub: r.note ?? '',
    })),
    ...input.diaries.map((r: DiaryRecord): TimelineItem => ({
      key: r.id, ts: r.timestamp, kind: 'diary',
      icon: r.mood ?? '🖼',
      main: r.title,
      // 带照片的日记:sub 前加 📷 标记
      sub: (r.photo ? '📷 ' : '') + (r.content ?? ''),
    })),
    ...input.milestones.map((r: MilestoneRecord): TimelineItem => ({
      key: r.id, ts: dayjs(r.date).valueOf() || Date.now(), kind: 'milestone',
      icon: '🌟',
      main: r.title,
      sub: r.date,
    })),
  ].sort((a, b) => b.ts - a.ts);
}

// 日期分组标签:今天 / 昨天 / X月X日
export function dayLabel(ts: number): string {
  const d = dayjs(ts);
  const today = dayjs();
  if (d.isSame(today, 'day')) return '今天';
  if (d.isSame(today.subtract(1, 'day'), 'day')) return '昨天';
  return d.format('M月D日');
}

// 按天分组(保持时间顺序)
export function groupByDay(items: TimelineItem[]): Array<{ label: string; items: TimelineItem[] }> {
  const groups: Array<{ label: string; items: TimelineItem[] }> = [];
  for (const it of items) {
    const label = dayLabel(it.ts);
    const last = groups[groups.length - 1];
    if (last && last.label === label) last.items.push(it);
    else groups.push({ label, items: [it] });
  }
  return groups;
}