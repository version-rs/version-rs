import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type TimelineItemProps = {
  date: string
  version: string
  dotClassName?: string
  channelLabel?: string
  children: ReactNode
}

const TimelineItem = ({
  date,
  version,
  dotClassName = 'bg-muted-foreground/45',
  channelLabel,
  children,
}: TimelineItemProps) => {
  return (
    <div id={version} className='relative flex w-full scroll-mt-20 gap-3 sm:gap-5'>
      <div className='sticky top-20 hidden w-28 shrink-0 flex-col items-end gap-1 self-start pt-1 text-right md:flex'>
        <span className='font-mono text-xs font-medium tabular-nums text-muted-foreground'>
          {date}
        </span>
        {channelLabel && (
          <span className='text-[11px] font-medium text-muted-foreground/80'>
            {channelLabel}
          </span>
        )}
      </div>

      <div className='flex shrink-0 flex-col items-center'>
        <div className='sticky top-20 flex h-7 items-center justify-center bg-background'>
          <span className='flex size-4 items-center justify-center rounded-full border border-border bg-card'>
            <span className={cn('size-2 rounded-full', dotClassName)} />
          </span>
        </div>
        <span className='w-px flex-1 bg-border/80' />
      </div>

      <div className='min-w-0 flex-1 pb-8'>
        {children}
      </div>
    </div>
  )
}

export default TimelineItem
