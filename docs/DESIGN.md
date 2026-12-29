# 设计系统：墙是白的，颜色来自展品和灯

改页面前先读这份文档。它讲**为什么这样排、怎么复用**；词条内容规范见 [ENTRY-SPEC.md](ENTRY-SPEC.md)。更早的「索引档案」方案留在 [REDESIGN-PLAN.md](REDESIGN-PLAN.md)，只作历史记录。

## 1. 这套语言是什么

站点是一座**当代白盒展厅**。三条原则：

1. **外壳和墙面只有中性色**。五间厅各有一盏灯，元素写上 `data-hall="motion"`，它和它的后代就站到那盏灯下，`--accent` 也跟着换。
2. **灯只在三种时候亮**：指到展品、选中那间厅、站在词条页的展台前。灯光画在展品后面，不给展品染色。
3. **逛的时候是展厅，用的时候是工具**。首页是一面展品墙；词条页是展台占主画面，右侧固定参数和复制面板。

## 2. Token

全部定义在 `src/styles/global.css`。深色值在 `@media (prefers-color-scheme: dark)` 与 `[data-theme='dark']` 里各写一份，**改 token 时两处都要改**。

### 外壳

| Token | 浅色 | 深色 | 用途 |
| --- | --- | --- | --- |
| `--canvas` | `#ffffff` | `#0f0f11` | 页面底色，也就是墙 |
| `--surface` / `--niche` | `#f3f3f4` | `#1a1a1d` | 色块、代码框 / 展台底色 |
| `--raised` | `#ffffff` | `#1f1f23` | 展签、弹层、输入框 |
| `--ink` / `--ink-2` / `--muted` | `#111113` / `#3f3f45` / `#696970` | `#f4f4f5` / `#cdcdd3` / `#9c9ca5` | 主文字 / 次级文字 / 说明 |
| `--line` / `--line-strong` | `#e4e4e7` / `#8b8b93` | `#2b2b30` / `#72727b` | 分隔线 / 控件描边 |

### 五盏灯

| 展厅 | 灯 `--lamp-*` | 文字版 `--hall-*`（浅 / 深） |
| --- | --- | --- |
| motion | `#4361ff` | `#2f49dc` / `#a6b5ff` |
| feedback | `#00bd7e` | `#00704a` / `#62dcaf` |
| layout | `#ffb700` | `#835500` / `#ffcb52` |
| visual | `#ff5aa5` | `#bd1763` / `#ff9fca` |
| type | `#ff6426` | `#b83806` / `#ff9f78` |

- 灯色只当光和小色点（`.lamp-dot`）用，**不印文字**；文字用 `--hall-*`，对比度 ≥4.5:1。
- 光的强弱由 `--lamp-strength` 控制，浅色 62%，深色 44%。
- 圆角：控件 8px，展台和弹层 12px。阴影只有 4 / 8 / 16 / overlay 四档。
- **不要在组件里写死十六进制颜色**，用 token 类。

## 3. 字体与字阶

| 类 | 字体 | 用途 |
| --- | --- | --- |
| `font-display` | Archivo + Noto Sans SC Medium 子集 | 标题、展品名 |
| `font-sans` | Archivo + 系统中文 | 正文、标签、编号、计数 |
| `font-mono` | JetBrains Mono | **只给真正的代码**（CSS 属性、代码框） |
| `font-specimen` | Space Grotesk | 只给可变字体这类展品 |

字阶：`text-display`（首页主标题）、`text-h1`、`text-h2`、`text-h3`、`text-body`、`text-caption`、`text-micro`（最小 12px，不要再小）。

- 中文标题优先在标点处换行（`word-break: keep-all`），放不下才逐字断。
- 数字对齐用 `tabular-nums`，不要为此换等宽字体。
- 正文行宽收在 68ch 左右。

**标题字体是子集**：只包含词条名、别名、`taxonomy.ts` 与 `strings.ts` 用到的字。标题里出现新字时要重跑 `scripts/gen-display-font.mjs`（用法见脚本头部），`src/data/displayFont.test.ts` 会拦下漏字。

## 4. 布局

- `.page`：版心网格，主栏最宽 104rem，两侧留白 `clamp(1.25rem, 2.5vw, 2.5rem)`。
- `.bleed`：让内容顶到屏幕边，里面仍对齐版心。
- `.hang`：首页展品墙。<40rem 单列，≥40rem 两列，≥64rem 24 列；每件占几格由 `src/lib/hang.ts` 算好，保证每排填满。
- `Layout` 负责页头、页脚、抽屉、设置和跳转正文链接，页面不自己画。
- 页头始终是中性色，下滑时收起、上滑时出现。
- flex / grid 里放展品的那一层要写 `min-w-0`，否则窄屏会被展品撑宽。

## 5. 组件清单（都在 `src/components/`）

