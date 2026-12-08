import { ArrowRightIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { GithubMark } from '@/components/ui/github-mark'
import { GITHUB_URL } from '@/consts'

const CTASection = () => {
  return (
    <section className='border-t border-border/60 py-12 md:py-16'>
      <div className='mx-auto max-w-4xl px-4 sm:px-6 lg:px-8'>
        <div className='flex flex-col justify-between gap-6 rounded-xl border border-border/80 border-t-2 border-t-rust/60 bg-card p-6 shadow-2xs sm:p-8 lg:flex-row lg:items-center'>
          <div className='space-y-2'>
            <h2 className='text-xl font-semibold tracking-tight text-foreground sm:text-2xl'>
              Open Source on GitHub
            </h2>
            <p className='max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base'>
              Explore how release metadata is parsed in Rust, report an issue, or contribute improvements to the site.
            </p>
          </div>
          <div className='shrink-0'>
            <Button variant='outline' size='lg' className='group rounded-lg border-border/90 hover:border-foreground/25' asChild>
              <a
                href={GITHUB_URL}
                target='_blank'
                rel='noopener noreferrer'
                className='inline-flex items-center gap-2'
              >
                <GithubMark className='size-4' />
                <span>View on GitHub</span>
                <ArrowRightIcon className='size-4 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-foreground' />
              </a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default CTASection
