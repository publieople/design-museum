import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ENTRIES, findEntry } from './data'
import { LIVE_DEMOS } from './data/live'
import { ENTRY_META } from './data/meta'
import { defaultValues } from './lib/controls'
import { setServerRoute } from './lib/router'
import { demoLoader, hasDemo } from './demos/registry'
import { STAGES } from './data/taxonomy'
import { PrefsProvider, PREF_DEFAULTS, type Prefs } from './lib/prefs'
import { ExperienceThumbnail } from './components/ExperienceThumbnail'
import { THUMBNAIL_SLUGS } from './thumbnails/registry'
import { ToastProvider } from './components/Toast'
import { AboutPage } from './pages/AboutPage'
import { BrowsePage } from './pages/BrowsePage'
import { CheatSheetPage } from './pages/CheatSheetPage'
import { DebugAllPage } from './pages/DebugAllPage'
import { EntryDetailPage } from './pages/EntryDetailPage'
import { FeelPage } from './pages/FeelPage'
import { HomePage } from './pages/HomePage'
import { ReversePage } from './pages/ReversePage'
import { AliasesPage } from './pages/AliasesPage'
import { ComparePage } from './pages/ComparePage'
import { LiveIndexPage } from './pages/LiveIndexPage'
import { LivePage } from './pages/LivePage'
import { LIVE_MODULES } from './livedemos/registry'
import { WORKBENCH_MODULES } from './workbenches/registry'

/**
 * 没有浏览器时的渲染冒烟：任何页面或 demo 在渲染期抛错都会在这里被抓住。
 * 效果本身好不好看仍然需要人眼验收。
 *
 * 页面直接 import（不经过 App 的 lazy），这样页面本身同步渲染；
 * 页面里那些懒加载的 demo 会走各自的 Suspense 骨架，不会卡住测试。
 */
function render(node: React.ReactElement, prefs: Partial<Prefs> = {}) {
  return renderToString(
    <PrefsProvider initial={{ ...PREF_DEFAULTS, ...prefs }}>
      <ToastProvider>{node}</ToastProvider>
    </PrefsProvider>,
  )
}

