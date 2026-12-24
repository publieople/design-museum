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
 * 字体用站内的标题字体子集（src/assets/fonts）内联成 data URI，不联网、不依赖新包。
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

function inlineFont(file) {
  const base64 = readFileSync(resolve(ROOT, 'src/assets/fonts', file)).toString('base64')
  return `data:font/woff2;base64,${base64}`
}

const { entries, halls } = readCounts()

/** 馆标取站内组件的图形；favicon 是给小尺寸用的简化版，放大不好看 */
function readMark() {
  const source = readFileSync(resolve(ROOT, 'src/components/MuseumMark.tsx'), 'utf8')
  const shapes = [...source.matchAll(/ d="([^"]+)"/g)].map((match) => match[1])
  if (!shapes.length) throw new Error('src/components/MuseumMark.tsx 里没有找到图形')
  return `<svg class="mark" viewBox="0 0 28 28"><path d="${shapes.join('')}" /></svg>`
}

// 和首页同一套白墙与五盏灯（src/styles/global.css 的 --canvas / --ink / --lamp-*）
const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<style>
  @font-face {
    font-family: 'Museum Latin';
    src: url(${inlineFont('museum-display-latin.woff2')}) format('woff2');
    font-weight: 400 900;
  }
  @font-face {
    font-family: 'Museum ZH';
    src: url(${inlineFont('museum-display-zh.woff2')}) format('woff2');
    font-weight: 500;
  }
  * { box-sizing: border-box; margin: 0; }
  html, body { width: 1200px; height: 630px; }
  body {
    position: relative;
    padding: 64px;
    background: #ffffff;
    color: #111113;
    font-family: 'Museum Latin', 'Museum ZH', sans-serif;
    font-weight: 500;
  }
  h1 { font-size: 78px; font-weight: 500; line-height: 1.2; letter-spacing: -0.02em; }
  .site { margin-top: 28px; font-size: 30px; color: #696970; }
  .mark { position: absolute; right: 64px; bottom: 64px; width: 336px; height: 336px; fill: none; stroke: #111113; stroke-width: 2.25; stroke-linecap: round; }
  ul { position: absolute; left: 64px; bottom: 64px; display: flex; gap: 14px 32px; flex-wrap: wrap; width: 620px; padding: 0; list-style: none; font-size: 26px; }
  li { display: flex; align-items: center; gap: 12px; }
  li::before { content: ''; width: 14px; height: 14px; border-radius: 50%; background: var(--lamp); }
</style>
</head>
<body>
  <h1>先给效果起个名字，<br />再让 AI 实现它。</h1>
  <p class="site">前端设计博物馆 · ${entries} 件活的展品</p>
  <ul>
    <li style="--lamp:#4361ff">动效与节奏</li>
    <li style="--lamp:#00bd7e">交互反馈</li>
    <li style="--lamp:#ffb700">布局与结构</li>
    <li style="--lamp:#ff5aa5">视觉质感</li>
    <li style="--lamp:#ff6426">排版与文字</li>
  </ul>
  ${readMark()}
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
