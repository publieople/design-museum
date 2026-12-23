import { useState } from 'react'
import { useT } from '../i18n'
import { Link } from '../lib/router'
import { buttonClass } from './Button'
import { SearchBox } from './SearchBox'

/** 404：先给一个能继续走的东西（搜索），再给两个出口（首页 / 词条库）。 */
export function NotFound() {
  const t = useT()
  const [query, setQuery] = useState('')

  return (
    <article className="page py-16">
      <div className="flex max-w-xl flex-col gap-6">
        <header className="flex flex-col gap-3">
          <h1 className="text-h1">{t('notFound.title')}</h1>
          <p className="text-body text-ink-2">{t('notFound.desc')}</p>
        </header>

        <SearchBox value={query} onChange={setQuery} />

        <div className="flex flex-wrap items-center gap-2">
          <Link to="/" className={buttonClass({ variant: 'primary' })}>
            {t('notFound.home')}
          </Link>
          <Link to="/browse" className={buttonClass({ variant: 'secondary' })}>
            {t('nav.browse')}
          </Link>
        </div>
      </div>
    </article>
  )
}
