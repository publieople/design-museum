# 设计系统：颜色只属于墙

改页面前先读这份文档。它讲**为什么这样排、怎么复用**；词条内容规范见 [ENTRY-SPEC.md](ENTRY-SPEC.md)。上一版「索引档案」的方案留在 [REDESIGN-PLAN.md](REDESIGN-PLAN.md)，只作历史记录。

## 1. 这套语言是什么

站点是一座**有五间彩色展厅的博物馆**。三条原则：

1. **颜色只属于墙**。外壳（页头、正文、页脚）没有彩色；颜色只出现在展厅的墙上。元素写上 `data-hall="motion"`，它和它的后代就进了那间厅，`--accent` 也跟着换成那面墙的颜色。
2. **展品挂在墙上，说明写在展签上**。演示放进壁龛（`.niche`），名字和参数写在白色展签（`.wall-label`）上。
3. **靠大色块和特粗标题分层**，不靠细线、小标签和阴影。

## 2. Token

全部定义在 `src/styles/global.css`。深色值在 `@media (prefers-color-scheme: dark)` 与 `[data-theme='dark']` 里各写一份，**改 token 时两处都要改**。

### 外壳

| Token | 浅色 | 用途 |
| --- | --- | --- |
| `--canvas` | `#eef0f0` | 页面底色 |
| `--surface` | `#e3e7e7` | 页脚、空态、标签底 |
| `--raised` | `#ffffff` | 展签、弹层、输入框 |
| `--ink` / `--ink-2` / `--muted` | `#15181a` / `#3a4145` / `#596165` | 主文字 / 次级文字 / 说明 |
| `--line` / `--line-strong` | `#ced4d5` / `#7b8589` | 分隔线 / 控件描边 |

### 五面墙

| 展厅 | 颜色 | 浅色 | 深色 | 墙上的字 |
| --- | --- | --- | --- | --- |
| motion | 群青 | `#2a47a8` | `#263f94` | 白 |
| feedback | 石绿 | `#0f755e` | `#0d6450` | 白 |
| layout | 藤黄 | `#efb930` | `#d8a427` | `#1a1410` |
| visual | 胭脂 | `#ee9fb2` | `#d9899d` | `#1a1410` |
| type | 朱磦 | `#c23d1a` | `#a93517` | 白 |

- 墙上用 `bg-wall` / `text-wall-ink`；`--niche` 是墙色混一点黑，给壁龛用。
- `--hall-*` 是**印在外壳上的文字版**，对比度 ≥4.5:1。藤黄和胭脂原色印在浅底上看不清，文字不要直接用墙色。
- 圆角：控件 4px、展签 2px、弹层 6px。阴影只有 4 / 8 / 16 / overlay 四档。
- **不要在组件里写死十六进制颜色**，用 token 类。

## 3. 字体与字阶

| 类 | 字体 | 用途 |
| --- | --- | --- |
| `font-display` | Archivo + Noto Sans SC Black 子集 | 标题、展品名 |
| `font-sans` | Archivo + 系统中文 | 正文、标签、编号、计数 |
| `font-mono` | JetBrains Mono | **只给真正的代码**（CSS 属性、代码框） |
| `font-specimen` | Space Grotesk | 只给可变字体这类展品 |

字阶：`text-display`（首页主标题）、`text-h1`、`text-h2`、`text-h3`、`text-body`、`text-caption`、`text-micro`（最小 12px，不要再小）。

- 中文标题优先在标点处换行（`word-break: keep-all`），放不下才逐字断。
- 数字对齐用 `tabular-nums`，不要为此换等宽字体。
- 正文行宽收在 68ch 左右。

**标题字体是子集**：只包含词条名、别名、`taxonomy.ts` 与 `strings.ts` 用到的字。标题里出现新字时要重跑 `scripts/gen-display-font.mjs`（用法见脚本头部），`src/data/displayFont.test.ts` 会拦下漏字。

## 4. 布局

- `.page`：版心网格，主栏最宽 86rem，两侧留白 `clamp(1.25rem, 4vw, 4rem)`。
- `.bleed`：让一面墙顶到屏幕边，里面的内容仍对齐版心。
- `.plan`：首页平面图。<48rem 单列，≥48rem 两列，≥72rem 12 列。
- `Layout` 负责页头、页脚、抽屉、设置和跳转正文链接，页面不自己画。
- 页头进厅后与墙同色，下滑时收起、上滑时出现。
- flex / grid 里放展品的那一层要写 `min-w-0`，否则窄屏会被展品撑宽。

## 5. 组件清单（都在 `src/components/`）

