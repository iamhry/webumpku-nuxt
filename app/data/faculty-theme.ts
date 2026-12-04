export type FacultyThemeKey = 'fik' | 'fst' | 'fesh' | 'default'

export type FacultyTheme = {
  key: FacultyThemeKey
  label: string
  labelEn: string
  color: string
  soft: string
  icon: 'heart-pulse' | 'cpu' | 'scale' | 'book'
}

export const facultyThemes: Record<FacultyThemeKey, FacultyTheme> = {
  fik: {
    key: 'fik',
    label: 'Ilmu Kesehatan',
    labelEn: 'Health Sciences',
    color: '#0D9488',
    soft: '#E6F6F4',
    icon: 'heart-pulse',
  },
  fst: {
    key: 'fst',
    label: 'Sains & Teknologi',
    labelEn: 'Science & Technology',
    color: '#2563EB',
    soft: '#EAF1FE',
    icon: 'cpu',
  },
  fesh: {
    key: 'fesh',
    label: 'Ekonomi, Sosial & Humaniora',
    labelEn: 'Economics, Social & Humanities',
    color: '#7C3AED',
    soft: '#F2ECFE',
    icon: 'scale',
  },
  default: {
    key: 'default',
    label: 'Fakultas',
    labelEn: 'Faculty',
    color: '#5B6170',
    soft: '#EEF0F4',
    icon: 'book',
  },
}

export function resolveFacultyTheme(
  faculty?: { short_name?: string | null; name?: string | null; slug?: string | null } | null
): FacultyTheme {
  const blob = [
    faculty?.short_name,
    faculty?.slug,
    faculty?.name,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()

  if (/fik|kesehatan|health/.test(blob)) return facultyThemes.fik
  if (/fst|sains|teknologi|science|tech/.test(blob)) return facultyThemes.fst
  if (/fesh|ekonomi|sosial|humaniora|ekonomi/.test(blob)) return facultyThemes.fesh
  return facultyThemes.default
}

const DEGREE_ORDER = ['D3', 'D4', 'S1', 'S2', 'S3', 'PROFESI']

export function degreeSortKey(degree?: string | null): number {
  const raw = String(degree || '')
    .trim()
    .toUpperCase()
  const idx = DEGREE_ORDER.findIndex((d) => raw === d || raw.startsWith(d))
  return idx === -1 ? 99 : idx
}
