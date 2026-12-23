/**
 * 生成标题字体子集：src/assets/fonts/museum-display-{zh,latin}.woff2 与 displayChars.ts。
 *
 * 中文整包十几 MB，站内标题只用得到几百个字，所以只留用到的字。
 * subset-font 与源字体都只是生成期工具，不进依赖，装在临时目录里（和 gen-pinyin.mjs 同一个套路）：
 *
 *   mkdir -p /tmp/display-font && cd /tmp/display-font
 *   npm init -y && npm i subset-font@2 @fontsource-variable/archivo@5
 *   curl -Lo NotoSansSC.ttf 'https://github.com/google/fonts/raw/main/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf'
 *   node <仓库>/scripts/gen-display-font.mjs
 *
 * 取字范围：全部词条的 nameZh / aliases、taxonomy.ts、strings.ts 里的汉字与中文标点。
 * src/data/displayFont.test.ts 会拦下「标题里有字、字体里没字」的情况。
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO = fileURLToPath(new URL('../', import.meta.url))
const TOOLS = process.env.DISPLAY_FONT_DIR || process.cwd()
const OUT_DIR = join(REPO, 'src/assets/fonts')

const require = createRequire(join(TOOLS, 'package.json'))
const loaded = require('subset-font')
const subsetFont = loaded.default ?? loaded

const CJK = /[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/gu

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((item) => {
    const full = join(dir, item.name)
    if (item.isDirectory()) return walk(full)
    return item.name.endsWith('.ts') ? [full] : []
  })
}

function entryText(source) {
  const name = source.match(/\bnameZh:\s*(['"])(.*?)\1/s)?.[2] ?? ''
  const aliases = source.match(/\baliases:\s*\[([\s\S]*?)\]/)?.[1] ?? ''
  return name + aliases
}

const sources = [
  ...walk(join(REPO, 'src/data/entries')).map((file) => entryText(readFileSync(file, 'utf8'))),
  readFileSync(join(REPO, 'src/data/taxonomy.ts'), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, ''),
  readFileSync(join(REPO, 'src/i18n/strings.ts'), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, ''),
].join('')

const chars = [...new Set(sources.match(CJK) ?? [])].sort().join('')

mkdirSync(OUT_DIR, { recursive: true })

const zh = await subsetFont(readFileSync(join(TOOLS, 'NotoSansSC.ttf')), chars, {
  targetFormat: 'woff2',
  variationAxes: { wght: 900 },
})
writeFileSync(join(OUT_DIR, 'museum-display-zh.woff2'), zh)

const latinSource = join(
  TOOLS,
  'node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2',
)
const ascii = Array.from({ length: 95 }, (_, index) => String.fromCharCode(32 + index)).join('')
const latin = await subsetFont(readFileSync(latinSource), `${ascii}·–—‘’“”…×→←↑↓`, {
  targetFormat: 'woff2',
  variationAxes: { wght: { min: 400, max: 900 }, wdth: { min: 100, max: 125 } },
})
writeFileSync(join(OUT_DIR, 'museum-display-latin.woff2'), latin)

writeFileSync(
  join(OUT_DIR, 'displayChars.ts'),
  `/** 自动生成，请勿手改：标题字体子集里有的字。重新生成见 scripts/gen-display-font.mjs */\nexport const DISPLAY_CHARS =\n  '${chars.replace(/['\\]/g, '\\$&')}'\n`,
)

console.log(`zh ${chars.length} 字 ${(zh.length / 1024).toFixed(1)}KB · latin ${(latin.length / 1024).toFixed(1)}KB`)
