# 宝宝屋 · 3D 新生儿记录 App(WEB React 版)

一个基于 **React + TypeScript + Three.js + @react-three/fiber** 的 3D 新生儿记录应用。
首页是**漂浮 diorama 风格的卡通婴儿房**(参考 three.js 官方 toon 示例 + 开源 isometric room 作品):
三层地台小岛 + 三面墙 + 木栅栏婴儿床(萌脸宝宝)+ 悬浮奶瓶 + 月亮 + 尿布台 + 身高尺 + 相框 + 成长树,
可**旋转 / 缩放 / 点击**,**六种记录 + 生长曲线 + 周趋势 + 日夜切换** 全部真实可用,数据保存在 **localStorage**。

## 功能总览

| 模块 | 能力 |
|---|---|
| 🏠 **房间** | 3D 场景可旋转/缩放/点击物体记录;☀️/🌙 **日夜切换**按钮;顶部今日统计条 |
| 🕘 **记录** | 六类记录按天分组,类型筛选 chips,删除确认 |
| 📊 **统计** | 今日汇总四格 + **近 7 天趋势柱状图**(喂养/奶量/睡眠三色堆叠)+ 各类型「查看全部」 |
| 📈 **生长** | 身高/体重/头围曲线,WHO P3-P97 参考带 + 宝宝数据点 + 最近百分位卡 |
| ⚙️ **我的** | 宝宝资料卡 + 记录总量 + 导入导出 + 「数据仅本机」说明 |

## 记录功能(六种全部实现)

| 3D 物体 | 记录 | 表单字段 |
|---|---|---|
| 🍼 奶瓶(悬浮+粒子) | **喂养** | 时间 / 方式(亲喂·瓶喂·配方) / 奶量 / 时长 / 备注 / 标签 |
| 🌙 月亮(发光+环绕星) | **睡眠** | 入睡·醒来时间 / 还在睡 / 质量(三档) / 标签 / 备注 |
| 🧻 尿布台 | **尿布** | 嘘嘘·便便·都有 / 便便颜色 / 时间 / 备注 |
| 📏 身高尺 | **测量** | 体重·身高·头围 / 数值(带范围校验) / 上次值对比 / 时间 |
| 🖼 相框(墙) | **日记** | 标题 / 心情表情 / **照片上传(压缩存 base64)** / 内容 / 日期 |
| 🌳 成长树(微风摇曳) | **里程碑** | 常见里程碑快捷点选 / 自定义名称 / 日期 / 备注 |

## 生长曲线页

- 指标切换:体重 kg / 身高 cm / 头围 cm
- WHO 0-24 月标准(数据来自 WHO MGRS,锚点+Catmull-Rom 插值到每月)
- 渲染:P3-P97 参考带(半透明) + P50 中位虚线 + 宝宝数据点连线
- 最近一次测量显示百分位(如「约 P45」)

> 数据可沿用一个技巧:页面打开 `?demo=1` 自动写入演示种子数据(近 7 天喂养/睡眠 + 4 个月龄测量),可立即看到完整的生长曲线和趋势图。
| 🌳 成长树(微风摇曳) | **里程碑** | 常见里程碑快捷点选 / 自定义名称 / 日期 / 备注 |

- ✅ 拖拽与点击严格区分(位移 <6px 且 <400ms 才算点击),旋转场景不误触
- 📊 今日统计:喂养次数 / 总奶量 / 睡眠时长 / 尿·便次数 + 最近喂养时间
- 🕘 最近记录聚合时间线(六类混排,倒序,删除带确认)
- 👶 宝宝资料设置(昵称 / 性别 / 生日)
- 💾 localStorage 持久化(v1→v2 自动迁移)+ JSON 导出 / 导入
- 🎨 卡通渲染:官方 RedFormat toon 渐变 + 全场景 toon 材质 + 软阴影 + 暖雾 + Sparkles 氛围

## 端到端自验证

```bash
npm run dev
# 浏览器打开 http://localhost:5173/?e2e=1
# 屏幕中央会显示 E2E 结果面板(10 项:面板打开/增删/统计/持久化/全类型)
```

## 快速开始

```bash
npm install          # 若慢可用: --registry=https://mirrors.cloud.tencent.com/npm/
npm run dev          # 打开 http://localhost:5173(手机可访问局域网 IP)
npm run build        # 类型检查 + 生产构建
```

## 技术栈

Vite · React 18 · TypeScript · Three.js · @react-three/fiber · @react-three/drei
Zustand(persist v2) · Tailwind CSS · dayjs

## 核心代码结构

```
src/
├─ types/index.ts              # 全部数据模型(六种记录 + Baby + DayStats)
├─ store/useStore.ts           # Zustand store(persist v2 + v1 迁移)
├─ utils/storage.ts            # 全类型今日统计 / 备份导入导出 / 文案映射
├─ hooks/useSceneInteraction.ts # 拖拽 vs 点击 判定
├─ e2e.ts                      # 端到端自验证(?e2e=1)
├─ components/
│  ├─ SceneCanvas.tsx          # R3F Canvas + OrbitControls 限位 + 移动端降载
│  ├─ scene/toon.ts            # ★全局卡通配置(RedFormat 渐变 + 配色 + 材质工厂)
│  ├─ scene/RoomIsland.tsx     # 漂浮地台 + 三面墙 + 圆窗 + 地毯
│  ├─ scene/Cradle.tsx         # 栅栏床 + 大头宝宝(歪头卖萌)+ 床顶挂饰
│  ├─ scene/MilkBottle.tsx     # Lathe 车削奶瓶(Float 悬浮 + 弹跳粒子)
│  ├─ scene/DecorObjects.tsx   # 月亮/尿布台/身高尺/相框/成长树/彩旗/气球/云
│  ├─ hud/TodayPanel.tsx       # 四项今日统计 + 导入导出
│  ├─ hud/RecentList.tsx       # 六类记录聚合时间线
│  └─ forms/*Panel.tsx         # 六种记录表单 + 宝宝设置
└─ App.tsx                     # 面板路由 + Toast
```

## 数据模型(摘要)

```ts
FeedingRecord  { id, babyId, type:'feeding', method, amountMl, durationMin?, timestamp, note?, tags? }
SleepRecord    { id, babyId, type:'sleep', startTs, endTs?, durationMin?, quality?, note?, tags? }
DiaperRecord   { id, babyId, type:'diaper', kind:'pee'|'poop'|'both', color?, timestamp, note? }
MeasureRecord  { id, babyId, type:'measure', metric:'weight'|'length'|'head', value, timestamp, note? }
DiaryRecord    { id, babyId, type:'diary', title, content?, mood?, timestamp }
MilestoneRecord{ id, babyId, type:'milestone', title, date, note? }
```

localStorage key:`newbaby-store`(version 2)。

## 交互细节

- 点击判定:`useSceneInteraction` 在 pointerdown 记录坐标,pointerup 校验位移 & 时长
- 移动端:dpr 1~1.5、阴影关闭、`AdaptiveDpr` 自动降载、`touch-action:none`
- 保存成功:store 的 `celebrateTick` 触发奶瓶衰减弹跳 + `Sparkles` 粒子
- 视觉:官方 toon 示例的 RedFormat 一维渐变(90/170/255 三档),全场景 toon 材质统一

---

*视觉参考:three.js 官方 webgl_materials_toon / hexianWeb/island / AT010303/Room_Portfolio。旧 HTML 原型见项目根 `web/`。*