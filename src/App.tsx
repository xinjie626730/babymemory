// ============================================================
// App.tsx — 应用根组件(底部导航多页结构)
// Tab1 房间(3D 全屏 + 顶部统计条) / Tab2 记录 / Tab3 统计 / Tab4 我的
// 六种记录表单弹层 + 单类型记录列表面板 全局可弹
// ============================================================
import { useState, useEffect, useCallback } from 'react';
import SceneCanvas from './components/SceneCanvas';
import { TodayPanel } from './components/hud/TodayPanel';
import { BottomNav, type TabKey } from './components/hud/BottomNav';
import { RecordsPage } from './components/pages/RecordsPage';
import { StatsPage } from './components/pages/StatsPage';
import { GrowthPage } from './components/pages/GrowthPage';
import { MePage } from './components/pages/MePage';
import { Toast } from './components/hud/Toast';
import { FeedingFormPanel } from './components/forms/FeedingFormPanel';
import { SleepFormPanel } from './components/forms/SleepFormPanel';
import { DiaperFormPanel } from './components/forms/DiaperFormPanel';
import { MeasureFormPanel } from './components/forms/MeasureFormPanel';
import { DiaryFormPanel } from './components/forms/DiaryFormPanel';
import { MilestoneFormPanel } from './components/forms/MilestoneFormPanel';
import { BabySetupPanel } from './components/forms/BabySetupPanel';
import { RecordListPanel, type RecordKind } from './components/hud/RecordListPanel';
import { useStore } from './store/useStore';
import type { SceneObjectKind } from './types';
import type { AllRecordKind } from './utils/timeline';

// 物体 → 面板类型(全部已实现)
type PanelKind = 'feeding' | 'sleep' | 'diaper' | 'measure' | 'diary' | 'milestone';
const PANEL_OF: Record<Exclude<SceneObjectKind, 'cradle'>, PanelKind> = {
  bottle: 'feeding',
  moon: 'sleep',
  diaper: 'diaper',
  ruler: 'measure',
  photo: 'diary',
  tree: 'milestone',
};

export default function App() {
  const { panelOpen, activeObject, closePanel } = useStore((s) => ({
    panelOpen: s.panelOpen,
    activeObject: s.activeObject,
    closePanel: s.closePanel,
  }));

  // 调试:?nod3d=1 跳过 3D 渲染(供 headless dump-dom 等无 rAF 场景使用)
  const no3d = new URLSearchParams(location.search).has('nod3d');

  // ---- 页面 Tab 状态 ----
  const [tab, setTab] = useState<TabKey>('room');
  // 记录页筛选(点统计格从 3D 页跳转时设置)
  const [recordsFilter, setRecordsFilter] = useState<AllRecordKind | 'all'>('all');
  // 统计页「查看全部」→ 单类型完整列表(全局弹层)
  const [listOpen, setListOpen] = useState<RecordKind | null>(null);

  const [toast, setToast] = useState<{ msg: string; key: number } | null>(null);
  const [babySetupOpen, setBabySetupOpen] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToast((prev) => ({ msg, key: (prev?.key ?? 0) + 1 }));
  }, []);

  // 调试:URL ?records=feeding 直开记录页并筛类型;?tab=xxx 直开对应 Tab
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const r = q.get('records');
    if (r && ['feeding', 'sleep', 'diaper', 'measure'].includes(r)) {
      setRecordsFilter(r as AllRecordKind);
      setTab('records');
    }
    const t = q.get('tab') as TabKey | null;
    if (t && ['room', 'records', 'stats', 'growth', 'me'].includes(t)) setTab(t);
  }, []);

  // 摇篮点击 → 引导提示
  useEffect(() => {
    if (panelOpen && activeObject && activeObject === 'cradle') {
      showToast('👶 点旁边的奶瓶/月亮/尿布台来记录哦');
      closePanel();
    }
  }, [panelOpen, activeObject, closePanel, showToast]);

  const panelKind: PanelKind | null =
    panelOpen && activeObject && activeObject !== 'cradle' ? PANEL_OF[activeObject] : null;

  return (
    <div className="flex flex-col h-[100dvh] w-full overflow-hidden bg-cream">
      {/* ===== 页面区 ===== */}
      <div className="flex-1 relative overflow-hidden">
        {/* Tab1 房间(3D 全屏) */}
        {tab === 'room' && (
          <>
            <div className="absolute inset-0">
              {no3d ? (
                // 调试占位(无 rAF 循环,便于 headless 抓 DOM)
                <div className="flex items-center justify-center h-full text-warmTextSoft bg-cream">3D 场景(调试跳过)</div>
              ) : (
                <SceneCanvas />
              )}
            </div>
            {/* 顶部统计条(薄卡,不挡场景主景) */}
            <TodayPanel
              onOpenBabySetup={() => { closePanel(); setBabySetupOpen(true); }}
              onShowToast={showToast}
              // 点统计格 → 跳转「记录」页并设筛选
              onOpenRecords={(kind) => { closePanel(); setRecordsFilter(kind); setTab('records'); }}
            />
          </>
        )}

        {/* Tab2 记录页 */}
        {tab === 'records' && (
          <RecordsPage
            filter={recordsFilter}
            onChangeFilter={setRecordsFilter}
            onShowToast={showToast}
          />
        )}

        {/* Tab3 统计页 */}
        {tab === 'stats' && (
          <StatsPage
            onOpenRecords={(kind) => { closePanel(); setListOpen(kind); }}
          />
        )}

        {/* Tab 生长曲线页 */}
        {tab === 'growth' && <GrowthPage />}

        {/* Tab4 我的页 */}
        {tab === 'me' && (
          <MePage
            onEditBaby={() => setBabySetupOpen(true)}
            onShowToast={showToast}
          />
        )}

        {/* ---- 全局弹层:六种记录表单 ---- */}
        {panelKind === 'feeding' && <FeedingFormPanel />}
        {panelKind === 'sleep' && <SleepFormPanel />}
        {panelKind === 'diaper' && <DiaperFormPanel />}
        {panelKind === 'measure' && <MeasureFormPanel />}
        {panelKind === 'diary' && <DiaryFormPanel />}
        {panelKind === 'milestone' && <MilestoneFormPanel />}

        {/* ---- 单类型完整列表(统计页/记录页用) ---- */}
        {listOpen && (
          <RecordListPanel
            kind={listOpen}
            onClose={() => setListOpen(null)}
            onShowToast={showToast}
          />
        )}

        {/* ---- 宝宝设置弹窗 ---- */}
        {babySetupOpen && (
          <div className="absolute inset-0 z-30 flex items-center justify-center">
            <BabySetupPanel
              onClose={() => setBabySetupOpen(false)}
              onSave={(msg) => showToast(msg.startsWith('请') ? msg : msg)}
            />
          </div>
        )}

        {/* ---- Toast ---- */}
        {toast && <Toast msg={toast.msg} toastKey={toast.key} onDone={() => setToast(null)} />}
      </div>

      {/* ===== 底部导航(四模块) ===== */}
      <BottomNav tab={tab} onChange={setTab} />
    </div>
  );
}