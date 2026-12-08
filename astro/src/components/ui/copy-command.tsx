import * as React from 'react'
import { CheckIcon, CopyIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

type CopyCommandProps = {
  command: string
  label?: string
  compact?: boolean
  className?: string
}

export function CopyCommand({ command, label, compact = false, className }: CopyCommandProps) {
  const [copied, setCopied] = React.useState(false)

  const handleCopy = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    e.stopPropagation()
    try {
      await navigator.clipboard.writeText(command)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <div
      className={cn(
        'group/cmd flex items-center justify-between rounded-lg border border-border/80 bg-muted/50 font-mono transition-colors hover:border-border',
        compact ? 'gap-1 px-2 py-1.5 text-[10.5px]' : 'gap-2 px-3 py-2 text-xs',
        className
      )}
    >
      <div className='flex min-w-0 items-center gap-1.5'>
        {label && (
          <span className='shrink-0 text-[11px] font-sans font-medium text-muted-foreground'>
            {label}
          </span>
        )}
        <span className='select-none text-muted-foreground/60' aria-hidden='true'>$</span>
        <code className={cn('truncate text-foreground/90', compact && 'tracking-tight')}>{command}</code>
      </div>
      <button
        type='button'
        onClick={handleCopy}
        onPointerDown={(e) => e.stopPropagation()}
        aria-label={copied ? 'Copied' : `Copy ${command}`}
        title={copied ? 'Copied!' : 'Copy command'}
        className={cn(
          'inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-sans font-medium transition-colors',
          copied
            ? 'bg-emerald-600/10 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-400'
            : 'text-muted-foreground hover:bg-background hover:text-foreground'
        )}
      >
        {copied ? (
          <>
            <CheckIcon className='size-3.5' />
            {!compact && <span>Copied</span>}
          </>
        ) : (
          <>
            <CopyIcon className='size-3.5' />
            {!compact && <span>Copy</span>}
          </>
        )}
      </button>
    </div>
  )
}
