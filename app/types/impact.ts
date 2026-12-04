export interface ImpactStory {
  slug: string
  category: string
  sdg?: number
  sdgLabel?: string
  sdgColor?: string
  title: string
  image: { src: string; alt: string }
  to: string
}

export interface ImpactFilter {
  label: string
  to: string
}
