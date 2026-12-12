import Logo from '@/components/logo'
import { GithubMark } from '@/components/ui/github-mark'
import { GITHUB_URL } from '@/consts'

const footerLinks = [
  { title: 'Home', href: '/' },
  { title: 'Stabilizations', href: '/stabilizations' },
  { title: 'Upcoming', href: '/upcoming' },
  { title: 'Versions', href: '/versions' },
  { title: 'RSS', href: '/rss.xml' },
]

const Footer = () => {
  return (
    <footer className='border-t border-border/70 bg-background'>
      <div className='mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8'>
        <div className='flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center'>
          <div className='space-y-1'>
            <a href='/' className='inline-block'>
              <Logo />
            </a>
            <p className='text-xs text-muted-foreground'>
              Rust compiler releases, changelogs, and stabilization tracking.
            </p>
          </div>

          <div className='flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[13px] tracking-[-0.03em]'>
            {footerLinks.map(link => (
              <a
                key={link.href}
                href={link.href}
                className='text-muted-foreground transition-colors hover:text-foreground'
              >
                {link.title}
              </a>
            ))}
            <a
              href={GITHUB_URL}
              target='_blank'
              rel='noopener noreferrer'
              aria-label='GitHub repository'
              className='text-muted-foreground transition-colors hover:text-foreground'
            >
              <GithubMark className='size-4' />
            </a>
          </div>
        </div>

        <div className='mt-6 border-t border-border/50 pt-5 flex flex-col gap-1 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between'>
          <p>&copy; {new Date().getFullYear()} version.rs &middot; MIT License</p>
          <p>Release notes sourced from rust-lang/rust</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