describe('页面渲染冒烟', () => {
  it('首页（中文）', () => {
    const html = render(<HomePage />)
    expect(html).toContain('先给效果起个名字')
    expect(html).toContain('五个展厅')
  })

  it('首页（英文）', () => {
    const html = render(<HomePage />, { locale: 'en' })
    expect(html).toContain('Name the effect first')
    expect(html).toContain('Five halls')
  })

  it('词条库 / 感觉导航 / 速查表 / 怎么用 / 冒烟页', () => {
    expect(render(<BrowsePage />)).toContain('词条库')
    expect(render(<FeelPage />)).toContain('感觉导航')
    expect(render(<CheatSheetPage />)).toContain('速查表')
    expect(render(<AboutPage />)).toContain('怎么用这份词典')
    expect(render(<AboutPage />, { locale: 'en' })).toContain('How to use this glossary')
    expect(render(<DebugAllPage />)).toContain('冒烟测试')
  })

  it('反查页与俗称总表页能渲染标题', () => {
    expect(render(<ReversePage />)).toContain('反查')
    expect(render(<AliasesPage />)).toContain('俗称总表')
    expect(render(<ReversePage />, { locale: 'en' })).toContain('Reverse lookup')
    expect(render(<AliasesPage />, { locale: 'en' })).toContain('Alias index')
  })

  it('对照页（别搞混）能渲染左右展签与区别', () => {
    const html = render(<ComparePage />)
    expect(html).toContain('别搞混')
    expect(html).toContain('两边怎么区分')
    expect(html).toContain('全部对照')
    // 默认落到档案里的第一对，左右两张展签都带词条入口
    expect(html).toContain('打开词条')
    const en = render(<ComparePage />, { locale: 'en' })
    expect(en).toContain('Compare')
    expect(en).toContain('How the two differ')
  })

  it('英文界面下「怎么用」页不残留中文', () => {
    const html = render(<AboutPage />, { locale: 'en' })
    const leftovers = html.match(/[\u4e00-\u9fff]+/g)
    expect(
      leftovers,
      `怎么用页在英文模式下仍有中文：${(leftovers ?? []).slice(0, 6).join(' / ')}`,
    ).toBeNull()
  })

  it('每条词条的详情页都能渲染，并带上复制给 AI 的出口', () => {
    for (const entry of ENTRIES) {
      const html = render(<EntryDetailPage slug={entry.slug} />)
      expect(html, entry.slug).toContain(entry.nameZh)
      expect(html, `${entry.slug} 的详情页应包含需求句区块`).toContain('复制给 AI')
      expect(html, `${entry.slug} 的详情页应包含分享链接`).toContain('复制分享链接')
    }
  })

  it('英文界面下详情页是英文外壳', () => {
    const html = render(<EntryDetailPage slug="frosted-glass" />, { locale: 'en' })
    expect(html).toContain('Copy for your AI')
    expect(html).toContain('Not to be confused with')
  })

  it('每条词条的英文详情页用英文正文，而不是回退中文', () => {
    for (const entry of ENTRIES) {
      const en = entry.en
      expect(en, entry.slug + ' 缺 en 覆盖层').toBeTruthy()
      if (!en?.oneLiner || !en.whenToUse?.[0]) continue
      const html = render(<EntryDetailPage slug={entry.slug} />, { locale: 'en' })
      expect(html, entry.slug + ' 的英文一句话没渲染').toContain(en.oneLiner)
      expect(html, entry.slug + ' 的英文适用场景没渲染').toContain(en.whenToUse[0])
      expect(html, entry.slug + ' 的英文详情页仍显示中文一句话（回退了）').not.toContain(entry.oneLiner)
      expect(html, entry.slug + ' 缺英文小节标题').toContain('When to use it')
    }
  })

  it('词条库里的滚动 / 指针类采用轻量预览，不挂完整舞台，角标仍提示点开', () => {
    setServerRoute('/')
    const html = render(<BrowsePage />)
    const nonStage = ENTRY_META.filter((entry) => entry.demo.shape !== 'stage')
    for (const entry of nonStage) {
      expect(html).toContain(`data-thumbnail="${entry.slug}" data-mounted=`)
    }
    expect((html.match(/data-mounted="true"/g)??[])).toHaveLength(6)
    expect((html.match(/data-mounted="false"/g)??[])).toHaveLength(38)
    expect(html).not.toContain('stage-thumb')
    expect(html).toContain('点开自己动手')
    expect(render(<BrowsePage />, { locale: 'en' })).toContain('Open to try it')
  })

  it('非固定舞台的详情页舞台更高，并给出「自己动手」提示', () => {
    setServerRoute('/entry/scroll-snap?view=lab')
    const scroll = render(<EntryDetailPage slug="scroll-snap" />)
    setServerRoute('/')
    expect(scroll).toContain('自己动手试试')
    expect(scroll).toContain('min-h-80')
    // 固定舞台不带定格类，也不改高度
    setServerRoute('/entry/frosted-glass?view=lab')
    const stage = render(<EntryDetailPage slug="frosted-glass" />)
    setServerRoute('/')
    expect(stage).not.toContain('min-h-80')
  })

  it('现场页索引与每个现场页封面都能渲染', () => {
    expect(render(<LiveIndexPage />)).toContain('现场演示')
    expect(render(<LiveIndexPage />, { locale: 'en' })).toContain('Live demos')
    for (const demo of LIVE_DEMOS) {
      const entry = findEntry(demo.slug)
      expect(entry, demo.slug).toBeTruthy()
      if (!entry) continue
      const html = render(<LivePage slug={demo.slug} />)
      // 预渲染（SSR）只出封面，但封面必须能独立读懂
      expect(html, demo.slug).toContain(entry.nameZh)
      expect(html, demo.slug).toContain('现场演示')
    }
    expect(render(<LivePage slug="not-a-live-demo" />)).toContain('这里没有展品')
  })

  it('有现场页的词条详情页给出「进入现场」入口', () => {
    for (const demo of LIVE_DEMOS) {
      const html = render(<EntryDetailPage slug={demo.slug} />)
      expect(html, demo.slug).toContain('进入现场')
      expect(html, demo.slug).toContain(`/live/${demo.slug}/`)
    }
    // 没有现场页的词条不该出现这个入口
    expect(render(<EntryDetailPage slug="stagger" />)).not.toContain('/live/stagger/')
  })

  it('找不到的词条给出友好提示', () => {
    expect(render(<EntryDetailPage slug="not-a-real-entry" />)).toContain('没有这件展品')
    expect(render(<EntryDetailPage slug="not-a-real-entry" />, { locale: 'en' })).toContain(
      'No such specimen',
    )
  })
})

describe('现场页演示冒烟', () => {
  it.each(LIVE_DEMOS.map((demo) => [demo.slug, demo] as const))(
    '%s 能整页渲染，英文模式不残留中文',
    async (slug) => {
      const loader = LIVE_MODULES[slug]
      expect(loader, `${slug} 缺少现场演示组件`).toBeTruthy()
      if (!loader) return
      const mod = await loader()
      const zh = render(<mod.default />)
      expect(zh.length, `${slug} 现场演示渲染为空`).toBeGreaterThan(200)
      const en = render(<mod.default />, { locale: 'en' })
      const leftovers = en.match(/[\u4e00-\u9fff]+/g)
      expect(
        leftovers,
        `${slug} 的现场演示在英文模式下仍有中文：${(leftovers ?? []).slice(0, 6).join(' / ')}`,
      ).toBeNull()
    },
  )
})

