# 前端设计博物馆

**先给效果起个名字，再让 AI 实现它。**

用 AI 做网页时最卡的一步，往往不是不会做，而是不知道那个效果叫什么。这个站把常见前端设计效果做成可以看、可以摸、可以调参数的「标本」，每条都给出中英术语、推荐取值和一段可以直接粘给 AI 的需求描述。

线上：<https://publieople.github.io/design-museum/>

## 这个站里有什么

- **44 条词条**，分五个展厅：动效与节奏、交互反馈、布局与结构、视觉质感、排版与文字。每条**中英双语**。
- **每条词条**：一句话是什么、什么时候用、最容易混的两个概念差在哪、真实踩坑、推荐取值、无障碍降级写法、参考链接，以及——
- **一个活的演示**：参数滑块实时生效，舞台背景可切浅色/深色/彩色/照片感（毛玻璃、发光这类效果离开背景就不成立），可重播、可**循环重播**、可**慢放**。词条库里的缩略图会等比放大到填满卡片，**该循环的才循环**（见下）。
- **一键复制的提示词**：中文需求句（带当前参数）和英文关键词（AI 最容易认的术语），随滑块实时更新；外加一个**分享链接**，把你调好的那组参数一起带走。
- **感觉导航**：不知道叫什么，就回答「用在哪 / 什么感觉 / 想达到什么」，从候选里挑。
- **速查表**：勾选这次要用的几个效果，导出一整段需求清单；**会带上你在词条页调过的参数**，不是永远用默认值。
- **反查**：手里只有一段 CSS 或别人的一句描述？粘进去，按 CSS 属性、关键词和描述相似度给出最可能的效果、匹配度与命中理由。
- **俗称总表**：279 个俗称、口语说法和英文术语摊在一页，按展厅分组、可搜，点一下进词条。
- **搜得到**：中文名支持拼音与首字母（`maoboli`、`mbl` → 毛玻璃），还能容忍一两个拼写错误（`backdop filter` 也能找到）。

## 设置（右上角）

| 设置项 | 说明 |
|---|---|
| 站点主题 | 浅色 / 深色 / 跟随系统，切换带过渡动画 |
| 界面语言 | 中文 / English，切换同样有过渡 |
| 展品背景 | 按展品自动，或强制全馆统一用某一种背景 |
| 循环重播 | 演示自动一遍遍重播 |
| 慢放 | 约 1/3 速度，方便看清缓动与弹簧 |

**站点主题和展品背景是分开记录的两个偏好**，改一个不会影响另一个：主题决定界面色调，展品背景只决定演示区那面「墙」的颜色。两者都存在 `localStorage` 里，并且 `index.html` 里有一段内联脚本在 React 挂载前就把主题落到 `<html>`，所以刷新不会闪一下再变色。

## 本地跑

```bash
pnpm install
pnpm dev          # http://localhost:5173
```

```bash
pnpm check        # typecheck + lint + test 一条命令（提交门槛）
pnpm typecheck    # tsc -b，零错误是提交门槛
pnpm test         # vitest：内容校验 + 条目规范 + 检索 + 参数 URL + 偏好 + i18n + 提示词 + 首屏 meta 同步 + 反查/拼音/俗称/对照/索引数据 + 页面与 demo 渲染冒烟（457 项；含现场页演示冒烟、英文正文覆盖与 a11y 自检）
pnpm gen:meta     # 改过词条后重新生成首屏用的 meta（src/data/entryMeta.ts）
pnpm gen:catalog  # 重新生成给 AI 用的目录（public/catalog.json / catalog.md / catalog/ 分片 / llms.txt）
pnpm validate     # 只跑内容校验
pnpm new:entry    # 生成一条新词条与 demo 的骨架（见下文「新增一条词条」）
pnpm backlog      # 候选池：按展厅/状态过滤，并校验 backlog 与在册词条一致
pnpm find:entry   # 用口语查重：打印命中条目、命中字段与命中理由
pnpm build        # tsc -b + vite build + 预渲染静态页（产物在 dist/）
pnpm prerender    # 只补跑预渲染，需要已有 dist/（改完内容想单独重跑时用）
pnpm preview      # 预览产物
```

开发模式（`pnpm dev`）下打开 `/debug/all` 会把全馆 demo 一次挂起来，谁崩了一眼就能看到；生产构建里这个地址渲染 404。

## 键盘

- `⌘K` / `Ctrl+K` 打开全站搜索面板（Esc 关闭）
- `/` 聚焦页面里的搜索框（首页 / 词条库 / 404；在别的输入框里打字时不会抢）
- `↑` `↓` 在搜索建议里移动，`Enter` 打开，`Esc` 清空
- 搜索框是一个符合 combobox 语义的控件，带 `aria-activedescendant`
- 「反查」页里按 `Ctrl` / `Cmd` + `Enter` 直接提交查询

## 技术栈

Vite 8 + React 19 + TypeScript + Tailwind CSS v4。零后端，纯静态产物。

刻意的取舍：

- **不引路由库**：路由表是静态的，`src/lib/router.tsx` + `src/lib/routes.ts` 自己写；构建期再跑 `scripts/prerender.mjs` 把每个地址渲染成静态 HTML，所以也省掉 Pages 的 404 重写。
- **不引检索库**：几十条数据在内存里，`src/lib/search.ts` 用「归一化 + 分字段加权 + 逐词兜底 + 拼音/编辑距离兜底」打分；拼音表是构建期生成的一份读音表，运行时只查表。
- **不引状态库**：偏好只有五项，`src/lib/prefs.tsx` 一个 context 就够。
- **字体本地打包**：`@fontsource-variable/*`，不请求外部字体 CDN。

