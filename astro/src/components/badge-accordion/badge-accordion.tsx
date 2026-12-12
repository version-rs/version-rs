import { useState } from 'react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'

type CategorizedChange = {
  type: 'language' | 'compiler' | 'libraries' | 'cargo' | 'performance' | 'fixes' | 'breaking' | 'other'
  items: string[]
}

type BadgeAccordionProps = {
  data: CategorizedChange[]
  defaultExpanded?: boolean
}

const BADGE_CONFIG: Record<CategorizedChange['type'], { className: string; label: string }> = {
  language: {
    className:
      'rounded-md border border-purple-600/20 bg-purple-600/10 text-purple-700 dark:border-purple-400/20 dark:bg-purple-400/10 dark:text-purple-400',
    label: 'Language',
  },
  compiler: {
    className:
      'rounded-md border border-blue-600/20 bg-blue-600/10 text-blue-700 dark:border-blue-400/20 dark:bg-blue-400/10 dark:text-blue-400',
    label: 'Compiler',
  },
  libraries: {
    className:
      'rounded-md border border-teal-600/20 bg-teal-600/10 text-teal-700 dark:border-teal-400/20 dark:bg-teal-400/10 dark:text-teal-400',
    label: 'Libraries',
  },
  cargo: {
    className:
      'rounded-md border border-orange-600/20 bg-orange-600/10 text-orange-700 dark:border-orange-400/20 dark:bg-orange-400/10 dark:text-orange-400',
    label: 'Cargo',
  },
  performance: {
    className:
      'rounded-md border border-emerald-600/20 bg-emerald-600/10 text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-400',
    label: 'Performance',
  },
  fixes: {
    className:
      'rounded-md border border-amber-600/20 bg-amber-600/10 text-amber-700 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-400',
    label: 'Fixes',
  },
  breaking: {
    className:
      'rounded-md border border-red-600/20 bg-red-600/10 text-red-700 dark:border-red-400/20 dark:bg-red-400/10 dark:text-red-400',
    label: 'Breaking',
  },
  other: {
    className:
      'rounded-md border border-border bg-muted/70 text-muted-foreground',
    label: 'Other',
  },
}

const allValues = (data: CategorizedChange[]) => data.map((_, i) => `item-${i}`)

const BadgeAccordion = ({ data, defaultExpanded = true }: BadgeAccordionProps) => {
  const [value, setValue] = useState<string[]>(() => (defaultExpanded ? allValues(data) : []))

  if (!data || data.length === 0) return null

  const totalItems = data.reduce((sum, group) => sum + group.items.length, 0)
  const allOpen = data.every((_, i) => value.includes(`item-${i}`))

  const handleToggleAll = () => {
    setValue(allOpen ? [] : allValues(data))
  }

  return (
    <div className='w-full min-w-0'>
      <div className='mb-1 flex items-center justify-between gap-2'>
        <span className='text-xs text-muted-foreground'>
          <span className='font-mono tabular-nums'>{totalItems}</span>{' '}
          {totalItems === 1 ? 'change' : 'changes'} in{' '}
          <span className='font-mono tabular-nums'>{data.length}</span>{' '}
          {data.length === 1 ? 'category' : 'categories'}
        </span>
        <button
          type='button'
          onClick={handleToggleAll}
          className='cursor-pointer rounded-md px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground'
        >
          {allOpen ? 'Collapse all' : 'Expand all'}
        </button>
      </div>

      <Accordion type='multiple' value={value} onValueChange={setValue} className='w-full'>
        {data.map((item, index) => {
          const badgeProps = BADGE_CONFIG[item.type]
          if (item.items.length === 0) return null

          return (
            <AccordionItem key={item.type} value={`item-${index}`}>
              <AccordionTrigger className='-mx-2 rounded-md px-2 py-3 hover:bg-muted/40 hover:no-underline'>
                <div className='flex items-center gap-2.5'>
                  <Badge variant='outline' className={badgeProps.className}>
                    {badgeProps.label}
                  </Badge>
                  <span className='font-mono text-xs tabular-nums text-muted-foreground'>
                    {item.items.length}
                  </span>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <ul className='list-disc space-y-2 pl-5 text-sm [overflow-wrap:anywhere] leading-relaxed text-muted-foreground marker:text-muted-foreground/50'>
                  {item.items.map((listItem, listIndex) => (
                    <li key={listIndex} dangerouslySetInnerHTML={{ __html: listItem }} />
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>
          )
        })}
      </Accordion>
    </div>
  )
}

export type { CategorizedChange }
export default BadgeAccordion
