/** @type {import('tailwindcss').Config} */
// Tailwind 配置:自定义奶油/浅蓝/浅粉/暖黄配色 + 着色动画
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FFF6EC',
        milkblue: '#B8E0E8',
        milkpink: '#FFD9E3',
        milkyellow: '#FFE9A8',
        warmOrange: '#FF9E7A',
        warmText: '#7A5C4F',
        warmTextSoft: '#A68877',
      },
      boxShadow: {
        soft: '0 6px 24px rgba(180,140,120,0.18)',
        glass: '0 4px 20px rgba(255,255,255,0.5)',
      },
      keyframes: {
        'float-in': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'none' },
        },
        'toast-in': {
          from: { opacity: '0', transform: 'translate(-50%, 12px)' },
          to: { opacity: '1', transform: 'translate(-50%, 0)' },
        },
      },
      animation: {
        'float-in': 'float-in 0.3s ease-out',
        'toast-in': 'toast-in 0.25s ease-out',
      },
    },
  },
  plugins: [],
};