### 路由、预渲染与可索引 URL

地址是真实路径，全部带尾斜杠（避免 GitHub Pages 的 301）：

| 地址 | 页面 |
|---|---|
| `/` | 首页 |
| `/browse/`、`/feel/`、`/cheatsheet/`、`/about/` | 词条库、感觉导航、速查表、怎么用 |
| `/reverse/`、`/aliases/`、`/compare/` | 反查、俗称总表、别搞混（两两并排对照） |
| `/live/`、`/live/<slug>/` | 现场页索引与整页演示（不套站点头尾） |
| `/entry/<slug>/` | 每条词条一个独立地址（例：<https://publieople.github.io/design-museum/entry/frosted-glass/>） |
| `/debug/all` | 只在开发模式可达，生产构建渲染 404 |

`pnpm build` 的最后一步 `scripts/prerender.mjs` 用 React 的 `renderToStaticMarkup` 把 77 个地址渲染成 `dist/<地址>/index.html`，同时生成 `dist/sitemap.xml` 与 `dist/404.html`；每页的 `<title>`、`description`、`canonical`、`og:*` 和 JSON-LD 都按页写（词条页是 `TechArticle`）。浏览器侧照常 `createRoot` 重新渲染，不做水合——localStorage 里的主题与语言可能和预渲染的默认值不一样。旧的 `#/entry/frosted-glass` 这类链接会在挂载前被 `history.replaceState` 归一化成新地址，历史分享链接不会失效。

代价是首屏 HTML 从 2.5KB 变成约 29KB（未压缩），换来的是爬虫不执行 JS 也能读到 77 个页面的正文。

### 循环重播不是无差别的

最开始循环是无条件加在所有演示上的，结果很糟：进度类会瞬间弹回起点，滚动类会跟用户打架，本来就自己在动的会被打断。所以每个词条都要声明自己的循环策略（`loop` 字段，`src/lib/loop.ts` 决定怎么用）：

| 取值 | 含义 | 数量 |
|---|---|---|
| `replay` | 挂载后自己播一次就停，重播就是再看一遍（交错进场、弹簧、逐字显现、数字滚动、涟漪） | 5 |
| `continuous` | 不需要外部重播——它自己在动（骨架微光、跑马灯、极光渐变、颗粒抖动、描边自转），或者本来就是静态的（毛玻璃、玻璃拟态、可变字体） | 16 |
| `manual` | 要用户滚动 / 拖动 / 指针交互才会动（视差、滚动驱动、粘性、滚动吸附、磁吸、按压反馈、手风琴、瀑布流） | 19 |

只有 `replay` 会被循环定时器重挂载。`manual` 的缩略图左下角会显示「↕ 自己动手试试」——不放这个角标的话，滚动驱动的卡片看上去就只是一张静止的图。

### 反查、拼音与俗称总表

**反查（`/reverse/`）** 把「贴一段代码或一句描述，问它叫什么」做成了页面：先认 CSS 属性（含 `-webkit-` 前缀、多行声明、`var()` 与函数值），再拿属性名去词条 `keywords` 里精确匹配，然后叠加关键词/别名短语、描述相似度（包含关系 + 2-gram + 中文单字覆盖率）与 `searchEntries` 兜底，合成 0–100 的匹配度，并把命中理由（哪条 CSS 属性、哪个关键词、哪句描述相近）列出来。它是**启发式打分，不是语义理解**：粘代码的命中率最高，纯口语描述只保证「大概率在前几条」。

**拼音与错别字** 走 `src/lib/search.ts` 的兜底层：`src/lib/pinyinTable.ts` 是构建期生成的汉字读音表（只收词条 `nameZh` / `aliases` 里出现的字 + 少量同音错字），运行时用纯函数查表，不引任何拼音库。原文命中永远优先于拼音命中；拼音只负责把 `maoboli`、`mbl` 这类输入接回词条，拉丁文再叠加有界编辑距离（4–7 个字母容 1 个错，8 个以上容 2 个），所以 `backdop filter` 也能命中。读音表由 `scripts/gen-pinyin.mjs` 从词条数据重新生成，`pinyin-pro` 只装在临时目录，不进依赖、不进产物：

```bash
mkdir -p /tmp/pinyin-gen && cd /tmp/pinyin-gen
npm init -y && npm i pinyin-pro@3
node /home/po/design-museum/scripts/gen-pinyin.mjs
```

**俗称总表（`/aliases/`）** 把全站 279 个 `aliases` 摊平成一页：按展厅分组、可搜（复用同一套检索，所以拼音/错别字也能用），每条都链回词条；发现新叫法可以直接去 GitHub 提交。

**并列对照（`/compare/`）** 把词条里写的「容易搞混」变成左右两张展签：从 44 条词条的 `confusions` 里解析出 **26 对**站内可对照的组合（毛玻璃 × 玻璃拟态、粘性头部 × 粘性堆叠、渐变文字 × 描边文字……），不再只有一边说话——每对两边都写了区别；`/compare/` 支持按名字、别名、编号搜索与按展厅筛选，`?a=<slug>&b=<slug>` 可分享，词条详情里的「并排对照」直接链过来。解析只认归一化后（折全角、大小写、标点）的精确名字或别名——对不上就宁可不给链接，比如「半透明」不是词条。

### 现场页：整页就是一个演示

有些效果塞进展台就失真：滚动驱动的进度条需要整页的滚动距离，视差需要真实景深，光标跟随需要整个视口。参考 Magic UI 的做法，这些效果有第二种呈现方式——**现场页 `/live/<slug>/`**：不套站点头尾，页面本身就是演示场，只留一条浮动导航（返回词条 / 上一个 / 下一个 / Esc）。索引在 `/live/`。

