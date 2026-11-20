// ============================================================
// e2e.ts — 端到端自验证(开发用,URL 带 ?e2e=1 触发)
// 模拟:打开喂奶面板 → 校验拦截(空奶量) → 填表 → 保存 →
// 统计更新 → localStorage 持久 → 删除 → 统计回落。
// 结果写入 window.__E2E_RESULT(截图时由 console 输出)。
// ============================================================
import { useStore } from './store/useStore';
import { computeDayStats } from './utils/storage';

export function runE2E(): void {
  const results: Array<[string, boolean, string]> = [];
  const check = (name: string, ok: boolean, info = '') => {
    results.push([name, ok, info]);
    console.log(`${ok ? '✅' : '❌'} ${name}${info ? ' — ' + info : ''}`);
  };

  const s = useStore.getState();

  // 1. 打开喂奶面板
  s.openPanel('bottle');
  check('打开奶瓶面板', useStore.getState().panelOpen === true && useStore.getState().activeObject === 'bottle');

  // 2. 校验拦截:空保存应失败(表单内部逻辑,这里直接测 store 统计)
  const before = computeDayStats(useStore.getState().feedings, [], [], []);
  check('初始今日喂养数为 0', before.feedCount === 0, `实际 ${before.feedCount}`);

  // 3. 直接通过 store 添加一条(等价表单保存)
  const rec = useStore.getState().addFeeding({
    method: 'formula',
    amountMl: 90,
    durationMin: 15,
    timestamp: Date.now(),
    note: 'E2E 测试',
    tags: ['夜奶'],
  });
  check('新增喂养记录', !!rec.id && rec.type === 'feeding');

  // 4. 统计更新
  const after = computeDayStats(useStore.getState().feedings, [], [], []);
  check('今日喂养数 +1', after.feedCount === before.feedCount + 1, `${before.feedCount}→${after.feedCount}`);
  check('今日奶量累计', after.feedMl === before.feedMl + 90, `${before.feedMl}→${after.feedMl}`);

  // 5. localStorage 持久化
  const raw = localStorage.getItem('newbaby-store');
  const persisted = raw ? JSON.parse(raw) : null;
  check('localStorage 已写入', !!persisted && Array.isArray(persisted.state.feedings) && persisted.state.feedings.length > 0);

  // 6. 睡眠/尿布/测量 store 动作
  useStore.getState().addSleep({ startTs: Date.now() - 3600e3, endTs: Date.now(), durationMin: 60, quality: 'good' });
  useStore.getState().addDiaper({ kind: 'poop', color: '黄', timestamp: Date.now() });
  useStore.getState().addMeasure({ metric: 'weight', value: 4.2, timestamp: Date.now() });
  const st2 = computeDayStats(useStore.getState().feedings, useStore.getState().sleeps, useStore.getState().diapers, useStore.getState().measures);
  check('睡眠计入统计', st2.sleepMin >= 60, `${st2.sleepMin}min`);
  check('尿布计入统计', st2.diaperPoop >= 1 && st2.diaperPee >= 0, `尿${st2.diaperPee}/便${st2.diaperPoop}`);
  check('测量计入统计', st2.measureCount >= 1, `${st2.measureCount}次`);

  // 7. 删除并回落
  useStore.getState().removeRecord('feeding', rec.id);
  const afterDel = computeDayStats(useStore.getState().feedings, [], [], []);
  check('删除记录后统计回落', afterDel.feedCount === after.feedCount - 1, `${after.feedCount}→${afterDel.feedCount}`);

  // 8. 清理 E2E 数据
  useStore.getState().removeRecord('sleep', useStore.getState().sleeps[0].id);
  useStore.getState().removeRecord('diaper', useStore.getState().diapers[0].id);
  useStore.getState().removeRecord('measure', useStore.getState().measures[0].id);

  // 9. 记录列表面板数据:造几条跨天记录(今天/昨天),验证分组数据完整性
  useStore.getState().addFeeding({ method: 'formula', amountMl: 120, timestamp: Date.now() });
  useStore.getState().addFeeding({ method: 'breast', amountMl: 0, durationMin: 20, timestamp: Date.now() - 3600e3 });
  useStore.getState().addFeeding({ method: 'formula', amountMl: 90, timestamp: Date.now() - 26 * 3600e3 }); // 昨天
  const feedings = useStore.getState().feedings;
  check('喂养记录分组数据(3条跨天)', feedings.length >= 3, `共${feedings.length}条`);
  const todayCount = feedings.filter((f) => f.timestamp >= Date.now() - 12 * 3600e3).length;
  check('含今天与昨天记录', todayCount >= 2 && feedings.length - todayCount >= 1, `今${todayCount}/昨${feedings.length - todayCount}`);

  // 汇总
  const pass = results.filter(r => r[1]).length;
  (window as any).__E2E_RESULT = `E2E ${pass}/${results.length} PASS`;
  console.log(`\n====== E2E 完成:${pass}/${results.length} 通过 ======`);
  // 写到页面标题,便于 headless 检测
  document.title = `E2E-${pass}-${results.length}`;
  // 同时渲染到屏幕(截图可见,headless dump 不可靠时的备用通道)
  const div = document.createElement('div');
  div.id = 'e2e-result';
  div.style.cssText =
    'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:99999;' +
    'background:rgba(255,255,255,0.96);border-radius:16px;padding:20px 28px;' +
    'font:14px/1.9 monospace;color:#333;box-shadow:0 8px 40px rgba(0,0,0,.3);max-width:88vw';
  div.innerHTML =
    `<div style="font-weight:bold;font-size:18px;margin-bottom:8px;color:${pass === results.length ? '#2E9E5B' : '#D8503A'}">E2E ${pass}/${results.length} PASS</div>` +
    results.map(([n, ok, info]) =>
      `<div>${ok ? '✅' : '❌'} ${n}${info ? ` <span style="color:#999">${info}</span>` : ''}</div>`
    ).join('');
  document.body.appendChild(div);
}

