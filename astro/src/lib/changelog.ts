import type { CategorizedChange } from '@/components/badge-accordion/badge-accordion'

const CATEGORY_MAP: Record<string, CategorizedChange['type']> = {
  // Language
  language: 'language',
  'language updates': 'language',

  // Compiler
  compiler: 'compiler',
  diagnostics: 'compiler',
  'compile-time optimizations': 'compiler',
  'compile time optimizations': 'compiler',
  rustc: 'compiler',

  // Libraries
  libraries: 'libraries',
  'stabilized apis': 'libraries',
  stabilized: 'libraries',

  // Cargo / Tooling
  cargo: 'cargo',
  tooling: 'cargo',

  // Performance
  performance: 'performance',

  // Fixes
  fixed: 'fixes',
  fixes: 'fixes',
  'bug fixes': 'fixes',
  bugfixes: 'fixes',
  'bug fix': 'fixes',
  'regression fixes': 'fixes',

  // Breaking / Compatibility
  'breaking changes': 'breaking',
  breaking: 'breaking',
  'compatibility notes': 'breaking',

  // Other
  highlights: 'other',
  usability: 'other',
  misc: 'other',
  miscellaneous: 'other',
  rustdoc: 'other',
  documentation: 'other',
  internal: 'other',
  'internal changes': 'other',
  'internal improvements': 'other',
  'platform support': 'other',
  added: 'other',
  changed: 'other',
  changes: 'other',
  removed: 'other',
  deprecations: 'other',
  deprecated: 'other',
  updates: 'other',
  improvements: 'other',
  features: 'other',
  'new features': 'other',
}

function categorizeHeading(heading: string): CategorizedChange['type'] {
  const key = heading.toLowerCase().trim().replace(/[^a-z0-9\s]/g, '')
  return CATEGORY_MAP[key] || CATEGORY_MAP[key.replace(/s$/, '')] || 'other'
}

/**
 * Parse a Rust RELEASES.md changelog string into categorized sections.
 *
 * Handles both ATX (## Language) and setext (Language\n--------) heading formats.
 */
export function parseChangelog(md: string): CategorizedChange[] {
  if (!md || md.trim().length === 0) return []

  const sections = splitIntoSections(md)

  if (sections.length === 0) {
    const items = extractListItems(md)
    if (items.length > 0) {
      return [{ type: 'other', items }]
    }
    return []
  }

  const grouped: Record<string, string[]> = {
    language: [], compiler: [], libraries: [], cargo: [],
    performance: [], fixes: [], breaking: [], other: [],
  }

  for (const section of sections) {
    if (!section.body) continue
    const items = extractListItems(section.body)
    if (items.length === 0) continue
    const category = categorizeHeading(section.heading)
    if (grouped[category]) {
      grouped[category].push(...items)
    } else {
      grouped.other.push(...items)
    }
  }

  return (Object.entries(grouped) as [string, string[]][])
    .filter(([_, items]) => items.length > 0)
    .map(([type, items]) => ({ type: type as CategorizedChange['type'], items }))
}

/**
 * Split markdown into sections by detecting headings.
 */
function splitIntoSections(md: string): Array<{ heading: string; body: string }> {
  const lines = md.split('\n')
  const sections: Array<{ heading: string; body: string; lineIndex: number }> = []

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const trimmed = line.trim()

    const atxMatch = trimmed.match(/^## (.+)$/)
    if (atxMatch) {
      sections.push({ heading: atxMatch[1].trim(), body: '', lineIndex: i })
      continue
    }

    if (i + 1 < lines.length) {
      const nextTrimmed = lines[i + 1].trim()
      if (/^[-]+$/.test(nextTrimmed) && trimmed.length > 0 && !trimmed.startsWith('<')) {
        sections.push({ heading: trimmed, body: '', lineIndex: i })
        continue
      }
    }
  }

  for (let i = 0; i < sections.length; i++) {
    const startLine = sections[i].lineIndex
    const endLine = i + 1 < sections.length ? sections[i + 1].lineIndex : lines.length
    const bodyLines = lines.slice(startLine + 1, endLine)
    const body = bodyLines
      .filter(l => !/^[-]+$/.test(l.trim()) && !l.trim().startsWith('<a'))
      .join('\n')
      .trim()
    sections[i].body = body
  }

  return sections.map(({ heading, body }) => ({ heading, body }))
}