三批搬进去的 24 个：

| 现场页 | 为什么必须整页 |
|---|---|
| `/live/scroll-driven/` | 进度条要读整页滚动，卡片转正需要 190vh 的滚动距离 |
| `/live/scroll-reveal/` | 入场由元素进入视口的连续过程决定，不是一次 class 切换 |
| `/live/parallax/` | 视差要真实景深，几百像素的盒子只能看到抖动 |
| `/live/sticky-stack/` | 粘性堆叠靠整页滚动距离，卡片是一张张压上来的 |
| `/live/cursor-follower/` | 跟随的是整个指针场，需要全屏可移动区域 |
| `/live/virtual-scrolling/` | 一万元行只有整页滚动才测得出「只渲染三十来行」 |
| `/live/scroll-progress/` | 进度条的长度必须等于整篇文章的阅读进度 |
| `/live/sticky-header/` | 顶栏的隐藏与回弹要跟着真实页面滚动方向走 |
| `/live/view-transitions/` | 同一文档的两份状态之间做共享元素过渡 |
| `/live/command-palette/` | 面板要接管整个视口、锁住背后的页面 |
| `/live/toast/` | 提示固定在视口底部，不属于文档流 |
| `/live/scroll-snap/` | 吸附以整屏分节为节拍，盒子里的滚动看不到停靠手感 |
| `/live/aurora-gradient/` | 极光要铺满视口、还要在文字后面呼吸，盒子会露出硬边 |
| `/live/mesh-gradient/` | 网格渐变靠多层色斑在整屏上分布，缩到卡片里只剩一团 |
| `/live/grain-noise/` | 颗粒必须平铺到整页才看不出瓦片，盒子里会显重复 |
| `/live/spotlight-glow/` | 光斑跟的是整页指针位置，盒子里的「跟随」是假的 |
| `/live/fluid-type/` | 流体字号要跨真实视口宽度才看得出 clamp 的三段 |
| `/live/gradient-text/` | 渐变跨整行、跨段落才成立，盒子里只能看到一小段色 |
| `/live/text-stroke/` | 描边的可读性取决于整页字号与底色关系 |
| `/live/variable-font/` | 字重轴要在整页排版里滑动对比，单行样本看不出差别 |
| `/live/marquee/` | 跑马灯要从视口一侧进、另一侧出，盒子只能截一段 |
| `/live/count-up/` | 数字增长要等读者滚到它面前才开始，整页才有「进入视口」 |
| `/live/char-reveal/` | 逐字出现是整段文字的节奏，盒子里会变成闪烁 |
| `/live/skeleton-shimmer/` | 骨架屏要和真实内容同尺寸，整页才看得出「不跳动」 |

实现上，注册表在 `src/data/live.ts`（`{ slug, group, noteKey }`，不往 `Entry` 加字段），演示组件在 `src/livedemos/<slug>.tsx`，经 `src/livedemos/registry.ts` 按路由懒加载。现场页的静态 HTML 只渲染「封面」（名字、一句话、为什么需要整页、返回链接），整页演示在客户端挂载——爬虫读到的信息不依赖 JS。只有现场页允许依赖 `window` 滚动；展台 demo 仍必须自带滚动容器（`docs/ENTRY-SPEC.md` 的唯一例外写在现场页这一层）。

### 视觉语言：INDEX / 索引档案

全站把站点当成一座**索引档案室**：纸、墨、朱红三色；圆角 + 1px 线 + mono 小标签；质感层照 Fluent 2——阴影只在「抬起 / 按下 / 浮层」三态出现，磨砂只给导航层；控件全部自绘（`Select` / `Switch` / `Checkbox` / `.range`），不用原生外观。设计 token、字阶、组件清单和「加一个页面」的步骤都在 [docs/DESIGN.md](docs/DESIGN.md)，改页面前先读它。

- **外壳**：`max-w-[88rem]` 一栏到底，页面自己决定行宽（列表页铺满、正文页收在 68ch 左右）。顶栏 56px 粘性，桌面上是五个索引入口 + 搜索面板 + 设置；窄屏收进右侧抽屉。
- **卡片**：`SpecimenPlate` 三种形态（网格 / 头条 / 索引行），缩略图出血到纸边、图注压图下、编号用展厅色；网格 / 头条的舞台 `aspect-[4/3]`，里面的 demo 由 `DemoRunner` 量出自然尺寸后等比缩放到填满舞台（0.7–1.7 倍）——每个 demo 各自按自己的尺寸设计。
- **列表页**（词条库 / 俗称总表）：左侧粘性索引栏 + 右侧结果；窄屏把索引折成横向条。
- **词条详情**：左边粘性展台 + 参数工作台，右边「输出舱」（中文需求句 / 英文术语 / 分享链接）与档案分节；参数改动照旧回写 URL。
- **动效**：只保留 View Transitions（页面进出 200/240ms）、粘性头部的滚动驱动边线，以及 demo 自己的动画；不再做逐卡错峰入场。

> 想一次看完所有页面：`pnpm build && pnpm screenshots`，会在 `.screenshots/` 生成 35 个页面 × 3 个宽度的 105 张截图（含 24 个现场页、对照页与 404）。脚本只依赖本机 Chrome，走 DevTools Protocol，不引 puppeteer/playwright；为了「同一个构建 → 同一张图」，它强制 reduced-motion、等网络与 DOM 都安静下来才截。
>
> 视觉回归：`pnpm screenshots:baseline` 存基线，`pnpm screenshots:diff` 逐像素比对（阈值默认 0.2%，差异图与报告在 `.screenshots/diff/`，退出码可进门禁）。基线目录已 gitignore，留在本地。