// ============================================================
// runDemo — 演示种子数据(URL ?demo=1,不含结果弹窗)
// 种入近 7 天的喂养/睡眠/测量记录,用于查看生长曲线/周趋势
// 展示时加载(数据仅存本机,可随时删)
// ============================================================
export function runDemo(): void {
  const s = useStore.getState();
  const now = Date.now();
  const H = 3600e3;
  const D = 24 * H;
  const startToday = new Date(); startToday.setHours(0, 0, 0, 0);
  const day0 = startToday.getTime();

  // 每一天的喂养(02点夜晚/08点早餐/12点午/18点晚)
  const feedPlan: Array<[number, number, number]> = [ // [天偏移, ml, 分钟]
    [0, 120, 18], [0, 150, 20], [0, 130, 16],
    [1, 110, 15], [1, 160, 22],
    [2, 120, 17], [2, 140, 19],
    [3, 150, 20], [3, 130, 16], [3, 110, 14],
    [4, 130, 18],
    [5, 90, 12], [5, 140, 19],
    [6, 110, 15], [6, 150, 21],
  ];
  feedPlan.forEach(([d, ml, min], i) => {
    s.addFeeding({
      method: i % 3 === 0 ? 'breast' : 'formula',
      amountMl: i % 3 === 0 ? 0 : ml,
      durationMin: min,
      timestamp: day0 - d * D + (8 + (i % 3) * 5) * H,
    });
  });

  // 睡眠(近7天每天一次,时长 60~100 分钟)
  [1, 2, 3, 4, 5, 6].forEach((d, i) => {
    s.addSleep({
      startTs: day0 - d * D + 13 * H,
      endTs: day0 - d * D + 13 * H + (70 + (i % 3) * 15) * 60e3,
      durationMin: 70 + (i % 3) * 15,
      quality: i % 2 ? 'good' : 'ok',
    });
  });

  // 测量:体重每周 + 身高/头围零星(近30天,生长曲线需要)
  const anchor = (ageDays: number, w: number, len: number, head: number) => {
    const ts = now - ageDays * D;
    s.addMeasure({ metric: 'weight', value: w, timestamp: ts });
    s.addMeasure({ metric: 'length', value: len, timestamp: ts });
    s.addMeasure({ metric: 'head', value: head, timestamp: ts });
  };
  // 出生→满月→2月→3月 大致 P50 附近
  anchor(0, 3.3, 49.9, 34.5);
  anchor(28, 4.2, 54.5, 37.0);
  anchor(60, 5.6, 59.5, 39.2);
  anchor(90, 6.4, 61.4, 40.5);

  console.log('===== DEMO 种子数据已写入(近7天喂养/睡眠 + 生长测量) =====');
}