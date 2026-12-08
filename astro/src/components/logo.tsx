import { cn } from '@/lib/utils'

const Logo = ({ className }: { className?: string }) => {
  return (
    <div className={cn('group inline-flex items-center gap-2.5', className)}>
      <img
        src='/favicon/favicon.svg'
        alt='Corro'
        className='size-7 transition-transform duration-200 ease-out group-hover:-rotate-6'
      />
      <span className='text-lg font-semibold tracking-tight text-foreground'>
        version<span className='text-rust'>.rs</span>
      </span>
    </div>
  )
}

export default Logo
