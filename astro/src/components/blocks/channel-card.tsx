import { ArrowUpRightIcon, CalendarDaysIcon, CircleCheckIcon, FlaskConicalIcon, MoonStarIcon } from 'lucide-react'
import { CopyCommand } from '@/components/ui/copy-command'
import { formatReleaseDate, getChannelBadgeStyle } from '@/lib/releases'
import { cn } from '@/lib/utils'

const channelIcons = {
  stable: CircleCheckIcon,
  beta: FlaskConicalIcon,
  nightly: MoonStarIcon,
}

type ChannelCardProps = {
  channel: keyof typeof channelIcons
  href: string
  version: string
  date?: string
  isUnreleased?: boolean
  command?: string
  joined?: boolean
}

export default function ChannelCard({ channel, href, version, date, isUnreleased, command, joined }: ChannelCardProps) {
  const badge = getChannelBadgeStyle(channel)
  const Icon = channelIcons[channel]

  return (
    <div
      className={cn(
        'flex min-w-0 flex-col justify-between border bg-card p-4 transition duration-200',
        joined
          ? 'border-t-2 border-t-foreground hover:border-t-rust hover:shadow-[inset_0_2px_var(--rust)] max-md:not-first:border-t-0 md:not-first:border-l-0 min-[1051px]:px-6 min-[1051px]:py-5'
          : cn('rounded-xl hover:shadow-sm motion-safe:hover:-translate-y-0.5 xl:p-5', badge.accentBorderClassName)
      )}
    >
      <a href={href} className='group flex flex-wrap items-center gap-x-2.5 rounded-md'>
        <span
          className={cn(
            'grid place-items-center',
            joined ? 'h-6 text-rust' : cn(badge.className, 'size-8 rounded-lg border-0')
          )}
        >
          <Icon className='size-5 transition-transform motion-safe:group-hover:scale-110' />
        </span>
        <span className={cn('font-semibold', joined && 'font-mono text-sm leading-normal tracking-[0.045em] uppercase')}>
          {badge.label}
        </span>
        <ArrowUpRightIcon className='order-1 size-5 text-muted-foreground transition group-hover:text-foreground motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 md:order-none md:ml-auto' />
        <span
          className={cn(
            'ml-auto font-mono text-xl md:mt-4 md:w-full md:text-3xl lg:text-[2.125rem]',
            joined ? 'font-semibold tracking-[-0.065em]' : 'font-medium tracking-[-0.045em]'
          )}
        >
          {version}
        </span>
        {date && (
          <span className='order-2 mt-2 flex w-full items-center gap-2 text-[13px] text-muted-foreground lg:text-sm'>
            <CalendarDaysIcon className='size-4' />
            {isUnreleased ? 'Expected' : 'Released'} {formatReleaseDate(date)}
          </span>
        )}
      </a>
      {command && <CopyCommand className='mt-3 md:mt-4' command={command} compact />}
    </div>
  )
}