### 性能

页面与 demo 都是按需加载：`src/demos/registry.ts` 用非 eager 的 `import.meta.glob`，每个 demo 各自成一个 chunk（每个 1–4KB），首页只下载真正挂出来的那几个；`src/App.tsx` 里各页面也是 `lazy`。构建产物 104 个 JS chunk（另有 1 个 CSS 与 8 个字体文件，`dist` 4.7MB）。改之前是单包 433KB（gzip 138KB）；现在首页首屏 26 个请求、约 241KB gzip，其中主包 73.8KB、首屏词条 meta 39.1KB、i18n 18.1KB、两个字体 61KB、CSS 14.4KB（以上为 gzip）；词条详情与速查表还要额外拉完整词条数据，约 338KB / 328KB gzip，对照页 232KB，现场页索引 230KB、单个演示 234KB gzip。拼音表只给检索 chunk 加了约 5.4KB（gzip 约 2.6KB），换页不再重新下载所有 demo。

## 目录结构

```
src/
├── data/
│   ├── types.ts              # Entry / Control / DemoProps / EntryTranslation / TagId / DemoSpec
│   ├── taxonomy.ts           # 展厅、场景、感觉、目的、标签词表（TAGS）与演示形态（DEMO_SHAPES）
│   ├── index.ts              # import.meta.glob 聚合完整词条（只被详情页等懒加载路由引用）
│   ├── metaOf.ts             # 从完整词条里挑出首屏要用的字段（唯一的挑选规则）
│   ├── entryMeta.ts          # pnpm gen:meta 的生成物：首屏用的 meta（随条目数生成）
│   ├── meta.ts               # 首屏入口：ENTRY_META + featuredMeta()
│   ├── order.ts              # 首页「每厅各一件」的交错排序，完整词条与 meta 共用
│   ├── meta.test.ts          # 生成物是否过期（CI 拦这个）
│   ├── catalog.ts            # 给 AI 用的目录：buildCatalog() / catalogMarkdown()（源数据）
│   ├── catalog.test.ts       # 守门：public/catalog.* 与源数据逐字节一致
│   ├── entries/<展厅>/<slug>.ts
│   ├── entries.test.ts       # 每条词条自身合法 + 与 demo 一一对应 + 英文覆盖层
│   ├── entrySpec.test.ts     # 条目规范：文件路径 / 标签闭集与数量 / 演示形态（docs/ENTRY-SPEC.md）
│   ├── retired.ts            # 墓碑表：删掉的 slug 与它该跳去哪（构建期据此生成跳转页）
│   ├── retired.test.ts       # 墓碑合法 + replacedBy 指向在册条目 + related 不指向墓碑
│   ├── content.test.ts       # 每厅至少 6 件 / 编号从 01 连续 / related 无死链
│   └── live.ts               # 现场页注册表：哪些词条有整页演示、分组与说明
├── demos/<slug>.tsx          # 文件名必须等于词条 slug，按需加载
├── livedemos/<slug>.tsx      # 现场页的整页演示，只在 /live/<slug>/ 懒加载
├── livedemos/registry.ts     # 现场页 slug → 动态 import 表
├── i18n/
│   ├── strings.ts            # 界面文案表（每条都必须有 zh 与 en，有测试把关）
│   ├── index.tsx             # translate() / useT() / useLocale()
│   └── pick.ts               # 词条双语取值（en 缺失回退中文）
├── lib/
│   ├── prefs.tsx             # 主题 / 语言 / 展品背景 / 慢放 / 循环，落 localStorage
│   ├── localize.ts           # 把 Entry + 英文覆盖层解析成单语视图
│   ├── entryState.ts         # 参数 ↔ URL、调过的参数记忆
│   ├── routes.ts             # 地址工具：withBase / hrefFor / absoluteUrl / STATIC_PAGES
│   ├── router.tsx            # 手写路由：pushState + popstate，Link / navigate / useRoute
│   ├── pageFor.tsx           # 由路径段挑页面，App 与预渲染共用这一份路由表
│   ├── search.ts  pinyin.ts  pinyinTable.ts  reverseLookup.ts  aliasIndex.ts  indexData.ts  confusions.ts  similar.ts  browseSort.ts  prompt.ts  copy.ts  controls.ts  motion.ts  viewport.ts
│   ├── timeScale.ts          # 慢放：给子树里的 Web Animations 设 playbackRate
│   ├── loop.ts               # 循环策略：哪些演示该被自动重播
│   ├── useModal.ts           # 弹层共用行为：焦点陷阱 / 滚动锁 / Esc
│   └── replay.ts             # 循环重播用的计数器
├── components/               # 外壳与通用件：Layout / LiveShell / SearchDialog / SearchBox / SpecimenPlate / PageHeader / PromptPanel / ControlPanel / DemoStage / DemoRunner / SettingsMenu / FilterRow / FilterDisclosure / Meta / StepList / EmptyState / Button / icons / NotFound ...
├── pages/                    # 页面组件 + routeModules.ts（各页的动态 import 表）
├── prerenderApp.tsx          # 预渲染入口：静态 import 页面 + renderToStaticMarkup
└── styles/global.css         # 设计 token（纸 / 墨 / 朱红）、字阶、主题变量、切换过渡

scripts/
├── prerender.mjs             # 构建期渲染 77 个地址 + sitemap.xml + 404.html + 墓碑跳转页
├── gen-pinyin.mjs            # 生成拼音检索用的汉字读音表（需临时装 pinyin-pro，见 README）
├── gen-catalog.mjs           # pnpm gen:catalog：生成给 AI 的目录、分片与 llms.txt
├── screenshots.mjs           # pnpm screenshots：用本机 Chrome（CDP）截 35 页 × 3 宽度（105 张）到 .screenshots/
├── visual-diff.mjs           # pnpm screenshots:diff：和基线逐像素比对，PNG 解码用 node:zlib 手写
├── load-site.mjs             # 用 vite 的 ssrLoadModule 读 TS 数据（维护者脚本共用）
├── new-entry.mjs             # pnpm new:entry：生成词条与 demo 骨架
├── backlog.mjs               # pnpm backlog：候选池总览 / 过滤 / 与在册词条的一致性校验
└── find-entry.mjs            # pnpm find:entry：口语查重（命中字段 + 权重）

public/                       # 会原样发布到站点根目录
├── catalog.json              # 机器可读索引 + 现成需求句（生成物）
├── catalog.md                # 逐条全文，每条一个 #<slug> 锚点（生成物）
├── catalog/                  # 增量索引分片：index.json / 五个展厅 / tags.json / aliases.json（生成物）
├── llms.txt                  # 给 AI 的入口：先读分片索引，再按需取片（生成物）
├── og.png  favicon.svg  robots.txt  licenses/
skills/design-museum/SKILL.md # 配套 skill：教 AI 怎么用上面这几份目录
docs/ENTRY-SPEC.md            # 条目规范：什么算一条、怎么增删改查（唯一真源）
docs/ENTRY-PIPELINE.md        # 词条生产流水线：去哪里找、怎么拆、什么算、怎么验收
docs/ENTRY-SOURCES.md         # 参考站点分级：可逐组件拆解 / 只取原理与取值 / 仅作灵感
docs/entry-backlog.json       # 候选池：状态、展厅、来源、备注（pnpm backlog 读写校验）
docs/DESIGN.md                # 重设计后的设计系统：token、字阶、组件、页面原型、加页面步骤
docs/REDESIGN-PLAN.md         # 这次重设计的分阶段方案与验收记录
```

