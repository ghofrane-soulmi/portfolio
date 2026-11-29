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
  /** Technical challenges and what was learned, shown as titled cards. */
  highlights?: ProjectHighlight[]
  role: string
  stack: string[]
  category: ProjectCategory
  company: string
  period: Period
  /** Optional real visuals. When empty, an abstract cover is generated. */
  images: ImageAsset[]
  liveUrl?: string
  repoUrl?: string
  /** More links shown on the case study page (e.g. a related repository). */
  extraLinks?: ProjectLink[]
  featured: boolean
}

export interface ProjectLink {
  label: string
  href: string
}

export interface ProjectHighlight {
  title: string
  text: string
}
