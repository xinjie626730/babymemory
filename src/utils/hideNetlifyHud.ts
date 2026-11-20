// ============================================================
// utils/hideNetlifyHud.ts — 阻止/移除 Netlify 免费站点推广浮层
// 策略(由强到弱):
//   1. 拦截 hud 脚本的加载(最早执行,根本不让它跑)
//   2. MutationObserver 清理 nl-* 节点与 iframe
//   3. 定时兜底 + 视觉兜底(隐藏残留 fixed 浮层)
// ============================================================

const HUD_SCRIPT_RE = /\/\.netlify\/scripts\/hud/;

// ---- 1. 最早拦截:在 main.tsx 顶部调用,script 还没执行 ----
export function blockNetlifyHudScript(): void {
  if (!location.hostname.endsWith('.netlify.app')) return;

  // 方式 A:重写 document.createElement,阻止创建 hud script
  const origCreate = document.createElement.bind(document);
  document.createElement = function (tagName: any, options?: any) {
    const el = origCreate(tagName, options);
    if (String(tagName).toLowerCase() === 'script') {
      // 监听 src 被赋值时拦截
      const proto = Object.getPrototypeOf(el);
      const desc = Object.getOwnPropertyDescriptor(proto, 'src');
      if (desc && desc.set) {
        Object.defineProperty(el, 'src', {
          get() { return desc.get!.call(this); },
          set(v: string) {
            if (HUD_SCRIPT_RE.test(v)) {
              // 拦下:不设置 src,脚本永远不会加载
              (this as HTMLElement).setAttribute('data-blocked-netlify', '1');
              return;
            }
            desc.set!.call(this, v);
          },
          configurable: true,
        });
      }
    }
    return el;
  } as typeof document.createElement;

  // 方式 B:移除已存在的 hud script(假如已经插入)
  document.querySelectorAll('script[src*="/.netlify/scripts/"]').forEach((s) => s.remove());
}

// ---- 2+3. 清理已渲染的浮层 ----
function purge(): number {
  let removed = 0;

  document.querySelectorAll('[class*="nl-"]').forEach((el) => {
    const tag = el.tagName.toLowerCase();
    if (tag === 'html' || tag === 'body' || tag === 'head') return;
    if ((el as HTMLElement).id === 'root') return;
    el.remove();
    removed++;
  });

  document.querySelectorAll('iframe').forEach((el) => {
    const src = el.getAttribute('src') || '';
    if (src.includes('netlify') || src.includes('/.netlify/')) {
      el.remove();
      removed++;
    }
  });

  document.querySelectorAll('script[src*="/.netlify/scripts/"]').forEach((el) => {
    el.remove();
    removed++;
  });

  // 兜底:任何 fixed 且高 z-index 且含 netlify 文案的顶层节点
  document.querySelectorAll('body > *').forEach((el) => {
    const cs = getComputedStyle(el as HTMLElement);
    if (cs.position !== 'fixed') return;
    if (parseInt(cs.zIndex || '0', 10) < 1000) return;
    const txt = (el.textContent || '').toLowerCase();
    if (txt.includes('netlify') && txt.includes('powered')) {
      el.remove();
      removed++;
    }
  });

  return removed;
}

export function hideNetlifyHud(): void {
  if (!location.hostname.endsWith('.netlify.app')) return;

  purge();

  const observer = new MutationObserver(() => purge());
  observer.observe(document.documentElement, { childList: true, subtree: true });

  let ticks = 0;
  const timer = setInterval(() => {
    purge();
    if (++ticks >= 120) clearInterval(timer); // 前 36 秒
  }, 300);

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) purge();
  });
  window.addEventListener('load', () => setTimeout(purge, 300));
}
