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
        'sticky top-0 z-50 h-15 border-b border-border/70 bg-background/85 backdrop-blur-md',
        className
      )}
    >
      <div className='mx-auto flex h-full max-w-5xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8'>
        <a href='/' className='shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'>
          <Logo />
        </a>

        <nav aria-label='Main navigation' className='hidden items-center gap-1 md:flex'>
          {navItems.map(item => {
            const active = isNavActive(pathname, item.href)
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                  active
                    ? 'bg-secondary text-foreground'
                    : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                )}
              >
                {item.title}
              </a>
            )
          })}
        </nav>

        <div className='hidden items-center gap-1 md:flex'>
          <Button
            variant='ghost'
            size='icon'
            className='size-8 text-muted-foreground hover:text-foreground'
            asChild
          >
            <a
              href={GITHUB_URL}
              target='_blank'
              rel='noopener noreferrer'
              aria-label='GitHub repository'
            >
              <GithubMark className='size-4' />
            </a>
          </Button>
          <ThemeToggle />
        </div>

        <div className='flex items-center gap-1.5 md:hidden'>
          <ThemeToggle />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='ghost' size='icon' className='size-8 text-muted-foreground hover:text-foreground'>
                <MenuIcon className='size-4' />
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
