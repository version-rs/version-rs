import type { ReactNode } from 'react'

type TimelineItemProps = {
  date: string
  version: string
  channelLabel?: string
  children: ReactNode
}

const TimelineItem = ({
  date,
  version,
  channelLabel,
  children,
}: TimelineItemProps) => {
  return (
    <div id={version} className='relative flex w-full scroll-mt-20 gap-5 lg:gap-7'>
      <div className='sticky top-20 hidden w-28 shrink-0 flex-col gap-0.5 self-start pt-5 md:flex'>
        <span className='text-sm font-semibold tabular-nums'>
          {date}
        </span>
        {channelLabel && (
          <span className='text-xs text-muted-foreground'>
            {channelLabel}
          </span>
        )}
      </div>

      <div className='hidden shrink-0 flex-col items-center md:flex'>
        <div className='sticky top-25 mt-5 flex h-5 items-center justify-center bg-background'>
          <span className='flex size-4 items-center justify-center rounded-full border bg-card'>
            <span className='size-2 rounded-full bg-signal' />
          </span>
        </div>
        <span className='w-px flex-1 bg-border/80' />
      </div>

      <div className='min-w-0 flex-1 pb-5'>
        {children}
      </div>
    </div>
  )
}

export default TimelineItem
