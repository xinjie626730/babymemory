import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// 去掉构建产物 HTML 上的 crossorigin 属性:
// COS/OSS 等静态托管默认不返回 CORS 头,带 crossorigin 会导致浏览器拒绝加载 JS → 白屏
function stripCrossorigin() {
  return {
    name: 'strip-crossorigin',
    apply: 'build' as const,
    enforce: 'post' as const,
    transformIndexHtml(html: string) {
      return html.replace(/ crossorigin/g, '');
    },
  };
}

// Vite 配置:React 插件 + PWA(可安装到手机主屏)
export default defineConfig({
  plugins: [
    react(),
    stripCrossorigin(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon-192.png', 'icon-512.png'],
      manifest: {
        name: '宝宝屋 · 新生儿记录',
        short_name: '宝宝屋',
        description: '3D 婴儿房 + 喂养/睡眠/尿布/测量/日记/里程碑记录',
        theme_color: '#FFEFD9',
        background_color: '#FFEFD9',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // 3D 场景 three.js 较大,放宽缓存上限
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,png,svg,woff2}'],
      },
    }),
  ],
  server: {
    host: true,
    port: 5173,
  },
  build: {
    target: 'es2018',
  },
});