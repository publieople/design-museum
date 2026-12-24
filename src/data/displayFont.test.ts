import { describe, expect, it } from 'vitest'
import { DISPLAY_CHARS } from '../assets/fonts/displayChars'
import { STRINGS } from '../i18n/strings'
import { ENTRY_META } from './meta'
import { CATEGORIES } from './taxonomy'

/** 标题字体是子集：少一个字，那个字就会掉回系统字体，粗细一眼看得出不对。 */

const HAN = /[\u4e00-\u9fff]/g

function missing(text: string): string[] {
  return [...new Set(text.match(HAN) ?? [])].filter((char) => !DISPLAY_CHARS.includes(char))
}

describe('标题字体子集', () => {
  const hint = '重新生成见 scripts/gen-display-font.mjs'

  it('盖住全部词条名、俗称与厅名', () => {
    const names = ENTRY_META.flatMap((entry) => [entry.nameZh, ...entry.aliases])
    expect(missing([...names, ...CATEGORIES.map((item) => item.nameZh)].join('')), hint).toEqual([])
  })

  it('盖住全部界面文案', () => {
    const copy = Object.values(STRINGS).map((item) => item.zh)
    expect(missing(copy.join('')), hint).toEqual([])
  })
})
