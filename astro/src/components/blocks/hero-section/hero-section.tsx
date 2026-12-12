import { GitPullRequestIcon, LayersIcon } from 'lucide-react'
import ChannelCard from '@/components/blocks/channel-card'
import type { ChannelType } from '@/lib/releases'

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
    <section id='home'>
      <div className='relative mx-auto max-w-6xl px-4 pt-8.5 pb-6 sm:px-6 md:pt-13 md:pb-12 lg:px-8'>
        <h1 className='text-[clamp(35px,10.5vw,54px)] leading-[1.015] font-[650] tracking-[-0.065em] text-balance md:max-w-[56%] md:text-[clamp(44px,5.2vw,74px)]'>
          Rust Compiler Releases<span aria-hidden='true' className='text-signal'>.</span>
        </h1>
        <p className='mt-5 text-base leading-relaxed text-muted-foreground md:max-w-[min(51%,480px)]'>
          Follow Rust’s six-week release cycle, explore changelogs, and track upcoming stabilizations.
        </p>

        {(totalReleases > 0 || openPrCount > 0) && (
          <div className='mt-4 flex flex-wrap items-center gap-2 font-mono text-[11px] leading-4 tracking-[-0.03em] max-[370px]:text-[10px] max-[370px]:tracking-[-0.065em] sm:mt-5 sm:gap-x-5 md:text-[13px] md:leading-[1.43]'>
            {totalReleases > 0 && (
              <a href='/versions' className='flex items-center gap-1.5 transition-colors hover:text-rust'>
                <LayersIcon className='mr-0.5 size-4 text-rust' />
                <strong className='font-semibold'>{totalReleases}</strong> releases
              </a>
            )}
            {totalReleases > 0 && openPrCount > 0 && (
              <span className='h-4 w-px bg-foreground/20' aria-hidden='true' />
            )}
            {openPrCount > 0 && (
              <a href='/stabilizations' className='flex items-center gap-1.5 transition-colors hover:text-rust'>
                <GitPullRequestIcon className='mr-0.5 size-4 text-rust' />
                <strong className='font-semibold'>{openPrCount}</strong> open stabilization PRs
              </a>
            )}
          </div>
        )}
        <div
          aria-hidden='true'
          className="mt-4.5 h-[165px] bg-[url('/blueprint.svg')] bg-contain bg-center bg-no-repeat md:absolute md:top-[6%] md:right-0 md:mt-0 md:h-[88%] md:w-[47%] dark:mix-blend-screen dark:hue-rotate-180 dark:invert"
        />
      </div>

      {channels.length > 0 && (
        <div className='mx-auto grid max-w-6xl px-4 sm:px-6 md:grid-cols-3 lg:px-8'>
          {channels.map(ch => (
            <ChannelCard key={ch.channel} {...ch} href={`/v/${ch.version}`} joined />
          ))}
        </div>
      )}
    </section>
  )
}

export default HeroSection
