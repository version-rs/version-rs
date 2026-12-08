import { ArrowUpRightIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { CopyCommand } from '@/components/ui/copy-command'
import { formatReleaseDate, getChannelBadgeStyle, type ChannelType } from '@/lib/releases'
import { cn } from '@/lib/utils'

export type HeroChannel = {
  channel: Extract<ChannelType, 'stable' | 'beta' | 'nightly'>
  version: string
  date: string
  isUnreleased: boolean
  command: string
}

type HeroSectionProps = {
  channels?: HeroChannel[]
  totalReleases?: number
  openPrCount?: number
}

function HeroSection({ channels = [], totalReleases = 0, openPrCount = 0 }: HeroSectionProps) {
  return (
    <section
      id='home'
      className='border-b border-border/60 bg-gradient-to-b from-rust/[0.035] to-transparent dark:from-rust/[0.06]'
    >
      <div className='mx-auto max-w-5xl px-4 pt-12 pb-12 sm:px-6 md:pt-16 md:pb-14 lg:px-8'>
        <div className='mx-auto max-w-2xl text-center'>
          <div className='mb-4 inline-flex items-center gap-2 rounded-full border border-border/80 bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-2xs'>
            <span className='font-mono text-rust'>rustc</span>
            <span className='text-border' aria-hidden='true'>/</span>
            <span>6-week release tracker</span>
          </div>

          <h1 className='text-3xl font-semibold tracking-tight text-foreground sm:text-4xl'>
            Rust Compiler Releases
          </h1>

          <p className='mt-3 text-base text-muted-foreground sm:text-lg'>
            Track stable, beta, and nightly toolchains, categorized changelogs, and active stabilization PRs.
          </p>

          {(totalReleases > 0 || openPrCount > 0) && (
            <div className='mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground'>
              {totalReleases > 0 && (
                <a href='/versions' className='transition-colors hover:text-foreground'>
                  <span className='font-mono font-medium tabular-nums text-foreground'>{totalReleases}</span>{' '}
                  tracked releases
                </a>
              )}
              {totalReleases > 0 && openPrCount > 0 && (
                <span className='text-border' aria-hidden='true'>&middot;</span>
              )}
              {openPrCount > 0 && (
                <a href='/stabilizations' className='transition-colors hover:text-foreground'>
                  <span className='font-mono font-medium tabular-nums text-foreground'>{openPrCount}</span>{' '}
                  open stabilization PRs
                </a>
              )}
            </div>
          )}
        </div>

        {channels.length > 0 && (
          <div className='mx-auto mt-8 grid max-w-4xl gap-3.5 sm:grid-cols-3'>
            {channels.map(ch => {
              const badge = getChannelBadgeStyle(ch.channel)
              return (
                <div
                  key={ch.channel}
                  className={cn(
                    'flex flex-col justify-between rounded-xl border border-border/80 bg-card p-4 text-left shadow-2xs transition-colors duration-150',
                    badge.accentBorderClassName
                  )}
                >
                  <a href={`/v/${ch.version}`} className='group block focus-visible:outline-none'>
                    <div className='flex items-center justify-between gap-2'>
                      <Badge variant='outline' className={badge.className}>
                        {badge.label}
                      </Badge>
                      <ArrowUpRightIcon className='size-4 text-muted-foreground/60 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground' />
                    </div>
                    <div className='mt-3 font-mono text-2xl font-semibold tracking-tight tabular-nums text-foreground'>
                      {ch.version}
                    </div>
                    <div className='mt-1 font-mono text-xs tabular-nums text-muted-foreground'>
                      {ch.isUnreleased ? 'Expected' : 'Released'} {formatReleaseDate(ch.date)}
                    </div>
                  </a>

                  <div className='mt-3 border-t border-border/60 pt-3'>
                    <CopyCommand command={ch.command} compact />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

export default HeroSection
