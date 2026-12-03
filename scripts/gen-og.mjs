#!/usr/bin/env node
/**
 * 生成社交分享图 public/og.png（1200×630）。
 *
 *   pnpm gen:og
 *
 * 以前的 og.png 是手画的静态图，数字写着「30 可交互效果标本」，词条涨到 44 之后
 * 就过期了。这里把数字从 public/catalog.json（或词条源码）现算出来，再用本机
 * Chrome 无头模式渲染成图，改成 N 件标本时重跑一次即可。
 *
 * 字体从 node_modules 里读 woff2 内联成 data URI，不联网、不依赖新包。
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const ROOT = process.cwd()
const OUT = resolve(ROOT, 'public/og.png')

const CHROME_CANDIDATES = [
  process.env.CHROME_BIN,
  'google-chrome-stable',
  'google-chrome',
  'chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
].filter(Boolean)

function findChrome() {
  for (const candidate of CHROME_CANDIDATES) {
    try {
      execFileSync(candidate, ['--version'], { stdio: 'ignore' })
      return candidate
    } catch {
      /* 换下一个 */
    }
  }
  throw new Error('找不到 Chrome，请用 CHROME_BIN 指定路径')
}

/** 词条数与展厅数：优先读 gen:catalog 的产物，没有就从源码数 */
function readCounts() {
  const catalogPath = resolve(ROOT, 'public/catalog.json')
  if (existsSync(catalogPath)) {
    const catalog = JSON.parse(readFileSync(catalogPath, 'utf8'))
    const entries = catalog.counts?.entries ?? catalog.entries?.length ?? 0
    const halls = catalog.counts?.perCategory ? Object.keys(catalog.counts.perCategory).length : 0
    const vocab = catalog.vocab?.categories?.length ?? halls
    return { entries, halls: vocab || halls }
  }

  const dir = resolve(ROOT, 'src/data/entries')
  const files = readdirSync(dir).filter((name) => name.endsWith('.ts'))
  return { entries: files.length, halls: 5 }
}

function inlineFont(pkg, file) {
  const path = resolve(ROOT, 'node_modules', pkg, 'files', file)
  if (!existsSync(path)) return ''
  const base64 = readFileSync(path).toString('base64')
  return `data:font/woff2;base64,${base64}`
}

const { entries, halls } = readCounts()

const display = inlineFont('@fontsource-variable/space-grotesk', 'space-grotesk-latin-wght-normal.woff2')
const mono = inlineFont('@fontsource-variable/jetbrains-mono', 'jetbrains-mono-latin-wght-normal.woff2')

const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<style>
  @font-face {
    font-family: 'Space Grotesk';
    src: url(${display}) format('woff2-variations');
    font-weight: 300 700;
  }
  @font-face {
    font-family: 'JetBrains Mono';
    src: url(${mono}) format('woff2-variations');
    font-weight: 100 800;
  }
  * { box-sizing: border-box; margin: 0; }
  html, body { width: 1200px; height: 630px; }
  body {
    background: #141414;
    color: #f2f0e9;
    font-family: 'Space Grotesk', 'Microsoft YaHei', 'PingFang SC', system-ui, sans-serif;
    padding: 68px 72px 56px;
    display: flex;
    flex-direction: column;
  }
  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-family: 'JetBrains Mono', monospace;
    font-size: 13px;
    letter-spacing: 0.22em;
    color: #b8b3a6;
    text-transform: uppercase;
  }
  .chips { display: flex; gap: 10px; }
  .chips i { width: 20px; height: 20px; border-radius: 4px; display: block; }
  h1 {
    margin-top: 78px;
    font-size: 84px;
    line-height: 1.04;
    letter-spacing: -0.03em;
    font-weight: 600;
  }
  h1 em { font-style: normal; color: #ff614a; }
  p.lede {
    margin-top: 30px;
    max-width: 30em;
    font-size: 24px;
    line-height: 1.55;
    color: #c9c4b7;
    font-weight: 400;
  }
  .bottom {
    margin-top: auto;
    padding-top: 26px;
    border-top: 1px solid #34322d;
    display: flex;
    align-items: flex-end;
    gap: 56px;
  }
  .stat strong {
    display: block;
    font-size: 44px;
    line-height: 1;
    font-weight: 600;
    letter-spacing: -0.02em;
  }
  .stat span {
    display: block;
    margin-top: 8px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 12px;
    letter-spacing: 0.14em;
    color: #b8b3a6;
  }
  .url {
    margin-left: auto;
    font-family: 'JetBrains Mono', monospace;
    font-size: 15px;
    color: #9a958a;
    padding-bottom: 4px;
  }
</style>
</head>
<body>
  <div class="top">
    <span>Frontend Design Museum · 前端设计博物馆</span>
    <span class="chips">
      <i style="background:#ffd166"></i>
      <i style="background:#ff614a"></i>
      <i style="background:#4ecdc4"></i>
      <i style="background:#5b9dff"></i>
    </span>
  </div>

  <h1>先给效果起个名字，<br />再让 <em>AI</em> 实现它。</h1>
  <p class="lede">想要一个效果但说不出来？在这里找到它的名字，调好参数，复制成一句 AI 听得懂的需求。</p>

  <div class="bottom">
    <div class="stat"><strong>${entries}</strong><span>可交互标本</span></div>
    <div class="stat"><strong>${halls}</strong><span>个展厅</span></div>
    <div class="stat"><strong>中 / EN</strong><span>术语对照</span></div>
    <div class="url">publieople.github.io/design-museum</div>
  </div>
</body>
</html>`

const workdir = mkdtempSync(join(tmpdir(), 'dm-og-'))
const pagePath = join(workdir, 'og.html')
writeFileSync(pagePath, html, 'utf8')

const chrome = findChrome()
try {
  execFileSync(
    chrome,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      '--window-size=1200,630',
      '--default-background-color=00000000',
      `--screenshot=${OUT}`,
      `file:///${pagePath.replace(/\\/g, '/')}`,
    ],
    { stdio: 'inherit' },
  )
} finally {
  rmSync(workdir, { recursive: true, force: true })
}

console.log(`og.png 已更新：${entries} 件标本 / ${halls} 个展厅`)