| 组件 | 用途 |
| --- | --- |
| `PageHeader` | 页头：标题、导语、计数、操作 |
| `SpecimenPlate` | 墙上的一件展品：壁龛 + 展签，自带 `data-hall` |
| `HallTabs` | 选展厅，每个选项是一块墙的漆样 |
| `StageFrame` | 详情页展台：换背景、循环、慢放、重播 |
| `DemoStage` / `DemoRunner` | 挂载演示；`wall` 表示直接上墙，`compact` 是缩略图 |
| `ControlPanel` | 参数控件：range / select / toggle |
| `PromptPanel` | 复制需求句、英文术语、分享链接 |
| `SearchBox` / `SearchDialog` | 找词条，两处共用 `suggestionsFor` |
| `SearchField` | 只过滤当前列表，没有建议弹层 |
| `FilterRow` / `FilterDisclosure` | 筛选片 / 可折叠筛选面板 |
| `Button` / `buttonClass` | 所有按钮；给 `<Link>` 用后者 |
| `Select` / `Switch` / `Checkbox` | 自绘控件 |
| `Tag` / `Kbd`（`Meta.tsx`） | 小标签 / 键帽 |
| `EmptyState` | 空态 |
| `Clamp` | 放不下的文字渐隐收尾 |
| `MuseumMark` | 馆标：D 形展品加一张展签，与 `public/favicon.svg` 同一个图形 |
| `LiveShell` | 现场页外壳：一条浮动导航 |

常用工具类：`.wall`、`.niche`、`.wall-label`、`.well`（内嵌输入框与代码块）、`.row-link`、`.text-link`、`.range`、`.scroll-thin`、`.edge-fade-x` / `.edge-fade-y`。

### 展品背景

规则在 `stageStyles.ts`。偏好为「按展品自动」时，展品直接用墙色；**质感类例外**，毛玻璃、发光后面得有东西可糊，保留照片感背景。用户指定了背景就听用户的。

## 6. 页面

- **首页**：标题与搜索 → 五厅平面图 → 俗称墙。
- **词条库**：一厅一面通栏的墙。
- **词条详情**：整面墙上是展品名、展台、参数与复制面板；墙下是说明、易混、踩坑和相邻展品。
- **对照页**：两面墙并排，`?a=&b=` 是唯一可分享状态。
- **工具页**（反查、速查表、俗称总表、感觉导航）：外壳无彩色，结果带各自展厅的颜色。
- **现场页**：不套站点头尾，页面即演示，可以依赖 `window` 滚动。`LiveShell` 已有视觉隐藏的 `h1`，演示里的大标题用 `h2`。

## 7. 控件

系统控件的弹层跟着平台走，所以自绘：

- 下拉用 `Select`，不用原生 `<select>`；开关用 `Switch`；勾选框用 `Checkbox`。
- 滑杆是原生 `<input type="range">` 加 `.range`。
- 折叠面板用原生 `<details>`，预渲染后不靠 JS 也能展开。

## 8. 动效与无障碍

- 换页是淡入淡出；被点的展品从墙上走到详情页，后退时走回原位（`src/lib/viewTransition.ts`）。
- 后退会回到离开时的滚动位置；首页选中的展厅记在 `?hall=` 里。
- 悬停是灯光提亮，不位移。
- 弹层用 `usePresence` 加 `data-state`：进场约 220ms，退场 160ms。
- 循环动画优先只动 `transform` / `opacity`；逐帧变化直接写 DOM，不走 state。离屏的展品不播放。
- 首页自动播放的墙必须留着「暂停动画」按钮。
- `prefers-reduced-motion` 下关闭位移；会动的展品必须走 `usePrefersReducedMotion()`。
- 文字对比度 ≥4.5:1，控件边界 ≥3:1，状态不只靠颜色区分。
- 弹层要有 Esc、焦点陷阱和可读的名字。

## 9. 不要做的事

- 不给外壳加彩色，不加渐变光斑、网点背景和装饰插画。
- 不加眉题小标签、不用等宽字体当装饰。
- 不用 `truncate` / `line-clamp` 硬切文字，用 `Clamp`。
- 不在组件里写死文案，写进 `src/i18n/strings.ts`，中英都要有。
- 展品不写死颜色，用 `var(--stage-ink)` / `var(--stage-muted)` / `var(--stage-bg)`。
- 不在展台演示里依赖整页滚动，需要整页就做现场页。
- 不新增运行时依赖，不手写 `#/…` 链接，不手改 `src/data/entryMeta.ts`。

## 10. 加页面 / 加现场页

- **新页面**：`src/pages/XPage.tsx` → `src/pages/routeModules.ts` → `src/lib/routes.ts` 的 `STATIC_PAGES` → `src/lib/pageFor.tsx` → `src/prerenderApp.tsx` 的 `loadPages()`。缺一步预渲染就漏页。
- **新现场页**：`src/data/live.ts` 登记 → `src/livedemos/<slug>.tsx` → `src/livedemos/registry.ts`，文案 key 为 `live.note.<slug>`。
- 改视觉后要截图人眼验收：375px 与 1280px、明暗两主题、中英两种语言。`pnpm screenshots` 出全站截图，`pnpm screenshots:diff` 与基线比对。
