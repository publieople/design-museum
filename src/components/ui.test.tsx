import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Button, buttonClass } from './Button'
import { Clamp } from './Clamp'
import { EmptyState } from './EmptyState'
import { Kbd, Tag } from './Meta'
import {
  IconArrowRight,
  IconArrowUpRight,
  IconCheck,
  IconChevronDown,
  IconClose,
  IconCopy,
  IconExternal,
  IconMenu,
  IconReplay,
  IconSearch,
  IconSettings,
} from './icons'

/** P1 基础小件的冒烟：只保证 SSR 不炸、类名拼装正确；好不好看靠截图验收。 */

const ICONS = {
  IconSearch,
  IconMenu,
  IconClose,
  IconArrowRight,
  IconArrowUpRight,
  IconCopy,
  IconCheck,
  IconChevronDown,
  IconSettings,
  IconExternal,
  IconReplay,
}

describe('icons', () => {
  it('每个图标都是 16px 的内联描边 SVG，且对读屏隐藏', () => {
    for (const [name, Icon] of Object.entries(ICONS)) {
      const html = renderToString(<Icon />)
      expect(html, name).toContain('viewBox="0 0 24 24"')
      expect(html, name).toContain('width="16"')
      expect(html, name).toContain('height="16"')
      expect(html, name).toContain('fill="none"')
      expect(html, name).toContain('stroke="currentColor"')
      expect(html, name).toContain('stroke-width="1.5"')
      expect(html, name).toContain('stroke-linecap="round"')
      expect(html, name).toContain('stroke-linejoin="round"')
      expect(html, name).toContain('aria-hidden="true"')
    }
  })

  it('支持自定义尺寸与类名', () => {
    const html = renderToString(<IconSearch size={20} className="shrink-0" />)
    expect(html).toContain('width="20"')
    expect(html).toContain('height="20"')
    expect(html).toContain('class="shrink-0"')
  })
})

describe('Button', () => {
  it('buttonClass 默认 primary + md', () => {
    expect(buttonClass()).toBe(buttonClass({ variant: 'primary', size: 'md' }))
  })

  it('buttonClass 三种变体与两档尺寸各不相同，且都取自展厅色或 currentColor', () => {
    const primary = buttonClass({ variant: 'primary' })
    expect(primary).toContain('bg-accent')
    expect(primary).toContain('text-accent-ink')

    // 次操作会放到任何一面墙上，不能写死某个文字色
    for (const variant of ['secondary', 'ghost'] as const) {
      expect(buttonClass({ variant }), variant).toContain('hover:bg-current/')
      expect(buttonClass({ variant }), variant).not.toMatch(/\btext-(ink|accent)/)
    }

    expect(buttonClass({ size: 'sm' })).toContain('min-h-9')
    expect(buttonClass({ size: 'md' })).toContain('min-h-11')
  })
  it('Button 透传原生属性，默认 type=button', () => {
    const plain = renderToString(<Button>确定</Button>)
    expect(plain).toContain('type="button"')
    expect(plain).toContain('确定')

    const html = renderToString(
      <Button type="submit" disabled variant="secondary" size="sm" className="w-full">
        提交
      </Button>,
    )
    expect(html).toContain('type="submit"')
    expect(html).toContain('disabled')
    expect(html).toContain('min-h-9')
    expect(html).toContain('w-full')
    expect(html).toContain('提交')
  })
})

describe('Tag / Kbd', () => {
  it('Tag 只有真正的代码才用等宽字', () => {
    const plain = renderToString(<Tag>毛玻璃</Tag>)
    expect(plain).toContain('毛玻璃')
    expect(plain).not.toContain('font-mono')
    expect(renderToString(<Tag code>backdrop-filter</Tag>)).toContain('font-mono')
  })

  it('Kbd 渲染键帽', () => {
    const html = renderToString(<Kbd>/</Kbd>)
    expect(html).toContain('<kbd')
    expect(html).toContain('/')
  })
})

describe('EmptyState', () => {
  it('EmptyState 渲染标题、解释与出口', () => {
    const html = renderToString(
      <EmptyState
        title="没有找到"
        body="换个说法或看看词条库。"
        action={<Button size="sm">清除筛选</Button>}
      />,
    )
    expect(html).toContain('没有找到')
    expect(html).toContain('换个说法或看看词条库。')
    expect(html).toContain('<button')
    expect(html).toContain('清除筛选')
  })

  it('EmptyState 的 body 与 action 都可省略', () => {
    const html = renderToString(<EmptyState title="空" />)
    expect(html).toContain('空')
    expect(html).not.toContain('text-caption')
    expect(html).not.toContain('<button')
  })
})

describe('Clamp', () => {
  it('单行默认 span.clamp-x；服务端量不出溢出，不带 data-clamped 与 title', () => {
    const html = renderToString(<Clamp>Sticky Header</Clamp>)
    expect(html).toContain('<span')
    expect(html).toContain('class="clamp-x"')
    expect(html).toContain('Sticky Header')
    expect(html).not.toContain('data-clamped')
    expect(html).not.toContain('title=')
  })

  it('多行用 p.clamp-y，并把行数写进 --clamp-lines', () => {
    const html = renderToString(
      <Clamp axis="y" as="p" lines={3} className="text-caption">
        很长的一句话
      </Clamp>,
    )
    expect(html).toContain('<p')
    expect(html).toContain('class="clamp-y text-caption"')
    expect(html).toContain('--clamp-lines:3')
    expect(html).not.toContain('data-clamped')
  })
})
