import * as React from 'react'
import { ArrowUpRightIcon, SearchIcon, XIcon } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { convertInlineMarkdown } from '@/lib/changelog'
import { formatReleaseDate, type StabilizationPr } from '@/lib/releases'
import { cn } from '@/lib/utils'

type SortKey = 'newest' | 'oldest' | 'updated'

function getLabelClassName(name: string, isActive: boolean): string {
  if (isActive) {
    return 'border-rust/40 bg-rust-subtle text-rust'
  }
  if (name === 'disposition-merge' || name.includes('final-comment-period')) {
    return 'border-emerald-600/20 bg-emerald-600/10 text-emerald-700 hover:border-emerald-600/40 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-400'
  }
  if (name === 'S-blocked') {
    return 'border-red-600/20 bg-red-600/10 text-red-700 hover:border-red-600/40 dark:border-red-400/20 dark:bg-red-400/10 dark:text-red-400'
  }
  if (name.startsWith('S-') || name === 'needs-fcp') {
    return 'border-amber-600/20 bg-amber-600/10 text-amber-700 hover:border-amber-600/40 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-400'
  }
  if (name.startsWith('T-')) {
    return 'border-blue-600/20 bg-blue-600/10 text-blue-700 hover:border-blue-600/40 dark:border-blue-400/20 dark:bg-blue-400/10 dark:text-blue-400'
  }
  return 'border-border/80 bg-muted/60 text-muted-foreground hover:border-foreground/25 hover:text-foreground'
}

function formatAge(daysOld: number): string {
  if (daysOld <= 0) return 'Today'
  if (daysOld === 1) return '1d ago'
  return `${daysOld}d ago`
}

const PRIORITY_LABELS = new Set([
  'disposition-merge',
  'proposed-final-comment-period',
  'final-comment-period',
  'needs-fcp',
  'S-blocked',
])

