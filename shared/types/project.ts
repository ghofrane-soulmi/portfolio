import type { ImageAsset, Period } from './common'

export const PROJECT_CATEGORIES = ['web-application', 'mobile-app', 'devops-tooling'] as const
export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number]

export interface Project {
  id: string
  slug: string
  title: string
  /** One or two sentences shown on cards. */
  summary: string
  /** Longer introduction shown first on the case study page. */
  overview?: string
  problem?: string
  solution?: string
  /** User-facing features, listed on the case study page. */
  features?: string[]
  impact: string[]
  /** Headline numbers, shown as a stat grid on the case study page. */
  stats?: ProjectStat[]
  /** Technical challenges and what was learned, shown as titled cards. */
  highlights?: ProjectHighlight[]
  /** Short lessons, shown as a list on the case study page. */
  learnings?: string[]
  role: string
  stack: string[]
  category: ProjectCategory
  company: string
  period: Period
  /** Optional real visuals. When empty, an abstract cover is generated. */
  images: ImageAsset[]
  liveUrl?: string
  /** Small note shown next to the live demo link (e.g. a free host that needs to wake up). */
  liveNote?: string
  repoUrl?: string
  /** More links shown on the case study page (e.g. a related repository). */
  extraLinks?: ProjectLink[]
  featured: boolean
}

export interface ProjectLink {
  label: string
  href: string
  /** 'demo' links get an external-link icon, 'code' (default) a GitHub icon. */
  kind?: 'demo' | 'code'
}

export interface ProjectHighlight {
  title: string
  text: string
}

export interface ProjectStat {
  /** The number, short: "0 / 600", "< 5 s", "400+". */
  value: string
  label: string
}
