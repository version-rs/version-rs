import * as React from 'react'
import { ChevronDownIcon, ChevronRightIcon, SearchIcon, XIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { formatReleaseDate, getChannelBadgeStyle, type ChannelType, type Release } from '@/lib/releases'
import { cn } from '@/lib/utils'

type FilterTab = 'all' | 'modern' | 'legacy'

function resolveChannel(release: Release, latestStable?: string): ChannelType | null {
  if (release.is_unreleased) {
    if (release.release_name === 'nightly') return 'nightly'
    if (release.release_name === 'beta') return 'beta'
    return 'upcoming'
  }
  if (release.version === latestStable) return 'stable'
  return null
}

function groupByYear(releases: Release[]): Array<{ year: string; items: Release[] }> {
  const groups = new Map<string, Release[]>()
  for (const r of releases) {
    const year = (r.date || '').slice(0, 4) || 'Other'
    const existing = groups.get(year)
    if (existing) {
      existing.push(r)
    } else {
      groups.set(year, [r])
    }
  }
  return Array.from(groups.entries()).map(([year, items]) => ({ year, items }))
}

function ReleaseRow({ release, latestStable }: { release: Release; latestStable?: string }) {
  const channel = resolveChannel(release, latestStable)
  const badge = channel ? getChannelBadgeStyle(channel) : null

  return (
    <a
      href={`/v/${release.version}`}
      className='group flex items-center justify-between gap-4 px-4 py-2.5 transition-colors hover:bg-muted/50'
    >
      <div className='flex min-w-0 items-center gap-2.5'>
        <span className='font-mono text-sm font-medium tabular-nums text-foreground transition-colors group-hover:text-rust'>
          {release.version}
        </span>
        {badge && (
          <Badge variant='outline' className={cn('text-[11px] px-2 py-0', badge.className)}>
            {badge.label}
          </Badge>
        )}
      </div>
      <div className='flex shrink-0 items-center gap-2'>
        <span className='font-mono text-xs tabular-nums text-muted-foreground'>
          {formatReleaseDate(release.date)}
        </span>
        <ChevronRightIcon className='size-4 text-muted-foreground/50 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-foreground' />
      </div>
    </a>
  )
}

export default function VersionsBrowser({
  releases,
  latestStable,
}: {
  releases: Release[]
  latestStable?: string
}) {
  const [query, setQuery] = React.useState('')
  const [tab, setTab] = React.useState<FilterTab>('all')
  const [showLegacy, setShowLegacy] = React.useState(false)

  const q = query.trim().toLowerCase()

  const filtered = React.useMemo(() => {
    return releases.filter(r => {
      const isModern = r.version.startsWith('1.')
      if (tab === 'modern' && !isModern) return false
      if (tab === 'legacy' && isModern) return false
      if (!q) return true
      return (
        r.version.toLowerCase().includes(q) ||
        (r.release_name?.toLowerCase().includes(q) ?? false) ||
        (r.date?.slice(0, 4).includes(q) ?? false)
      )
    })
  }, [releases, tab, q])

  const modern = React.useMemo(() => filtered.filter(r => r.version.startsWith('1.')), [filtered])
  const legacy = React.useMemo(() => filtered.filter(r => !r.version.startsWith('1.')), [filtered])
  const yearGroups = React.useMemo(() => groupByYear(modern), [modern])

  const legacyExpanded = tab === 'legacy' || Boolean(q) || showLegacy

  return (
    <div className='space-y-6'>
      <div className='flex flex-col gap-3 rounded-xl border border-border/80 bg-card p-3.5 shadow-2xs sm:flex-row sm:items-center sm:justify-between'>
        <div className='relative flex-1'>
          <SearchIcon className='pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground' />
          <Input
            type='search'
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder='Filter by version (e.g. 1.85), channel, or year...'
            aria-label='Filter Rust versions'
            className='pl-9 pr-8'
          />
          {query && (
            <button
              type='button'
              onClick={() => setQuery('')}
              aria-label='Clear filter'
              className='absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded p-0.5 text-muted-foreground transition-colors hover:text-foreground'
            >
              <XIcon className='size-3.5' />
            </button>
          )}
        </div>

        <div className='inline-flex shrink-0 items-center rounded-lg bg-muted p-0.5 text-xs' role='group' aria-label='Version series filter'>
          {(
            [
              { key: 'all', label: 'All' },
              { key: 'modern', label: '1.x' },
              { key: 'legacy', label: '0.x Legacy' },
            ] as const
          ).map(option => (
            <button
              key={option.key}
              type='button'
              onClick={() => setTab(option.key)}
              className={cn(
                'cursor-pointer rounded-md px-2.5 py-1.5 font-medium transition-colors',
                tab === option.key
                  ? 'bg-background text-foreground shadow-2xs'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className='rounded-xl border border-dashed border-border bg-card/50 px-6 py-12 text-center'>
          <p className='text-sm font-medium text-foreground'>No matching Rust versions</p>
          <p className='mt-1 text-xs text-muted-foreground'>
            Try searching for a version like <span className='font-mono'>1.80</span> or year <span className='font-mono'>2024</span>.
          </p>
          <button
            type='button'
            onClick={() => {
              setQuery('')
              setTab('all')
            }}
            className='mt-4 cursor-pointer rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted/60'
          >
            Reset filter
          </button>
        </div>
      ) : (
        <div className='space-y-6'>
          {yearGroups.map(group => (
            <section key={group.year} className='space-y-2'>
              <div className='flex items-center justify-between px-1'>
                <h2 className='font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                  {group.year}
                </h2>
                <span className='font-mono text-xs tabular-nums text-muted-foreground'>
                  {group.items.length} {group.items.length === 1 ? 'release' : 'releases'}
                </span>
              </div>
              <div className='divide-y divide-border/60 overflow-hidden rounded-xl border border-border/80 bg-card shadow-2xs'>
                {group.items.map(r => (
                  <ReleaseRow key={r.version} release={r} latestStable={latestStable} />
                ))}
              </div>
            </section>
          ))}

          {legacy.length > 0 && (
            <section className='space-y-2 pt-2'>
              <button
                type='button'
                onClick={() => setShowLegacy(v => !v)}
                aria-expanded={legacyExpanded}
                className='flex w-full cursor-pointer items-center justify-between rounded-xl border border-border/80 bg-card px-4 py-3 text-left text-sm font-medium text-foreground transition-colors hover:bg-muted/40'
              >
                <span>
                  Legacy versions (0.x)
                  <span className='ml-2 font-mono text-xs tabular-nums text-muted-foreground'>
                    {legacy.length} {legacy.length === 1 ? 'release' : 'releases'}
                  </span>
                </span>
                <ChevronDownIcon
                  className={cn(
                    'size-4 text-muted-foreground transition-transform duration-200',
                    legacyExpanded && 'rotate-180'
                  )}
                />
              </button>

              {legacyExpanded && (
                <div className='divide-y divide-border/60 overflow-hidden rounded-xl border border-border/80 bg-card shadow-2xs'>
                  {legacy.map(r => (
                    <ReleaseRow key={r.version} release={r} latestStable={latestStable} />
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  )
}