export default function StabilizationsList({ prs }: { prs: StabilizationPr[] }) {
  const [query, setQuery] = React.useState('')
  const [selectedLabel, setSelectedLabel] = React.useState<string | null>(null)
  const [sortBy, setSortBy] = React.useState<SortKey>('newest')

  const labelCounts = React.useMemo(() => {
    const counts = new Map<string, number>()
    for (const pr of prs) {
      for (const label of pr.labels) {
        counts.set(label.name, (counts.get(label.name) || 0) + 1)
      }
    }
    return counts
  }, [prs])

  const topLabels = React.useMemo(() => {
    return Array.from(labelCounts.entries())
      .filter(([name]) => name.startsWith('T-') || PRIORITY_LABELS.has(name) || name.startsWith('S-'))
      .sort((a, b) => {
        const aScore = (PRIORITY_LABELS.has(a[0]) || a[0].startsWith('T-') ? 1000 : 0) + a[1]
        const bScore = (PRIORITY_LABELS.has(b[0]) || b[0].startsWith('T-') ? 1000 : 0) + b[1]
        return bScore - aScore
      })
      .slice(0, 8)
  }, [labelCounts])

  const filteredPrs = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = prs.filter(pr => {
      if (selectedLabel && !pr.labels.some(l => l.name === selectedLabel)) {
        return false
      }
      if (!q) return true
      return (
        pr.title.toLowerCase().includes(q) ||
        String(pr.number).includes(q.replace(/^#/, '')) ||
        pr.labels.some(l => l.name.toLowerCase().includes(q))
      )
    })

    return [...list].sort((a, b) => {
      if (sortBy === 'oldest') {
        if (b.days_old !== a.days_old) return b.days_old - a.days_old
        return a.number - b.number
      }
      if (sortBy === 'updated') {
        return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
      }
      if (a.days_old !== b.days_old) return a.days_old - b.days_old
      return b.number - a.number
    })
  }, [prs, query, selectedLabel, sortBy])

  const isFiltered = Boolean(query.trim() || selectedLabel)
  const selectedIsOutsideTop = Boolean(
    selectedLabel && !topLabels.some(([name]) => name === selectedLabel)
  )

  return (
    <div className='space-y-6'>
      <div className='space-y-3 rounded-xl border border-border/80 bg-card p-4 shadow-2xs'>
        <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <div className='relative flex-1'>
            <SearchIcon className='pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground' />
            <Input
              type='search'
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder='Title, PR number, or label'
              aria-label='Search stabilization pull requests'
              className='pl-9 pr-8'
            />
            {query && (
              <button
                type='button'
                onClick={() => setQuery('')}
                aria-label='Clear search'
                className='absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded p-0.5 text-muted-foreground transition-colors hover:text-foreground'
              >
                <XIcon className='size-3.5' />
              </button>
            )}
          </div>

          <div className='inline-flex shrink-0 items-center rounded-lg bg-muted p-0.5 text-xs' role='group' aria-label='Sort pull requests'>
            {(
              [
                { key: 'newest', label: 'Newest' },
                { key: 'oldest', label: 'Oldest' },
                { key: 'updated', label: 'Updated' },
              ] as const
            ).map(option => (
              <button
                key={option.key}
                type='button'
                aria-pressed={sortBy === option.key}
                onClick={() => setSortBy(option.key)}
                className={cn(
                  'cursor-pointer rounded-md px-3 py-2 font-medium transition motion-safe:active:scale-95',
                  sortBy === option.key
                    ? 'bg-card text-rust shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {topLabels.length > 0 && (
          <div className='flex flex-wrap items-center gap-1.5'>
            <button
              type='button'
              onClick={() => setSelectedLabel(null)}
              className={cn(
                'cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors',
                selectedLabel === null
                  ? 'border-rust/40 bg-rust-subtle text-rust'
                  : 'border-border/80 bg-muted/50 text-muted-foreground hover:border-foreground/25 hover:text-foreground'
              )}
            >
              All <span className='ml-1 font-mono tabular-nums opacity-75'>{prs.length}</span>
            </button>

            {topLabels.map(([name, count]) => {
              const active = selectedLabel === name
              return (
                <button
                  key={name}
                  type='button'
                  onClick={() => setSelectedLabel(active ? null : name)}
                  className={cn(
                    'cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors',
                    active
                      ? 'border-rust/40 bg-rust-subtle text-rust'
                      : 'border-border/80 bg-muted/50 text-muted-foreground hover:border-foreground/25 hover:text-foreground'
                  )}
                >
                  {name}
                  <span className='ml-1 font-mono tabular-nums opacity-75'>{count}</span>
                </button>
              )
            })}

            {selectedIsOutsideTop && selectedLabel && (
              <button
                type='button'
                onClick={() => setSelectedLabel(null)}
                className='inline-flex cursor-pointer items-center gap-1 rounded-md border border-rust/40 bg-rust-subtle px-2.5 py-1 text-xs font-medium text-rust transition-colors'
              >
                <span>{selectedLabel}</span>
                <XIcon className='size-3' />
              </button>
            )}
          </div>
        )}

        {isFiltered && (
          <div className='flex items-center justify-between border-t border-border/60 pt-2.5 text-xs text-muted-foreground'>
            <span>
              Showing <span className='font-mono font-medium tabular-nums text-foreground'>{filteredPrs.length}</span> of{' '}
              <span className='font-mono tabular-nums'>{prs.length}</span> pull requests
            </span>
            <button
              type='button'
              onClick={() => {
                setQuery('')
                setSelectedLabel(null)
              }}
              className='cursor-pointer font-medium text-foreground underline decoration-border underline-offset-3 hover:text-rust'
            >
              Reset filters
            </button>
          </div>
        )}
      </div>

      {filteredPrs.length === 0 ? (
        <div className='rounded-xl border border-dashed border-border bg-card/50 px-6 py-12 text-center'>
          <p className='text-sm font-medium text-foreground'>No matching stabilization PRs</p>
          <p className='mt-1 text-xs text-muted-foreground'>
            {prs.length === 0
              ? 'Data may not have been generated yet.'
              : 'Try adjusting your search query or clearing the active label filter.'}
          </p>
          {isFiltered && (
            <button
              type='button'
              onClick={() => {
                setQuery('')
                setSelectedLabel(null)
              }}
              className='mt-4 cursor-pointer rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted/60'
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className='space-y-3'>
          {filteredPrs.map(pr => (
            <article
              key={pr.number}
              className='rounded-md border border-border/80 bg-card p-4 transition-colors hover:border-foreground/25'
            >
              <div className='flex items-start justify-between gap-3'>
                <a
                  href={pr.url}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='group/link min-w-0 text-base font-medium leading-snug [overflow-wrap:anywhere] text-foreground transition-colors hover:text-rust'
                >
                  <span dangerouslySetInnerHTML={{ __html: convertInlineMarkdown(pr.title) }} />
                  <ArrowUpRightIcon className='ml-1 inline-block size-3.5 -translate-y-px text-muted-foreground/60 transition-transform duration-150 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 group-hover/link:text-rust' />
                </a>
                <span className='shrink-0 rounded-md border border-border/80 bg-muted/50 px-2 py-0.5 font-mono text-xs tabular-nums text-muted-foreground'>
                  #{pr.number}
                </span>
              </div>

              <div className='mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs tabular-nums text-muted-foreground'>
                <span>{formatAge(pr.days_old)}</span>
                <span className='text-border' aria-hidden='true'>&middot;</span>
                <span>Updated {formatReleaseDate(pr.updated_at)}</span>
              </div>

              {pr.labels.length > 0 && (
                <div className='mt-3 flex flex-wrap gap-1.5'>
                  {pr.labels.map(label => {
                    const isActive = selectedLabel === label.name
                    return (
                      <button
                        key={label.name}
                        type='button'
                        title={label.description || `Filter by ${label.name}`}
                        onClick={() => setSelectedLabel(isActive ? null : label.name)}
                        className={cn(
                          'cursor-pointer rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors',
                          getLabelClassName(label.name, isActive)
                        )}
                      >
                        {label.name}
                      </button>
                    )
                  })}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
