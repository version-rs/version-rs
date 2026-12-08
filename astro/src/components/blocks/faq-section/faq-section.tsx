import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'

const faqItems = [
  {
    question: 'How often is version.rs updated?',
    answer:
      "Data is updated by a GitHub Action scheduled to run hourly, refreshing whenever new Rust releases or stabilization PRs land.",
  },
  {
    question: 'Where does the data come from?',
    answer:
      "Release notes come from the official rust-lang/rust repository's RELEASES.md file, while upcoming milestone and stabilization PR data comes from the GitHub API via a local Rust CLI.",
  },
  {
    question: 'What is the release cycle for Rust?',
    answer:
      "Rust follows a 6-week release train. A new stable version ships every 6 weeks, with beta and nightly channels tracking the next two upcoming releases. Dates are anchored to Rust 1.5.0 on December 10, 2015.",
  },
  {
    question: 'Is this project open source?',
    answer:
      'Yes — version.rs is open source under the MIT license. Both the Rust data pipeline and the Astro frontend live in the GitHub repository.',
  },
]

const FAQ = () => {
  return (
    <section className='border-t border-border/60 py-12 md:py-16'>
      <div className='mx-auto max-w-3xl px-4 sm:px-6 lg:px-8'>
        <div className='mb-8 text-center'>
          <h2 className='text-2xl font-semibold tracking-tight text-foreground sm:text-3xl'>
            Frequently Asked Questions
          </h2>
          <p className='mt-2 text-sm text-muted-foreground sm:text-base'>
            How release data and stabilization tracking work.
          </p>
        </div>

        <div className='rounded-xl border border-border/80 bg-card px-5 shadow-2xs'>
          <Accordion type='single' collapsible className='w-full' defaultValue='item-1'>
            {faqItems.map((item, index) => (
              <AccordionItem key={index} value={`item-${index + 1}`}>
                <AccordionTrigger className='text-base font-medium text-foreground hover:text-rust'>
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className='text-sm leading-relaxed text-muted-foreground'>
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  )
}

export default FAQ