## 双语是怎么做的

界面文案走 `src/i18n/strings.ts`，一条 key 一份 `{ zh, en }`，测试会检查两版都非空。

词条正文不走文案表：每个词条文件里有一个**完整的 `en` 覆盖层**，放需要翻译的散文（`oneLiner` / `whenToUse` / `confusions` / `pitfalls` / `spec.label` / `reducedMotion` / `controls` 的 label 与 hint）。`src/lib/localize.ts` 仍然**逐字段回退**，机制上允许某条缺译而不露出空白；但 `entries.test.ts` 对齐条数、`entryTranslation.test.ts` 要求 100% 覆盖，所以新增词条必须一次写全。术语、别名、关键词本来就有英文，不参与翻译。

## 新增一条词条（5 步）

完整规矩（什么算一条、怎么删、怎么改、预算）见 [docs/ENTRY-SPEC.md](docs/ENTRY-SPEC.md)，这里是可操作的 5 步。

1. 想清楚它有没有公认的名字（没有名字的效果先别加——这个站的价值全在「有名字」），
   再用 `pnpm find:entry "口语说法"` 查一遍：它打印命中条目与命中理由，把最像的那几条看一遍。
   候选效果池与「从别人的站点拆效果」的标准流程见 [docs/ENTRY-PIPELINE.md](docs/ENTRY-PIPELINE.md)，
   翻候选池用 `pnpm backlog`（可按展厅 / 状态过滤，也会校验 backlog 与在册词条是否一致）。
2. 跑 `pnpm new:entry <slug> --hall <厅> --shape <形态>` 生成词条文件与 demo 骨架（编号自动接在该厅后面；
   重名、未知厅、未知形态、非 kebab 的 slug 会直接报错）。骨架里字段都是 TODO，所以 `pnpm check` 必然红，这是故意的。
3. 填内容。几条硬规矩：
   - `aliases` 里必须写大家嘴上会说的中文俗称（「磨砂」「果冻」），搜索靠它命中；
   - `confusions` 至少一条，写清它和最容易混的效果差在哪（AI 也最容易在这里做错）；
   - `refs` 至少一条 MDN 或 web.dev，别凭印象写属性；
   - `oneLiner` 一句话说清「它是什么」，不写「它能带来什么价值」；
   - `loop` 要按 demo 的**实际行为**选，别按名字猜——选的依据见上面那张表；
   - `tags` 只准用 `src/data/taxonomy.ts` 的闭集 id（2–6 个，至少 1 个 tech），口语俗称进 `aliases` 而不是自造标签；
   - `demo.shape` 按容器需求选：滚动类 `scroll`（自带滚动容器）、指针类 `interactive`、整页对比 `page`，其余 `stage`；非 `stage` 要给 `thumb: 'still'`；
   - `en` 覆盖层要一次写全（与中文逐字段对齐），`entryTranslation.test.ts` 会拦下缺项。
4. 写 `src/demos/<slug>.tsx`，默认导出组件，接收 `{ values, stage, replayKey, timeScale, locale }`。控件一动画面就要变；会动的记得走 `usePrefersReducedMotion()`；配色用 `var(--stage-ink)` 而不是写死颜色；需要一块不透明的底（进度条轨道、卡片面）时用 `color-mix(in srgb, var(--stage-ink) 10%, var(--stage-bg, transparent))`，`--stage-bg` 是当前舞台的实底近似色；**组件里的示例文案也要按 `locale` 切换**——测试会检查英文模式下渲染结果里没有任何中文字符。
5. 跑 `pnpm gen:meta`，再跑 `pnpm check`（typecheck + lint + test）。绿了就完事——缺 demo、字段空、
   编号不连续、`related` 有死链、`en` 块条数对不齐、首屏 meta 没重新生成都会被拦下来。最后 `pnpm dev`
   打开 `/entry/<slug>/` 把四个舞台人眼验收一遍。

