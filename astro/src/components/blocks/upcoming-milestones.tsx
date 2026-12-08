import * as React from 'react'
import { ArrowRightIcon, ArrowUpRightIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { convertInlineMarkdown } from '@/lib/changelog'
import { formatReleaseDate, getChannelBadgeStyle, type ChannelType, type Release } from '@/lib/releases'
import { cn } from '@/lib/utils'

function parseUtcMidnight(dateStr: string): number {
  const ts = Date.parse(`${dateStr.slice(0, 10)}T00:00:00Z`)
  return Number.isNaN(ts) ? 0 : ts
}

function resolveChannel(release: Release): ChannelType {
  if (release.release_name === 'beta') return 'beta'
  if (release.release_name === 'nightly') return 'nightly'
  return 'upcoming'
}

export default function UpcomingMilestones({
  upcomingReleases,
  initialDateIso,
}: {
  upcomingReleases: Release[]
  initialDateIso: string
}) {
  const [nowMs, setNowMs] = React.useState<number>(() => parseUtcMidnight(initialDateIso))

  React.useEffect(() => {
    const todayIso = new Date().toISOString().slice(0, 10)
    setNowMs(parseUtcMidnight(todayIso))
  }, [])

  if (upcomingReleases.length === 0) {
    return (
      <div className='rounded-xl border border-dashed border-border bg-card/50 px-6 py-12 text-center'>
        <p className='text-sm font-medium text-foreground'>No upcoming releases found</p>
        <p className='mt-1 text-xs text-muted-foreground'>Release data may not have been generated yet.</p>
      </div>
    )
  }

  return (
    <div className='space-y-4'>
      {upcomingReleases.map(release => {
        const channel = resolveChannel(release)
        const badge = getChannelBadgeStyle(channel)

        const targetMs = parseUtcMidnight(release.date)
        const branchMs = release.branch_date
          ? parseUtcMidnight(release.branch_date)
          : targetMs - 42 * 86_400_000

        const totalSpan = Math.max(targetMs - branchMs, 86_400_000)
        const elapsed = nowMs - branchMs
        const progressPct = Math.max(0, Math.min(100, Math.round((elapsed / totalSpan) * 100)))
        const daysLeft = Math.ceil((targetMs - nowMs) / 86_400_000)

        return (
          <article
            key={release.version}
            className={cn(
              'rounded-xl border border-border/80 bg-card p-5 shadow-2xs transition-colors',
              badge.accentBorderClassName
            )}
          >
            <div className='flex flex-wrap items-start justify-between gap-4'>
              <div>
                <div className='flex flex-wrap items-center gap-2.5'>
                  <a
                    href={`/v/${release.version}`}
                    className='text-xl font-semibold tracking-tight text-foreground transition-colors hover:text-rust'
                  >
                    Rust <span className='font-mono tabular-nums'>{release.version}</span>
                  </a>
                  <Badge variant='outline' className={badge.className}>
                    {badge.label}
                  </Badge>
                </div>
                <p className='mt-1 text-sm text-muted-foreground'>
                  Expected on{' '}
                  <span className='font-mono text-xs tabular-nums text-foreground/85'>
                    {formatReleaseDate(release.date, 'long')}
                  </span>
                </p>
              </div>

              <div className='text-right'>
                {daysLeft > 0 ? (
                  <>
                    <div className='font-mono text-2xl font-semibold tabular-nums text-foreground'>
                      {daysLeft}
                    </div>
                    <div className='text-xs text-muted-foreground'>
                      {daysLeft === 1 ? 'day left' : 'days left'}
                    </div>
                  </>
                ) : daysLeft === 0 ? (
                  <div className='font-mono text-sm font-semibold text-emerald-600 dark:text-emerald-400'>
                    Due today
                  </div>
                ) : (
                  <div className='font-mono text-sm font-medium text-muted-foreground'>
                    Release window passed
                  </div>
                )}
              </div>
            </div>

            <div className='mt-4 space-y-1.5'>
              <div className='h-1.5 w-full overflow-hidden rounded-full bg-secondary'>
                <div
                  className={cn('h-full rounded-full transition-[width] duration-300 ease-out', badge.barClassName)}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className='flex items-center justify-between font-mono text-[11px] tabular-nums text-muted-foreground'>
                <span>
                  {release.branch_date
                    ? `Branched ${formatReleaseDate(release.branch_date)}`
                    : '6-week cycle'}
                </span>
                <span>{progressPct}% of cycle elapsed</span>
                <span>Releases {formatReleaseDate(release.date)}</span>
              </div>
            </div>

            {release.issues && release.issues.length > 0 && (
              <div className='mt-4 border-t border-border/60 pt-4'>
                <div className='mb-2 flex items-center justify-between text-xs font-medium text-muted-foreground'>
                  <span>Merged PRs</span>
                  <span className='font-mono tabular-nums'>{release.issues.length}</span>
                </div>
                <ul className='space-y-1.5 text-sm'>
                  {release.issues.slice(0, 5).map(issue => (
                    <li key={issue.number} className='flex items-start justify-between gap-3'>
                      <a
                        href={issue.html_url}
                        target='_blank'
                        rel='noopener noreferrer'
                        className='group/pr inline-flex min-w-0 items-baseline gap-1 text-foreground/90 transition-colors hover:text-rust'
                      >
                        <span
                          className='min-w-0 break-words'
                          dangerouslySetInnerHTML={{ __html: convertInlineMarkdown(issue.title) }}
                        />
                        <ArrowUpRightIcon className='size-3 shrink-0 translate-y-0.5 text-muted-foreground/60 transition-transform duration-150 group-hover/pr:translate-x-0.5 group-hover/pr:-translate-y-0.5 group-hover/pr:text-rust' />
                      </a>
                      <span className='shrink-0 font-mono text-xs tabular-nums text-muted-foreground'>
                        #{issue.number}
                      </span>
                    </li>
                  ))}
                </ul>
                <a
                  href={`/v/${release.version}`}
                  className='group mt-3 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground'
                >
                  <span>
                    {release.issues.length > 5
                      ? `View all ${release.issues.length} merged PRs`
                      : `View Rust ${release.version} details`}
                  </span>
                  <ArrowRightIcon className='size-3.5 transition-transform duration-150 group-hover:translate-x-0.5' />
                </a>
              </div>
            )}
          </article>
        )
      })}
    </div>
  )
}