| 组件 | 用途 |
| --- | --- |
| `PageHeader` | 页头：标题、导语、计数、操作 |
| `SpecimenPlate` | 墙上的一件展品：展台 + 名字和说明，自带 `data-hall` |
| `HallTabs` | 选展厅，每个选项带那间厅的灯色点，选中的底块会滑动 |
| `StageFrame` | 详情页展台：换背景、循环、慢放、重播 |
| `DemoStage` / `DemoRunner` | 挂载演示；`wall` 表示不垫背景、直接放上展台，`compact` 是缩略图 |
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
| `MuseumMark` | 馆标：一根爱奥尼柱，柱头一笔画成，柱身三道凹槽；单色。`public/favicon.svg` 是少卷一圈的小尺寸版，改一个要看另一个 |
| `LiveShell` | 现场页外壳：一条浮动导航 |

常用工具类：`.wall`、`.niche`、`.wall-label`、`.well`（内嵌输入框与代码块）、`.row-link`、`.text-link`、`.range`、`.scroll-thin`、`.edge-fade-x` / `.edge-fade-y`。

### 展品背景

规则在 `stageStyles.ts`。偏好为「按展品自动」时，展品不垫背景，直接站在展台的灯下；毛玻璃这类要糊住东西的展品，画面由演示自己带。用户指定了背景就听用户的。

## 6. 页面

- **首页**：标题与搜索 → 选展厅 → 展品墙 → 俗称 → 手里有什么 → 两种说法对照。
- **词条库**：按展厅分段，每段一组展品。
- **词条详情**：左边展台占主画面，右边固定参数与复制面板；下面是说明、易混、踩坑和相邻展品。
- **对照页**：两件展品并排，`?a=&b=` 是唯一可分享状态。
- **工具页**（反查、速查表、俗称总表、感觉导航）：外壳无彩色，结果带各自展厅的灯色。
- **现场页**：不套站点头尾，页面即演示，可以依赖 `window` 滚动。`LiveShell` 已有视觉隐藏的 `h1`，演示里的大标题用 `h2`。

## 7. 控件

系统控件的弹层跟着平台走，所以自绘：

- 下拉用 `Select`，不用原生 `<select>`；开关用 `Switch`；勾选框用 `Checkbox`。
- 滑杆是原生 `<input type="range">` 加 `.range`。
- 折叠面板用原生 `<details>`，预渲染后不靠 JS 也能展开。

## 8. 动效与无障碍

- 换页是淡入淡出；被点的展品从墙上走到详情页，后退时走回原位（`src/lib/viewTransition.ts`）。
- 后退会回到离开时的滚动位置；首页选中的展厅记在 `?hall=` 里。
- 悬停是灯亮起来，不位移。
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

### 体验优先试点（四件，待视觉验收）

`src/data/experience.ts` 是分阶段启用的呈现注册表。试点四件的 canonical `/entry/<slug>/` 默认直接呈现实景；原 `/live/<slug>/` 映射同一实现，旧工作台从 `?view=lab` 进入。其余条目在这一轮保持原样。共享 ExperiencePage 顶部工具条不遮挡实景，语言/明暗、上下一件、重播、参数与实验说明保持博物馆中性色；参数与复制提示词沿用 Entry 控件及 URL schema。实景在各自组件内拥有原创场景语言；不新增依赖、外部请求或全站主题。动效必须尊重减少动态；控件可键盘到达。封面不再占据完整首屏，静态渲染仍保留说明与提示词，避免破坏 SEO。

P0 扩展已启用 scroll-reveal、cursor-follower、scroll-progress、sticky-header、sticky-stack、scroll-snap、virtual-scrolling、fluid-type。视差按真实体验反馈由单一短景改为连续三幕旅程，5 个以上视口滚动距离，并保留同步对照与静态帧。其余未验收场景不由注册表提前启用。

P1 扩展：30 个 A 类实景已启用，添加 Dock、瀑布流、Bento、毛玻璃、玻璃拟态、流星雨六个真实旧版未有的 `/live/<slug>/` 入口；保留原 24 个现场与词条 slug。旧有其他词条的工作台不因 A 类扩展而改动；体验按页面级懒加载，实景本身仍使用同一控制参数。

P2 扩展：十四件 B 类词条使用独立互动工作台体验（均在原 /entry/<slug>/），不新造 /live URL。每件工作台有真实交互或同参数对照；需要讲解、复做参数和复制提示词时可打开共享抽屉，?view=lab 保留原档案／缩略标本。完整 44 件已启用 EXPERIENCE_SLUGS（30 A + 14 B），LIVE_DEMOS 只含 30 A，WORKBENCH_MODULES 只含 14 B。

### 外层展陈缩影 / Thumbnail scenes

新版展品的外层缩略图统一使用 `ExperienceThumbnail`。首页墙、词条库、相似展品、感觉导航和对照预览，以及真实现场索引都由同一份 44 件缩影注册表提供视觉。缩影是单独绘制的微型场景、不会嵌套整页现场或重用旧档案舞台。纯视觉缩影不抢鼠标、键盘、触摸与滚轮；点击外层展品链接进入完整体验。首屏优先渲染真实缩影，远处展品保留等高展框、距视口 360px 才挂载（不挂完整场景）；每件都有可识别的定格画面，只有进入视口、页面可见、播放偏好启用且未要求减少动态时才播放 CSS 动效；首页和对照的暂停可立即冻结、对照同步重播。保留原词条标识、真实 href、原档案小舞台与参数契约。