### 词条从哪来

「找一条新词条」不再靠灵光一闪，而是走一条可复查的流水线（全文见 [docs/ENTRY-PIPELINE.md](docs/ENTRY-PIPELINE.md)）：

1. **侦察**：按 [docs/ENTRY-SOURCES.md](docs/ENTRY-SOURCES.md) 的来源分级扫站点 / 组件库（MagicUI、Aceternity、React Bits、Codrops 等）；只记来源 URL 与效果名，不存源码与截图。
2. **拆解**：用六格拆解法记录「命名、触发、时间、空间、参数、降级」，在 `/live/` 里先看整页行为再决定展台盒子够不够。
3. **定级**：站内没有、有公认名字、能用现有控件表达、英文术语稳定——四条都过才进 `docs/entry-backlog.json`；只抄视觉、说不出机制的，宁可不收。
4. **实现**：`pnpm new:entry` 起骨架 → 写 demo → 写中英正文 → `pnpm gen:meta` → `pnpm check`；完成后再跑 `pnpm backlog` 把状态推到 `shipped`，一致性校验会拦下漏登记的词条。

## 给 AI 用

站点把同一份数据发布成两份全量目录、一套增量分片，外加一份入口文件（`pnpm gen:catalog` 生成，`src/data/catalog.test.ts` 守着别过期）：

