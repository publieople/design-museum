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

// 和首页平面图同一套墙色（src/styles/global.css 的 --hall-*）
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
    font-weight: 900;
  }
  * { box-sizing: border-box; margin: 0; }
  html, body { width: 1200px; height: 630px; }
  body {
    display: grid;
    grid-template-columns: 5fr 4fr 3fr;
    grid-template-rows: 196px 196px 238px;
    grid-template-areas: 'lobby lobby motion' 'lobby lobby visual' 'type layout feedback';
    background: #eef0f0;
    color: #15181a;
    font-family: 'Museum Latin', 'Museum ZH', sans-serif;
    font-weight: 900;
  }
  .lobby {
    grid-area: lobby;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 52px 56px 44px;
  }
  h1 { font-size: 88px; line-height: 1.1; letter-spacing: -0.02em; }
  .site { font-size: 28px; }
  .room { padding: 24px 28px; font-size: 38px; line-height: 1.2; }
</style>
</head>
<body>
  <div class="lobby">
    <h1>先给效果起个名字，<br />再让 AI 实现它。</h1>
    <p class="site">前端设计博物馆 · ${entries} 件活的展品</p>
  </div>
  <div class="room" style="grid-area:motion;background:#2a47a8;color:#fff">动效与节奏</div>
  <div class="room" style="grid-area:visual;background:#ee9fb2">视觉质感</div>
  <div class="room" style="grid-area:type;background:#c23d1a;color:#fff">排版与文字</div>
  <div class="room" style="grid-area:layout;background:#efb930">布局与结构</div>
  <div class="room" style="grid-area:feedback;background:#0f755e;color:#fff">交互反馈</div>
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
