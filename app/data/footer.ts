export type FooterLink = {
  label: string
  labelEn?: string
  to?: string
  href?: string
  external?: boolean
}

export type FooterColumn = {
  key: string
  title: string
  titleEn?: string
  /** Matches CMS footer menu `section` when present */
  section?: string
  links: FooterLink[]
}

export const footerConfig = {
  cta: {
    visible: true,
    title: 'Siap menjadi bagian dari kami?',
    titleEn: 'Ready to be part of UMPKU?',
    titleMuted: 'Pendaftaran 2027 telah dibuka.',
    titleMutedEn: '2027 admissions are now open.',
    primary: {
      label: 'Daftar Sekarang',
      labelEn: 'Apply Now',
      to: 'https://pmb.umpku.ac.id',
      external: true,
    },
    whatsapp: {
      label: 'Konsultasi PMB',
      labelEn: 'Admissions Consult',
      /** Same PMB WA used on homepage study-programs CTA */
      number: '628112636175',
      message: 'Halo, saya ingin konsultasi PMB UMPKU.',
      messageEn: 'Hello, I would like to consult about UMPKU admissions.',
    },
  },
  about:
    'Kampus Sehat Mencerahkan',
  aboutEn:
    'A campus that combines health sciences, science, technology, and Islamic values in Surakarta.',
  contact: {
    address: 'Jl. Tulang Bawang No. 26, Kadipiro, Banjarsari, Surakarta',
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=Jl.+Tulang+Bawang+No.+26,+Kadipiro,+Banjarsari,+Surakarta',
    email: 'info@umpku.ac.id',
    phoneDisplay: '(0271) 734955',
    phoneHref: '+62271734955',
  },
  social: [
    { name: 'Facebook', url: 'https://www.facebook.com/' },
    { name: 'Instagram', url: 'https://www.instagram.com/' },
    { name: 'YouTube', url: 'https://www.youtube.com/' },
    { name: 'LinkedIn', url: 'https://www.linkedin.com/' },
  ] as { name: string; url: string }[],
  columns: [
    {
      key: 'main',
      section: 'main_links',
      title: 'Tautan Utama',
      titleEn: 'Main Links',
      links: [
        { label: 'Profil', labelEn: 'Profile', to: '/page/sejarah-universitas' },
        { label: 'Berita', labelEn: 'News', to: '/berita' },
        { label: 'SDGs', to: '/tujuan-pembangunan-berkelanjutan' },
        { label: 'PMB', href: 'https://pmb.umpku.ac.id', external: true },
      ],
    },
    {
      key: 'services',
      section: 'services',
      title: 'Layanan',
      titleEn: 'Services',
      links: [
        { label: 'SIAKAD', href: 'https://siakad.umpku.ac.id', external: true },
        { label: 'LMS', href: 'https://lms.umpku.ac.id', external: true },
        {
          label: 'Repository',
          href: 'https://repository.umpku.ac.id',
          external: true,
        },
        {
          label: 'Perpustakaan',
          labelEn: 'Library',
          href: 'https://perpustakaan.umpku.ac.id',
          external: true,
        },
      ],
    },
    {
      key: 'units',
      section: 'units',
      title: 'Unit Kerja',
      titleEn: 'Units',
      links: [
        { label: 'LPPM', to: '/page/lppm' },
        {
          label: 'International Office',
          to: '/page/international-office',
        },
        {
          label: 'Kemahasiswaan',
          labelEn: 'Student Affairs',
          to: '/page/kemahasiswaan',
        },
        { label: 'Alumni', to: '/page/alumni' },
      ],
    },
    {
      key: 'campus',
      section: 'campus',
      title: 'Kampus',
      titleEn: 'Campus',
      links: [
        { label: 'Kampus Utama', labelEn: 'Main Campus', to: '/kontak#lokasi' },
        { label: 'Kampus 2', labelEn: 'Campus 2', to: '/kontak#lokasi' },
        { label: 'Kampus 3', labelEn: 'Campus 3', to: '/kontak#lokasi' },
      ],
    },
  ] as FooterColumn[],
  legal: [
    {
      label: 'Kebijakan Privasi',
      labelEn: 'Privacy Policy',
      to: '/page/kebijakan-privasi',
    },
    {
      label: 'Syarat & Ketentuan',
      labelEn: 'Terms & Conditions',
      to: '/page/syarat-ketentuan',
    },
  ],
}

export function formatPhoneDisplay(raw?: string | null): string {
  if (!raw) return footerConfig.contact.phoneDisplay
  const trimmed = String(raw).trim()
  if (/[()]/.test(trimmed)) return trimmed
  let digits = trimmed.replace(/\D/g, '')
  if (digits.startsWith('62')) digits = `0${digits.slice(2)}`
  if (digits.startsWith('0271') && digits.length >= 10) {
    return `(0271) ${digits.slice(4)}`
  }
  return trimmed
}

export function toTelHref(raw?: string | null): string {
  if (!raw) return `tel:${footerConfig.contact.phoneHref}`
  let digits = String(raw).replace(/\D/g, '')
  if (digits.startsWith('0')) digits = `62${digits.slice(1)}`
  if (!digits.startsWith('62')) digits = `62${digits}`
  return `tel:+${digits}`
}

export function toWhatsAppUrl(
  number: string,
  message: string
): string {
  const digits = number.replace(/\D/g, '')
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}
