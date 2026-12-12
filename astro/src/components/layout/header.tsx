import * as React from 'react'
import { MenuIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { GithubMark } from '@/components/ui/github-mark'
import { cn } from '@/lib/utils'
import { GITHUB_URL } from '@/consts'
import Logo from '@/components/logo'
import ThemeToggle from '@/components/layout/theme-toggle'

const navItems = [
  { title: 'Home', href: '/' },
  { title: 'Stabilizations', href: '/stabilizations' },
  { title: 'Upcoming', href: '/upcoming' },
  { title: 'Versions', href: '/versions' },
]

function isNavActive(pathname: string, href: string): boolean {
  const normalized = pathname.replace(/\/+$/, '') || '/'
  if (href === '/') return normalized === '/'
  if (href === '/versions' && normalized.startsWith('/v/')) return true
  return normalized === href || normalized.startsWith(`${href}/`)
}

const Header = ({ className, currentPath = '/' }: { className?: string; currentPath?: string }) => {
  const [pathname, setPathname] = React.useState(currentPath)

  React.useEffect(() => {
    const syncPath = () => {
      if (typeof window !== 'undefined') {
        setPathname(window.location.pathname)
      }
    }
    syncPath()
    document.addEventListener('astro:page-load', syncPath)
    return () => document.removeEventListener('astro:page-load', syncPath)
  }, [])

  return (
    <header
      className={cn(
        'sticky top-0 z-50 h-16 border-b border-border bg-background/95 backdrop-blur-md',
        className
      )}
    >
      <div className='mx-auto flex h-full max-w-6xl items-center gap-4 px-4 sm:px-6 md:gap-12 lg:px-8'>
        <a href='/' className='shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'>
          <Logo />
        </a>

        <nav aria-label='Main navigation' className='hidden h-full items-center gap-7 font-mono text-[13px] tracking-[-0.03em] md:flex'>
          {navItems.map(item => {
            const active = isNavActive(pathname, item.href)
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex h-full items-center font-medium transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:bg-rust after:transition-transform',
                  active
                    ? 'text-rust'
                    : 'text-muted-foreground after:scale-x-0 hover:text-rust hover:after:scale-x-100'
                )}
              >
                {item.title}
              </a>
            )
          })}
        </nav>

        <div className='ml-auto flex items-center gap-2'>
          <Button
            variant='ghost'
            size='icon'
            className='hidden size-9 text-foreground hover:text-rust md:inline-flex'
            asChild
          >
            <a
              href={GITHUB_URL}
              target='_blank'
              rel='noopener noreferrer'
              aria-label='GitHub repository'
            >
              <GithubMark className='size-5' />
            </a>
          </Button>
          <ThemeToggle />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='ghost' size='icon' className='size-9 text-foreground hover:text-rust md:hidden'>
                <MenuIcon className='size-5' />
                <span className='sr-only'>Menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className='w-48' align='end'>
              {navItems.map(item => {
                const active = isNavActive(pathname, item.href)
                return (
                  <DropdownMenuItem key={item.href} asChild>
                    <a
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'w-full cursor-pointer',
                        active && 'bg-secondary font-medium text-foreground'
                      )}
                    >
                      {item.title}
                    </a>
                  </DropdownMenuItem>
                )
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}

export default Header
