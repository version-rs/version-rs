export type ReleaseIssue = {
  title: string
  number: number
  html_url: string
  days_ago: number
}

export type Release = {
  version: string
  date: string
  is_unreleased?: boolean
  changelog_md: string
  url?: string
  branch_date?: string
  release_name?: string
  issues?: ReleaseIssue[]
}

export type StabilizationPr = {
  title: string
  number: number
  url: string
  updated_at: string
  labels: Array<{ name: string; description?: string }>
  days_old: number
}

export type CurrentVersions = {
  stable: string
  beta: string
  nightly: string
}

export type ReleasesData = {
  releases: Release[]
  stabilization_prs: StabilizationPr[]
  current_versions: CurrentVersions
}

export function formatReleaseDate(dateStr: string, style: 'short' | 'long' = 'short'): string {
  if (!dateStr) return ''
  const parsed = new Date(dateStr)
  if (Number.isNaN(parsed.getTime())) return dateStr
  return parsed.toLocaleDateString('en-US', {
    timeZone: 'UTC',
    month: style === 'long' ? 'long' : 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export type ChannelType = 'stable' | 'beta' | 'nightly' | 'upcoming'

export function getChannelBadgeStyle(channel: ChannelType): {
  label: string
  className: string
  dotClassName: string
  barClassName: string
  accentBorderClassName: string
} {
  switch (channel) {
    case 'stable':
      return {
        label: 'Stable',
        className:
          'rounded-md border border-emerald-600/20 bg-emerald-600/10 text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-400',
        dotClassName: 'bg-emerald-500',
        barClassName: 'bg-emerald-500',
        accentBorderClassName: 'hover:border-emerald-600/40 dark:hover:border-emerald-400/35',
      }
    case 'beta':
      return {
        label: 'Beta',
        className:
          'rounded-md border border-amber-600/25 bg-amber-600/10 text-amber-700 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-400',
        dotClassName: 'bg-amber-500',
        barClassName: 'bg-amber-500',
        accentBorderClassName: 'hover:border-amber-600/40 dark:hover:border-amber-400/35',
      }
    case 'nightly':
      return {
        label: 'Nightly',
        className:
          'rounded-md border border-purple-600/20 bg-purple-600/10 text-purple-700 dark:border-purple-400/20 dark:bg-purple-400/10 dark:text-purple-400',
        dotClassName: 'bg-purple-500',
        barClassName: 'bg-purple-500',
        accentBorderClassName: 'hover:border-purple-600/40 dark:hover:border-purple-400/35',
      }
    case 'upcoming':
    default:
      return {
        label: 'Upcoming',
        className:
          'rounded-md border border-rust/25 bg-rust-subtle text-rust',
        dotClassName: 'bg-rust',
        barClassName: 'bg-rust',
        accentBorderClassName: 'hover:border-rust/40',
      }
  }
}
