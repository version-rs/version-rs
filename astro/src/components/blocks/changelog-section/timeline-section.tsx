import { ArrowRightIcon, ArrowUpRightIcon, GitMergeIcon } from 'lucide-react'
import TimelineItem from '@/components/timeline/timeline-items'
import { Badge } from '@/components/ui/badge'
import BadgeAccordion from '@/components/badge-accordion/badge-accordion'
import { parseChangelog, convertInlineMarkdown } from '@/lib/changelog'
import { formatReleaseDate, getChannelBadgeStyle, type ChannelType, type Release } from '@/lib/releases'

function resolveChannel(release: Release, latestStable?: string): ChannelType | null {
  if (release.is_unreleased) {
    if (release.release_name === 'nightly') return 'nightly'
    if (release.release_name === 'beta') return 'beta'
    return 'upcoming'
  }
  if (release.version === latestStable) return 'stable'
  return null
}

function TimelineSection({ releases }: { releases: Release[] }) {
  const topReleases = releases.slice(-10).reverse()
  const latestStable = topReleases.find(r => !r.is_unreleased)?.version

  return (
    <section className='py-10 md:py-12'>
      <div className='mx-auto max-w-6xl px-4 sm:px-6 lg:px-8'>
        <div className='mb-5 flex items-center justify-between gap-2 md:mb-7'>
          <h2 className='section-title'>Recent Releases</h2>
          <a
            href='/versions'
            className='group inline-flex items-center gap-1.5 text-xs font-medium text-rust transition-colors hover:text-foreground sm:text-sm'
          >
            <span>View all<span className='hidden sm:inline'> {releases.length} releases</span></span>
            <ArrowRightIcon className='size-4 transition-transform duration-150 group-hover:translate-x-0.5' />
          </a>
        </div>

        <div className='flex flex-col items-start'>
          {topReleases.map(release => {
            const categorized = parseChangelog(release.changelog_md)
            const channel = resolveChannel(release, latestStable)
            const badge = channel ? getChannelBadgeStyle(channel) : null
            const formattedDate = formatReleaseDate(release.date)

            return (
              <TimelineItem
                key={release.version}
                date={formattedDate}
                version={release.version}
                channelLabel={release.is_unreleased ? 'Expected' : undefined}
              >
                <article className='rounded-md border-y p-4 transition-colors hover:border-foreground/20 sm:px-6 sm:py-5'>
                  <div className='flex flex-wrap items-center justify-between gap-2'>
                    <div className='flex flex-wrap items-center gap-2.5'>
                      <a
                        href={`/v/${release.version}`}
                        className='text-lg font-semibold tracking-tight text-foreground transition-colors hover:text-rust sm:text-xl'
                      >
                        Rust <span className='font-mono tabular-nums'>{release.version}</span>
                      </a>

                      {badge && (
                        channel && channel !== 'upcoming' ? (
                          <a href={`/${channel}`}>
                            <Badge variant='outline' className='rounded-none border-transparent bg-rust-subtle text-rust'>
                              {badge.label}
                            </Badge>
                          </a>
                        ) : (
                          <Badge variant='outline' className={badge.className}>
                            {badge.label}
                          </Badge>
                        )
                      )}
                    </div>

                    <a
                      href={`/v/${release.version}`}
                      className='group inline-flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-rust'
                    >
                      <span>Details</span>
                      <ArrowRightIcon className='size-3.5 transition-transform duration-150 group-hover:translate-x-0.5' />
                    </a>
                  </div>

                  <p className='mt-1 text-xs text-muted-foreground md:hidden'>
                    {release.is_unreleased ? 'Expected' : 'Released'} {formattedDate}
                  </p>

                  {categorized.length > 0 && (
                    <div className='mt-4 border-t pt-3'>
                      <BadgeAccordion data={categorized} defaultExpanded={channel === 'stable'} />
                    </div>
                  )}

                  {release.issues && release.issues.length > 0 && (
                    <div className='mt-4 border-t pt-4'>
                      <div className='mb-2 flex items-center gap-2 text-sm font-medium'>
                        <GitMergeIcon className='size-4 text-muted-foreground' />
                        Merged PRs
                        <span className='rounded-md bg-muted px-1.5 font-mono text-xs leading-5'>{release.issues.length}</span>
                      </div>
                      <ul className='space-y-2 text-sm'>
                        {release.issues.slice(0, 5).map(issue => (
                          <li key={issue.number} className='flex items-start justify-between gap-3'>
                            <a
                              href={issue.html_url}
                              target='_blank'
                              rel='noopener noreferrer'
                              className='group/pr inline-flex min-w-0 items-baseline gap-1.5 text-foreground/90 transition-colors hover:text-rust'
                            >
                              <span
                                className='min-w-0 [overflow-wrap:anywhere]'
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
                      {release.issues.length > 5 && (
                        <a
                          href={`/v/${release.version}`}
                          className='mt-3 inline-block text-sm font-medium text-rust transition-colors hover:text-foreground'
                        >
                          +{release.issues.length - 5} more in Rust {release.version} &rarr;
                        </a>
                      )}
                    </div>
                  )}
                </article>
              </TimelineItem>
            )
          })}
        </div>

        <div className='mt-4 text-center'>
          <a
            href='/versions'
            className='group inline-flex items-center gap-1.5 rounded-lg border border-border/80 bg-card px-4 py-2 text-sm font-medium text-foreground shadow-2xs transition-colors hover:border-foreground/25 hover:bg-muted/40'
          >
            <span>Browse all {releases.length} releases</span>
            <ArrowRightIcon className='size-4 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-foreground' />
          </a>
        </div>
      </div>
    </section>
  )
}

export type { Release }
export default TimelineSection
