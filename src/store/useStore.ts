// ============================================================
// store/useStore.ts — 全局状态(Zustand + persist → localStorage)
// 宝宝资料 + 喂养/睡眠/尿布/测量/日记/里程碑 全记录
// ============================================================
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Baby,
  FeedingRecord, SleepRecord, DiaperRecord, MeasureRecord, DiaryRecord, MilestoneRecord,
  SceneObjectKind,
} from '../types';
import { DEFAULT_BABY } from '../data/babies';
import {
  genId, buildBackup, downloadBlob, parseBackup, computeDayStats,
} from '../utils/storage';

interface AppState {
  baby: Baby;
  feedings: FeedingRecord[];
  sleeps: SleepRecord[];
  diapers: DiaperRecord[];
  measures: MeasureRecord[];
  diaries: DiaryRecord[];
  milestones: MilestoneRecord[];

  panelOpen: boolean;
  activeObject: SceneObjectKind | null;
  celebrateTick: number; // 保存成功特效信号

  // ---- actions ----
  setBaby: (baby: Baby) => void;

  addFeeding: (input: Omit<FeedingRecord, 'id' | 'type' | 'babyId'>) => FeedingRecord;
  addSleep: (input: Omit<SleepRecord, 'id' | 'type' | 'babyId'>) => SleepRecord;
  addDiaper: (input: Omit<DiaperRecord, 'id' | 'type' | 'babyId'>) => DiaperRecord;
  addMeasure: (input: Omit<MeasureRecord, 'id' | 'type' | 'babyId'>) => MeasureRecord;
  addDiary: (input: Omit<DiaryRecord, 'id' | 'type' | 'babyId'>) => DiaryRecord;
  addMilestone: (input: Omit<MilestoneRecord, 'id' | 'type' | 'babyId'>) => MilestoneRecord;

  removeRecord: (type: 'feeding' | 'sleep' | 'diaper' | 'measure' | 'diary' | 'milestone', id: string) => void;

  openPanel: (kind: SceneObjectKind | null) => void;
  closePanel: () => void;
  triggerCelebrate: () => void;
  exportJSON: () => void;
  importJSON: (file: File) => Promise<{ ok: boolean; count?: number; error?: string }>;
}

// 各记录类型的 key 映射(用于通用删除/导入)
const LIST_KEY = {
  feeding: 'feedings',
  sleep: 'sleeps',
  diaper: 'diapers',
  measure: 'measures',
  diary: 'diaries',
  milestone: 'milestones',
} as const;

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      baby: DEFAULT_BABY,
      feedings: [],
      sleeps: [],
      diapers: [],
      measures: [],
      diaries: [],
      milestones: [],

      panelOpen: false,
      activeObject: null,
      celebrateTick: 0,

      setBaby: (baby) => set({ baby }),

      // ---- 通用新增构造 ----
      addFeeding: (input) => {
        const rec: FeedingRecord = { ...input, id: genId(), type: 'feeding', babyId: get().baby.id };
        set((s) => ({ feedings: [rec, ...s.feedings] }));
        return rec;
      },
      addSleep: (input) => {
        const rec: SleepRecord = { ...input, id: genId(), type: 'sleep', babyId: get().baby.id };
        set((s) => ({ sleeps: [rec, ...s.sleeps] }));
        return rec;
      },
      addDiaper: (input) => {
        const rec: DiaperRecord = { ...input, id: genId(), type: 'diaper', babyId: get().baby.id };
        set((s) => ({ diapers: [rec, ...s.diapers] }));
        return rec;
      },
      addMeasure: (input) => {
        const rec: MeasureRecord = { ...input, id: genId(), type: 'measure', babyId: get().baby.id };
        set((s) => ({ measures: [rec, ...s.measures] }));
        return rec;
      },
      addDiary: (input) => {
        const rec: DiaryRecord = { ...input, id: genId(), type: 'diary', babyId: get().baby.id };
        set((s) => ({ diaries: [rec, ...s.diaries] }));
        return rec;
      },
      addMilestone: (input) => {
        const rec: MilestoneRecord = { ...input, id: genId(), type: 'milestone', babyId: get().baby.id };
        set((s) => ({ milestones: [rec, ...s.milestones] }));
        return rec;
      },

      // 通用删除(按类型分发)
      removeRecord: (type, id) => {
        const key = LIST_KEY[type];
        set((s) => ({ [key]: (s[key] as Array<{ id: string }>).filter((r) => r.id !== id) } as any));
      },

      openPanel: (kind) => set({ panelOpen: true, activeObject: kind }),
      closePanel: () => set({ panelOpen: false, activeObject: null }),
      triggerCelebrate: () => set((s) => ({ celebrateTick: s.celebrateTick + 1 })),

      // 导出全部数据
      exportJSON: () => {
        const { baby, feedings, sleeps, diapers, measures, diaries, milestones } = get();
        const payload = buildBackup(baby, { feedings, sleeps, diapers, measures, diaries, milestones });
        downloadBlob('newbaby-backup.json', JSON.stringify(payload, null, 2));
      },

      // 导入(合并校验过的记录)
      importJSON: async (file) => {
        try {
          const text = await file.text();
          const parsed = parseBackup(text);
          const data = parsed.data as Record<string, unknown[]>;
          const patch: Partial<AppState> = {};
          let count = 0;
          // 逐列表校验:必须含 id 才收
          (['feedings', 'sleeps', 'diapers', 'measures', 'diaries', 'milestones'] as const).forEach((k) => {
            const arr = Array.isArray(data[k]) ? (data[k] as Array<Record<string, unknown>>).filter((r) => r && typeof r === 'object' && r.id) : [];
            (patch as any)[k] = arr;
            count += arr.length;
          });
          if (parsed.baby && typeof parsed.baby === 'object') {
            patch.baby = { ...get().baby, ...(parsed.baby as Partial<Baby>) };
          }
          set(patch as any);
          return { ok: true, count };
        } catch (e) {
          return { ok: false, error: e instanceof Error ? e.message : '导入失败' };
        }
      },
    }),
    {
      name: 'newbaby-store',
      version: 3, // 数据结构:全记录类型
      migrate: (persisted: any, _v) => {
        // 从 v1(只有 feedings)→ v2/v3(全记录) 逐步兜底
        return {
          ...persisted,
          sleeps: persisted.sleeps ?? [],
          diapers: persisted.diapers ?? [],
          measures: persisted.measures ?? [],
          diaries: persisted.diaries ?? [],
          milestones: persisted.milestones ?? [],
        };
      },
    }
  )
);

// 派生:今日统计
export const selectDayStats = (s: Pick<AppState, 'feedings' | 'sleeps' | 'diapers' | 'measures'>) =>
  computeDayStats(s.feedings, s.sleeps, s.diapers, s.measures);