| 地址 | 内容 |
| --- | --- |
| [`/llms.txt`](https://publieople.github.io/design-museum/llms.txt) | 入口：两份目录 + 全部词条地址 |
| [`/catalog.json`](https://publieople.github.io/design-museum/catalog.json) | 索引 + 可直接交付：中英名字、口语别名、关键词、标签、演示形态、控件默认值与中英需求句 |
| [`/catalog.md`](https://publieople.github.io/design-museum/catalog.md) | 逐条全文：什么时候用、别搞混、踩坑、推荐取值、无障碍降级、参考链接 |
| [`/catalog/index.json`](https://publieople.github.io/design-museum/catalog/index.json) | 分片索引：44 条一句话目录 + 各分片地址 + 标签/别名索引入口 |
| `/catalog/<展厅>.json`、`.md` | 单个展厅的分片（motion / feedback / layout / visual / type），正文同全量版 |
| [`/catalog/tags.json`](https://publieople.github.io/design-museum/catalog/tags.json) | 标签 → 词条，用来「找同类效果」 |
| [`/catalog/aliases.json`](https://publieople.github.io/design-museum/catalog/aliases.json) | 279 条俗称 → 词条，把口语接回正式名 |

长散文刻意不进 JSON（否则会长到 160KB+）：JSON 负责「找到它并拿到需求句」，Markdown 负责「读细节」。分片是给上下文有限的 AI 用的：先读 `catalog/index.json` 找到目标，再只取那一个展厅或那一个标签的分片，不必把 130KB 全量塞进上下文。

仓库里还有配套 skill [`skills/design-museum/SKILL.md`](skills/design-museum/SKILL.md)，它教 AI 先查目录、再回答「这个效果叫什么、怎么做、参数给多少」，最后给出可粘贴的需求句。装到本机 harness：

```bash
mkdir -p ~/.dsh/skills/design-museum
curl -fsSL https://raw.githubusercontent.com/publieople/design-museum/main/skills/design-museum/SKILL.md \
  -o ~/.dsh/skills/design-museum/SKILL.md
```

不想装 skill 也行：把 `https://publieople.github.io/design-museum/catalog/index.json` 丢给 AI，让它先看索引、再按需取分片。

## 部署

推送到 `main` 后由 `.github/workflows/deploy.yml` 自动构建并发布到 GitHub Pages（`VITE_BASE=/design-museum/`）。首次需要把 Pages 的 Source 设为 **GitHub Actions**：

```bash
gh api -X POST repos/publieople/design-museum/pages -f build_type=workflow
```

## 部署后的自愈

站点是拿 hash 文件名做分包懒加载的，于是有一个经典的坑：**部署刚完成时，浏览器缓存里可能还是上一份 `index.html`，而它引用的那些 chunk 已经被新构建整批换掉**——动态 import 会 404，页面直接白屏。部署后十几分钟内回访的用户都会撞上，这个项目在 CI 上真实发生过。

`src/lib/lazyWithRetry.ts` 处理了它：任何 chunk 加载失败就 `location.reload()` 一次，用 `sessionStorage` 标记防止刷新死循环，加载成功就把标记清掉（所以下一次部署还能再自愈）。有 4 条单测覆盖这个行为。

## 协作

- [CONTRIBUTING.md](CONTRIBUTING.md) —— 环境、提交门槛、分支与 PR 流程、提交信息格式、**能改哪里**、评审清单
- [docs/DESIGN.md](docs/DESIGN.md) —— 视觉语言与组件约定：token、字阶、页面原型、加页面步骤（改页面前必读）
- [AGENTS.md](AGENTS.md) —— 给 AI 编码代理的硬规矩（用 Cursor / Claude Code / DSH 之类写代码时，把它一起交给代理）
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) —— 行为准则
- [`.github/`](.github/) —— PR 模板与 Issue 表单（报告问题 / 申请新词条）

规则不靠自觉，靠 CI 和分支保护：

| 位置 | 规则 |
|---|---|
| PR | `CI / verify` 必须绿：install → typecheck → lint → test → build |
| main | 受保护：不能直推、不能 force push、必须 PR + 1 人 approve、保持线性历史 |
| 合并 | Squash merge，**PR 标题即提交信息**，合并后自动删除源分支 |

维护者本地重放这些设置（`gh` 已登录）：

```fish
# 分支保护
gh api -X PUT repos/publieople/design-museum/branches/main/protection --input - <<'JSON'
{
  "required_status_checks": { "strict": true, "contexts": ["verify"] },
  "enforce_admins": false,
  "required_pull_request_reviews": {
    "dismiss_stale_reviews": true,
    "require_code_owner_reviews": false,
    "required_approving_review_count": 1
  },
  "restrictions": null,
  "required_linear_history": true,
  "allow_force_pushes": false,
  "allow_deletions": false
}
JSON

# 合并方式：只留 squash / rebase，合并后删分支
gh api -X PATCH repos/publieople/design-museum \
  -F allow_merge_commit=false -F allow_squash_merge=true -F allow_rebase_merge=true \
  -F delete_branch_on_merge=true \
  -F squash_merge_commit_title=PR_TITLE -F squash_merge_commit_message=PR_BODY
```

两个注意点：

- `enforce_admins` 现在是 `false`：维护者在只有自己一个人时还能直接合并。等有两人以上写权限，改成 `true`。
- 外部贡献者从 fork 提 PR 时，第一次需要维护者在 Actions 页面点一次 **Approve and run workflows**，否则 CI 不会跑、必过检查永远不上报。

## 许可

**代码 MIT，内容 CC BY 4.0**；第三方组件与字体的完整清单见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

| 许可 | 覆盖范围 |
|---|---|
| [MIT](LICENSE) | `src/**`（除下行的数据与文案）、`index.html`、构建与配置文件、`.github/**` |
| [CC BY 4.0](LICENSE-CONTENT) | `src/data/entries/**`、`src/data/taxonomy.ts`、`src/i18n/strings.ts`、各 `.md` 文档、`public/og.png` |

转载或改编内容时请注明「前端设计博物馆」并保留许可声明。

两个字体（JetBrains Mono、Space Grotesk）是 SIL OFL 1.1，许可全文在 `public/licenses/` 下，**会跟着构建进产物**（`dist/licenses/`），站点「怎么用」页也给了入口——OFL 要求许可与字体一起分发。

## 已知限制

- 预渲染给的是文案与结构，**动起来的效果仍然需要 JS**：爬虫读到的是正文，不是演示。
- `pnpm lint` 是 0 warning / 0 error。`only-export-components`、`set-state-in-effect` 这类「一个文件里既有组件又有 hook/工具」「effect 里重播/重置」的写法，豁免写在 `.oxlintrc.json` 的 `allowExportNames` 或就近的 `oxlint-disable-next-line` 注释里，并写明理由。生产构建不产出调试台 chunk。
- 视觉回归只做「像素是否变了」，不判断变好还是变坏——通过代表和基线一致，改版时先看图再更新基线。
- 反查是启发式打分，不是语义理解：粘 CSS 命中率最高，纯口语描述不保证答案一定对；拼音表只覆盖词条名称/别名里出现过的字，表外同音字不会映射。
- 英文模式的 `spec.value` 与 select 选项标签仍显示中文：`EntryTranslation` 目前只允许翻 `spec.label` 与控件的 `label`/`hint`，要治本需要扩类型、`metaOf.ts` 与 `ControlPanel`。
- a11y 自检是「静态 token 对比度 + SSR 结构调整」，不替代真实读屏与键盘走查；对比度按 token 计算，页面里若临时覆盖颜色不在检查范围。

## 路线图

定位不变：**帮人把「我想要那种效果」翻译成一个准确的名字 + 一句 AI 能执行的需求**。零后端、零外部请求、不新增运行时依赖。

当前状态（2026-11-25）：44 条词条（动效 / 交互 / 排版 / 视觉各 9，布局 8）、77 个预渲染页面、24 个现场页（`/live/<slug>/`）、26 对「别搞混」、279 条俗称、457 项测试、104 个 JS chunk；`pnpm check && pnpm build` 全绿，截图矩阵、像素回归、英文正文覆盖与 a11y 自检都挂在测试里。

### 三条主线

1. **内容厚度**：词条是唯一的护城河。最缺的是「一整页才成立」的现场演示，其次是英文正文。
2. **工具纵深**：人来是为了「搜名字、反查、对照、抄需求」。每个工具都要有明确的下一步动作（复制、下载、对比、跳转）。
3. **工程质量**：在零新增依赖的前提下，把 a11y、首屏体积、数据新鲜度变成可自动检查的门槛。

### 阶段 G：现场页第三批 + 对照页补全（已完成）

- **G1 背景类现场页 4 个**：`aurora-gradient`、`mesh-gradient`、`grain-noise`、`spotlight-glow`——整页常驻氛围，正是展台小盒子演不出来的。
- **G2 文字类现场页 4 个**：`fluid-type`、`gradient-text`、`text-stroke`、`variable-font`——整页排版标本。
- **G3 动效类现场页 5 个**：`marquee`、`count-up`、`char-reveal`、`skeleton-shimmer`、`scroll-snap`——整页更好，但不是非整页不可。
- **G4 对照页补全**：`confusions` 补到 26 对、每对两边都写 `diff`；`/compare/` 增加搜索与展厅筛选。
- **验收结果**：`pnpm check && pnpm build` 全绿；77 页预渲染；24 个现场页；1280 / 768 / 375 截图人眼过；线上 `/live/` 新增页 200。
- **分工**：每批 2 名队友（各自独立页面文件 + 测试），Lead 负责注册表、i18n、路由、文档与集成。

### 阶段 H：英文正文与教学闭环

- ✅ **H1 英文正文**：`en` 覆盖层已覆盖全部 44 条（`oneLiner` / `whenToUse` / `confusions` / `pitfalls` / `spec` / `reducedMotion`）；本轮按展厅逐条审计术语与大小写，并新增两道闸门——`entryTranslation.test.ts` 校验字段齐全、数组等长、无 CJK、每条 `en.confusions[].diff` 有实质内容，冒烟测试逐条渲染英文详情页确认正文不回退中文。剩余已知限制：`spec.value` 与 select 选项标签仍是中文（类型层只允许翻 `label`）。
- **H2 需求清单可下载**：`/cheatsheet/` 复制之外导出 `.md`，并允许填一段项目语境（框架、风格、禁用项）拼进清单。
- ✅ **H3 互链与推荐**：详情页新增「相似展品」（同厅 + 共享标签 / 场景 / 感觉 / 目的地 + 易混邻居打分，取前 4）；`graph.test.ts` 校验 `related` 不死链、`confusions` 两侧 `diff` 都非空、孤儿与单边对照清零；本轮新增 8 组双向易混与 4 条 `related`，26 对对照全部双边。
- **H4 搜索覆盖**：搜索历史（localStorage）；`/live/` 页面纳入搜索或被明确标注。

### 阶段 I：工程质量（可随时插入）

- ✅ **I1 零依赖 a11y 自检**：新增 `src/a11y.test.tsx`（29 项）——从 `global.css` 现读 token 算浅/暗两套对比度，对 13 个页面做 h1 唯一性、标题层级、链接与控件可访问名、id 唯一、skip link 审计，并静态检查 `:focus-visible`、reduced-motion 分支与 `index.html` 的 lang/theme-color；审计器自带 8 条自测，防止「永远绿」。
- **I2 首屏与 chunk**：生产构建剔除 DebugAllPage；`i18n` / `entryMeta` 按页面按需加载。
- **I3 数据新鲜度**：CI 检查 `catalog/`、`entryMeta.ts`、截图基线与源码一致。
- **I4 CONTRIBUTING**：补「加一条词条」的自动校验命令清单。

### 明确不做

- 后端、账号、评论、云端收藏：零后端是定位，本地偏好已够用。
- 任何新增运行时依赖（路由 / 检索 / 状态 / UI 组件库）、外部字体 CDN、埋点。
- 整篇机器翻译：术语密度高，校对成本高于直接写，H1 人工分批。
- 逐词条 OG 图：需要图像依赖或构建期浏览器，与「不新增依赖、构建简单」冲突。

### 已完成（历史清单，按性价比排序）

1. ~~反查：粘贴一段代码或别人的描述 → 说出它叫什么。~~ 已完成：`/reverse/`，CSS 属性 + 关键词 + 描述相似度打分，附命中理由。
2. ~~拼音搜索（maoboli → 毛玻璃）与错别字容错。~~ 已完成：构建期读音表 + 有界编辑距离，原文命中优先。
3. ~~俗称总表页：把全站 `aliases` 汇总成可搜、可贡献的一页。~~ 已完成：`/aliases/`，279 条、按展厅分组、可搜。
4. ~~「别搞混」做成双向对比页。~~ 已完成：`/compare/`，从 `confusions` 解析出 26 对，左右展签 + 各自写的区别 + 可分享的 `?a=&b=`。
5. ~~视觉回归：基线图 + 自动像素比对。~~ 已完成：`pnpm screenshots:baseline` / `pnpm screenshots:diff`（默认阈值 0.2%，差异图与报告在 `.screenshots/diff/`）。
6. ~~词条扩充：现在 30 条，每厅再加 2 条。~~ 已完成：44 条（动效 / 交互 / 排版 / 视觉各 9 条，布局 8 条），界面与 SEO 文案里的计数已改成动态数字（`{n}` 占位）。
7. ~~给 AI 的目录做增量索引。~~ 已完成：`public/catalog/` 按展厅 / 标签 / 别名分片，`llms.txt` 指路，全量 JSON 与 Markdown 仍保留。
8. ~~现场页第一批~~ 已完成：`/live/` + 5 个整页演示。~~第二批~~ 也已完成：sticky-header、view-transitions、command-palette、virtual-scrolling、toast，并补上第 41 条词条 `scroll-progress`（滚动进度条）。速查表已接上现场页入口（「现场」角标 + 链接）。~~第三批~~ 也已完成：背景 4 页、文字 4 页、动效 5 页，现场页总数 24；对照档案补到 26 对并支持筛选。
9. ~~词条生产流程标准化~~ 已完成：`docs/ENTRY-PIPELINE.md`（侦察 → 拆解 → 定级 → 实现 → 校验 → 发布）、`docs/ENTRY-SOURCES.md`（来源分级）、`docs/entry-backlog.json` + `pnpm backlog`（候选池与一致性校验）；并照此流程新增 F-09 停靠栏放大、T-09 打字机效果、V-09 流星雨。

## 致谢

词条内容参考 MDN Web Docs、web.dev 与 W3C 相关规范；本地写作时也参考了 `ui-ux-pro-max` 技能中的动效与 UX 规则数据。

第三方依赖与字体的声明见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
