import type { EntryMeta } from '../data/types'
import { normalizeText } from './search'

/** 每份词条表只归一化一次：推荐算法要两两比对，逐次重算会让打开详情页多等几十毫秒 */
const indexes = new WeakMap<EntryMeta[], Map<string, EntryMeta>>()

function indexOf(entries: EntryMeta[]): Map<string, EntryMeta> {
  const cached = indexes.get(entries)
  if (cached) return cached

  const index = new Map<string, EntryMeta>()
  const add = (name: string, entry: EntryMeta) => {
    const key = normalizeText(name)
    if (!index.has(key)) index.set(key, entry)
  }
  for (const entry of entries) {
    add(entry.nameZh, entry)
    add(entry.nameEn, entry)
  }
  for (const entry of entries) entry.aliases.forEach((alias) => add(alias, entry))

  indexes.set(entries, index)
  return index
}

/**
 * 把「容易搞混」里写的名字解析成站内词条。
 *
 * 词条数据里的 confusions.with 是给人看的短标签，写法不统一：
 * 有正式中文名（毛玻璃）、英文名（frosted glass）、别名（磨砂玻璃），
 * 也有带说明的短语（模糊滤镜 blur()、hover 换底色）和根本不是词条的概念（半透明）。
 * 详情页要靠这个函数决定「打开对照 →」能不能点，所以只认归一化后的**精确**匹配：
 * 命中返回词条，没命中返回 null 让页面当纯文本渲染——宁可不给链接，也不能用模糊匹配
 * 硬凑出一个错误的对照。
 *
 * 归一化复用 search.ts 的 normalizeText：折全角、小写、去掉空白与标点，
 * 所以大小写、全角字母/空格、中英文标点都不影响匹配。
 * 匹配顺序先 nameZh / nameEn 再 aliases：别名可能在不同词条之间重复，正式名优先。
 */
export function resolveConfusionTarget(label: string, entries: EntryMeta[]): EntryMeta | null {
  // 签名虽然要求 string，但标签来自生成物内容，兜一手避免脏数据把详情页打崩
  if (typeof label !== 'string') return null
  const needle = normalizeText(label)
  if (!needle) return null

  return indexOf(entries).get(needle) ?? null
}