describe('独立互动工作台冒烟', () => {
  it.each(Object.keys(WORKBENCH_MODULES))('%s 以实际默认参数渲染，英文不残留中文', async slug => {
    const entry = findEntry(slug)!
    const {default: Scene} = await WORKBENCH_MODULES[slug]()
    const zh = render(<Scene values={defaultValues(entry)} />)
    const en = render(<Scene values={defaultValues(entry)} />, {locale:'en'})
    expect(zh.length).toBeGreaterThan(200)
    expect(en.match(/[\u4e00-\u9fff]+/g)).toBeNull()
  })
})

describe('demo 渲染冒烟', () => {
  it.each(ENTRIES.map((entry) => [entry.slug, entry] as const))(
    '%s 在四种舞台下都能渲染，并且是懒加载的',
    async (slug, entry) => {
      expect(hasDemo(slug), `${slug} 缺少 demo`).toBe(true)
      const loader = demoLoader(slug)
      expect(loader).toBeTruthy()
      if (!loader) return

      const mod = await loader()
      const Demo = mod.default
      const values = defaultValues(entry)
      for (const stage of STAGES) {
        const html = renderToString(<Demo values={values} stage={stage.id} replayKey={0} />)
        expect(html.length, `${slug} 在 ${stage.id} 舞台下渲染为空`).toBeGreaterThan(0)
      }
    },
  )

  it('词条一律能被找到', () => {
    for (const entry of ENTRIES) {
      expect(findEntry(entry.slug)?.code).toBe(entry.code)
    }
  })
})

/**
 * demo 内部的示例文案也属于界面的一部分：英文模式下不该再出现成片中文。
 * 这条是硬门槛——漏一句就会被点名。
 */
describe('demo 文案国际化', () => {
  it.each(ENTRIES.map((entry) => [entry.slug, entry] as const))(
    '%s 在英文模式下不残留中文',
    async (slug, entry) => {
      const loader = demoLoader(slug)
      expect(loader, `${slug} 缺少 demo`).toBeTruthy()
      if (!loader) return

      const mod = await loader()
      const html = renderToString(
        <mod.default values={defaultValues(entry)} stage="light" replayKey={0} locale="en" />,
      )
      const leftovers = html.match(/[\u4e00-\u9fff]+/g)
      expect(
        leftovers,
        `${slug} 的演示在英文模式下仍有中文：${(leftovers ?? []).slice(0, 6).join(' / ')}`,
      ).toBeNull()
    },
  )
})

describe('experience thumbnail coverage', () => {
  it('covers all 44 entries exactly once with a genuine scene, both languages', () => {
    expect(new Set(THUMBNAIL_SLUGS)).toEqual(new Set(ENTRY_META.map(e=>e.slug)))
    expect(THUMBNAIL_SLUGS).toHaveLength(44)
    for (const entry of ENTRY_META) {
      for (const locale of ['zh','en'] as const) {
        const html = render(<ExperienceThumbnail entry={entry}/>, {locale})
        expect(html).toContain(`data-thumbnail="${entry.slug}"`)
        expect(html).toContain(`data-preview="${entry.slug}"`)
        expect(html).toContain('data-active="false"')
        expect(html.length).toBeGreaterThan(600)
        expect(html).not.toMatch(/<(button|input|a|textarea|select)\b/)
      }
    }
  })
  it('uses the new scenes throughout the wall, catalogue, discovery, comparison and live index', () => {
    setServerRoute('/')
    expect(render(<HomePage/>)).toContain('data-thumbnail="aurora-gradient"')
    const catalogue = render(<BrowsePage/>)
    const feel = render(<FeelPage/>)
    for (const slug of THUMBNAIL_SLUGS) {
      expect(catalogue).toContain(`data-thumbnail="${slug}"`)
      expect(feel).toContain(`data-thumbnail="${slug}"`)
    }
    expect(render(<ComparePage/>)).toContain('experience-thumbnail--compare')
    const index = render(<LiveIndexPage/>)
    for (const {slug} of LIVE_DEMOS) expect(index).toContain(`data-thumbnail="${slug}"`)
  })
})

describe('legacy backdrop and archive shares',()=>{
  it('opens a real archive for old stage links and preserves controls when entering the new scene',()=>{
    setServerRoute('/entry/frosted-glass?stage=photo&blur=24')
    try{
      const html=render(<EntryDetailPage slug="frosted-glass"/>)
      expect(html).toContain('exhibit-stage')
      expect(html).not.toContain('class="experience-shell"')
      expect(html).toContain('href="/entry/frosted-glass/?blur=24"')
      expect(html).toContain('blur=24&amp;stage=photo&amp;view=lab')
    }finally{setServerRoute('/')}
  })
})
