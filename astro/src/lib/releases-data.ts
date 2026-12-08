import fs from 'node:fs'
import path from 'node:path'
import type { ReleasesData } from '@/lib/releases'

export function loadReleasesData(): ReleasesData {
  const empty: ReleasesData = {
    releases: [],
    stabilization_prs: [],
    current_versions: { stable: '', beta: '', nightly: '' },
  }

  try {
    const jsonPath = path.resolve(process.cwd(), 'src/data/releases.json')
    if (!fs.existsSync(jsonPath)) return empty
    const raw = fs.readFileSync(jsonPath, 'utf-8')
    const parsed = JSON.parse(raw)
    return {
      releases: parsed.releases || [],
      stabilization_prs: parsed.stabilization_prs || [],
      current_versions: parsed.current_versions || { stable: '', beta: '', nightly: '' },
    }
  } catch (e) {
    console.log('Failed to load releases.json:', e)
    return empty
  }
}
