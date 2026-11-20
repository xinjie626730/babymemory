// ============================================================
// main.tsx — 应用入口:挂载 React 到 #root
// ?e2e=1 时运行端到端自验证(开发用)
// ============================================================
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { blockNetlifyHudScript, hideNetlifyHud } from './utils/hideNetlifyHud';

// 1) 最早拦截 Netlify 注入的 hud 脚本(阻塞它加载)
blockNetlifyHudScript();
// 2) 清理可能已渲染的推广浮层(仅 .netlify.app 生效)
hideNetlifyHud();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// E2E 自验证(渲染后延迟执行,保证 store 就绪)
if (new URLSearchParams(location.search).has('e2e')) {
  import('./e2e').then((m) => setTimeout(() => m.runE2E(), 1500));
}
// 演示种子数据(?demo=1,无结果弹窗,展示生长曲线/周趋势用)
if (new URLSearchParams(location.search).has('demo')) {
  import('./e2e').then((m) => setTimeout(() => m.runDemo(), 1200));
}