function extractListItems(text: string): string[] {
  const items: string[] = []
  for (const line of text.split('\n')) {
    const trimmed = line.trim()
    const bulletMatch = trimmed.match(/^[-*]\s+(.+)/)
    if (bulletMatch) {
      let item = bulletMatch[1].trim()
      item = convertInlineMarkdown(item)
      items.push(item)
    }
  }
  return items
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

/** Convert inline markdown (bold, code, links) to HTML */
export function convertInlineMarkdown(text: string): string {
  const codeTokens: string[] = []
  let out = text.replace(/`([^`]+)`/g, (_m, code) => {
    const idx = codeTokens.length
    codeTokens.push(
      `<code class="rounded border border-border/70 bg-muted/75 px-1.5 py-0.5 font-mono text-[0.84em] text-foreground">${escapeHtml(code)}</code>`
    )
    return `@@CODE_${idx}@@`
  })

  out = out
    .replace(/\*\*\*(.*?)\*\*\*/g, '<strong><em>$1</em></strong>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(
      /\[((?:[^\[\]]|\[[^\[\]]*\])+)\]\(([^)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-foreground underline decoration-border underline-offset-3 transition-colors hover:text-rust hover:decoration-rust">$1</a>'
    )

  return out.replace(/@@CODE_(\d+)@@/g, (_m, idx) => codeTokens[Number(idx)] ?? '')
}

/**
 * Render full markdown to HTML for the full changelog view.
 * Handles fenced code blocks, setext & ATX headings, bullet lists, and inline markdown.
 */
export function renderChangelogHtml(md: string): string {
  if (!md) return '<p>No changelog available.</p>'

  // Extract fenced code blocks first so their contents aren't parsed as markdown
  const codeBlocks: string[] = []
  const cleaned = md
    .replace(/```(\w*)\r?\n([\s\S]*?)```/g, (_m, _lang, code) => {
      const idx = codeBlocks.length
      codeBlocks.push(`<pre><code>${escapeHtml(code.replace(/\n$/, ''))}</code></pre>`)
      return `\n@@CODEBLOCK_${idx}@@\n`
    })
    .replace(/<a\s+id=["'][^"']*["']\s*><\/a>/gi, '')
    .replace(/<a\s+name=["'][^"']*["']\s*><\/a>/gi, '')

  const lines = cleaned.replace(/\r\n/g, '\n').split('\n')
  const htmlParts: string[] = []
  let inList = false

  const closeList = () => {
    if (inList) {
      htmlParts.push('</ul>')
      inList = false
    }
  }

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i]
    const trimmed = raw.trim()

    if (trimmed === '') {
      closeList()
      continue
    }

    const codeBlockMatch = trimmed.match(/^@@CODEBLOCK_(\d+)@@$/)
    if (codeBlockMatch) {
      closeList()
      htmlParts.push(codeBlocks[Number(codeBlockMatch[1])] ?? '')
      continue
    }

    // Setext headings (Heading\n=== or Heading\n---)
    if (i + 1 < lines.length) {
      const nextTrimmed = lines[i + 1].trim()
      if (/^={3,}$/.test(nextTrimmed)) {
        closeList()
        htmlParts.push(`<h1>${convertInlineMarkdown(trimmed)}</h1>`)
        i++
        continue
      }
      if (/^-{3,}$/.test(nextTrimmed) && !/^[-*]\s+/.test(trimmed)) {
        closeList()
        htmlParts.push(`<h2>${convertInlineMarkdown(trimmed)}</h2>`)
        i++
        continue
      }
    }

    // ATX headings
    const atxMatch = trimmed.match(/^(#{1,4})\s+(.+)$/)
    if (atxMatch) {
      closeList()
      const level = atxMatch[1].length
      htmlParts.push(`<h${level}>${convertInlineMarkdown(atxMatch[2].trim())}</h${level}>`)
      continue
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      closeList()
      htmlParts.push('<hr />')
      continue
    }

    // Bullet list items
    const bulletMatch = trimmed.match(/^[-*]\s+(.+)$/)
    if (bulletMatch) {
      if (!inList) {
        htmlParts.push('<ul>')
        inList = true
      }
      htmlParts.push(`<li>${convertInlineMarkdown(bulletMatch[1].trim())}</li>`)
      continue
    }

    // Blockquote
    const quoteMatch = trimmed.match(/^>\s*(.+)$/)
    if (quoteMatch) {
      closeList()
      htmlParts.push(`<blockquote><p>${convertInlineMarkdown(quoteMatch[1].trim())}</p></blockquote>`)
      continue
    }

    // Regular paragraph line
    closeList()
    htmlParts.push(`<p>${convertInlineMarkdown(trimmed)}</p>`)
  }

  closeList()
  return htmlParts.join('\n')
}
