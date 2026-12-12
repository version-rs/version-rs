import { cn } from '@/lib/utils'

const Logo = ({ className }: { className?: string }) => {
  return (
    <div className={cn('group flex items-center gap-2.5', className)}>
      <img
        src='/favicon/favicon.svg'
        alt='Corro'
        className='size-9 [filter:saturate(1.7)_hue-rotate(17deg)_brightness(1.42)] transition-transform duration-200 ease-out group-hover:-rotate-6'
      />
      <span className='font-mono text-xl font-bold tracking-tight text-foreground'>
        version<span className='text-rust'>.rs</span>
      </span>
    </div>
  )
}

export default Logo
