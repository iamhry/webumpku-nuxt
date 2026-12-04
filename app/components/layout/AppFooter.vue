<script setup lang="ts">
import { computed } from 'vue'
import { useSettings } from '~/composables/useSettings'
import { useMenus } from '~/composables/useMenus'
import { useContact } from '~/composables/useContact'
import {
  footerConfig,
  formatPhoneDisplay,
  toTelHref,
  toWhatsAppUrl,
  type FooterLink,
} from '~/data/footer'
import type { MenuItem } from '~/types/menu'

const { settings, fetchSettings } = useSettings()
const { footerMenus, fetchFooterMenus } = useMenus()
const { fetchContact, mainLocation, locations } = useContact()
const { locale, setLocale } = useLocale()
const localePath = useLocalePath()

await Promise.all([fetchSettings(), fetchFooterMenus(), fetchContact()])

const isEn = computed(() => locale.value === 'en')
const year = computed(() => new Date().getFullYear())

const siteName = computed(
  () => settings.value.site_name || 'Universitas Muhammadiyah PKU Surakarta'
)

const { getImageUrl } = useMedia()

const logoSrc = computed(() => {
  const apiLogo = settings.value.logo
  if (apiLogo) return getImageUrl(apiLogo)
  return settings.value.logo_white
    ? getImageUrl(settings.value.logo_white)
    : '/assets/img/logo-white.png'
})

const aboutText = computed(() =>
  isEn.value ? footerConfig.aboutEn : footerConfig.about
)

const addressText = computed(() => {
  const loc = mainLocation.value
  const parts = [
    loc?.address?.replace(/\s*[·•].*$/, '').trim(),
    loc?.city,
  ].filter(Boolean)
  const fromContact = parts.join(', ')
  if (fromContact && /surakarta/i.test(fromContact)) return fromContact
  const fromSettings = (settings.value.address || '').trim()
  if (fromSettings && /surakarta/i.test(fromSettings)) return fromSettings
  if (fromSettings && !/surakarta/i.test(fromSettings)) {
    return `${fromSettings}, Surakarta`
  }
  return footerConfig.contact.address
})

const mapUrl = computed(() => {
  const loc = mainLocation.value
  if (loc?.latitude != null && loc?.longitude != null) {
    return `https://www.google.com/maps/search/?api=1&query=${loc.latitude},${loc.longitude}`
  }
  return footerConfig.contact.mapUrl
})

const email = computed(
  () =>
    mainLocation.value?.email ||
    settings.value.email ||
    footerConfig.contact.email
)

const phoneRaw = computed(
  () => mainLocation.value?.phone || settings.value.phone || ''
)
const phoneDisplay = computed(() => formatPhoneDisplay(phoneRaw.value))
const phoneHref = computed(() => toTelHref(phoneRaw.value))

const socialLinks = computed(() => {
  const s = settings.value as Record<string, unknown>
  const nested = (s.social_media || {}) as Record<string, string | null>
  const pick = (key: string) => {
    const v = (s[key] as string) || nested[key] || ''
    if (!v || v === '#') return ''
    return v
  }
  return [
    { name: 'Facebook', url: pick('facebook'), icon: 'lab la-facebook-f' },
    { name: 'Instagram', url: pick('instagram'), icon: 'lab la-instagram' },
    { name: 'YouTube', url: pick('youtube'), icon: 'lab la-youtube' },
    { name: 'LinkedIn', url: pick('linkedin'), icon: 'lab la-linkedin' },
  ].filter((item) => Boolean(item.url))
})

const ctaVisible = computed(() => footerConfig.cta.visible)
const ctaTitle = computed(() =>
  isEn.value ? footerConfig.cta.titleEn : footerConfig.cta.title
)
const ctaMuted = computed(() =>
  isEn.value ? footerConfig.cta.titleMutedEn : footerConfig.cta.titleMuted
)
const ctaPrimaryLabel = computed(() =>
  isEn.value
    ? footerConfig.cta.primary.labelEn
    : footerConfig.cta.primary.label
)
const ctaWhatsAppLabel = computed(() =>
  isEn.value
    ? footerConfig.cta.whatsapp.labelEn
    : footerConfig.cta.whatsapp.label
)
const ctaWhatsAppHref = computed(() =>
  toWhatsAppUrl(
    footerConfig.cta.whatsapp.number,
    isEn.value
      ? footerConfig.cta.whatsapp.messageEn
      : footerConfig.cta.whatsapp.message
  )
)

const getMenuTitle = (item: MenuItem | { title: string | Record<string, string> }) => {
  const t = item.title
  if (typeof t === 'string') return t
  return t?.[locale.value] || t?.id || ''
}

const mapCmsLinks = (items: MenuItem[]): FooterLink[] =>
  items.map((item) => {
    const url = item.url || '#'
    const external = item.target === '_blank' || /^https?:\/\//i.test(url)
    if (external) {
      return {
        label: getMenuTitle(item),
        href: url,
        external: true,
      }
    }
    return {
      label: getMenuTitle(item),
      to: url,
    }
  })

const campusLinks = computed<FooterLink[]>(() => {
  const locs = locations.value || []
  if (locs.length > 1) {
    return locs.map((loc) => ({
      label: loc.name,
      to: `/kontak#lokasi`,
    }))
  }
  const col = footerConfig.columns.find((c) => c.key === 'campus')
  return (col?.links || []).map((link) => ({
    ...link,
    label: isEn.value && link.labelEn ? link.labelEn : link.label,
  }))
})

const columns = computed(() => {
  return footerConfig.columns.map((col) => {
    const cms = footerMenus.value?.find((g) => g.section === col.section)
    let links: FooterLink[] =
      col.key === 'campus'
        ? campusLinks.value
        : cms?.items?.length
          ? mapCmsLinks(cms.items)
          : col.links.map((link) => ({
              ...link,
              label: isEn.value && link.labelEn ? link.labelEn : link.label,
            }))

    return {
      key: col.key,
      title:
        cms
          ? getMenuTitle(cms)
          : isEn.value && col.titleEn
            ? col.titleEn
            : col.title,
      links,
    } satisfies { key: string; title: string; links: FooterLink[] }
  })
})

const legalLinks = computed(() =>
  footerConfig.legal.map((item) => ({
    label: isEn.value && item.labelEn ? item.labelEn : item.label,
    to: item.to,
  }))
)

const resolveInternal = (to?: string) => (to ? localePath(to) : localePath('/'))

const scrollToTop = () => {
  if (typeof window === 'undefined') return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
}
</script>

<template>
  <footer class="ftr">
    <div
      class="ftr__dots"
      aria-hidden="true"
    />

    <!-- ① Pita CTA PMB -->
    <section
      v-if="ctaVisible"
      class="ftr-cta"
      aria-labelledby="ftr-cta-title"
    >
      <AppContainer class="ftr-cta__inner">
        <h2
          id="ftr-cta-title"
          class="ftr-cta__title"
        >
          {{ ctaTitle }}
          <span>{{ ctaMuted }}</span>
        </h2>
        <div class="ftr-cta__actions">
          <a
            v-if="footerConfig.cta.primary.external"
            :href="footerConfig.cta.primary.to"
            class="ftr-btn ftr-btn--primary"
            target="_blank"
            rel="noopener noreferrer"
          >
            {{ ctaPrimaryLabel }}
            <span aria-hidden="true">→</span>
            <span class="visually-hidden">(membuka tab baru)</span>
          </a>
          <NuxtLink
            v-else
            :to="resolveInternal(footerConfig.cta.primary.to)"
            class="ftr-btn ftr-btn--primary"
          >
            {{ ctaPrimaryLabel }}
            <span aria-hidden="true">→</span>
          </NuxtLink>

          <a
            :href="ctaWhatsAppHref"
            class="ftr-btn ftr-btn--ghost"
            target="_blank"
            rel="noopener noreferrer"
          >
            <i
              class="lab la-whatsapp"
              aria-hidden="true"
            />
            {{ ctaWhatsAppLabel }}
            <span class="visually-hidden">(membuka tab baru)</span>
          </a>
        </div>
      </AppContainer>
    </section>

    <!-- ② Bagian utama -->
    <div class="ftr-main">
      <div
        class="ftr-sketch"
        aria-hidden="true"
      />
      <AppContainer class="ftr-main__inner">
        <div class="ftr-main__grid">
          <div class="ftr-brand">
            <NuxtLink
              :to="localePath('/')"
              class="ftr-brand__logo"
            >
              <img
                :src="logoSrc"
                :alt="siteName"
                width="200"
                height="56"
                loading="lazy"
                decoding="async"
              />
            </NuxtLink>
            <p class="ftr-brand__about">{{ aboutText }}</p>

            <ul
              class="ftr-contact"
              role="list"
            >
              <li>
                <a
                  :href="mapUrl"
                  class="ftr-contact__link"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i
                    class="las la-map-marker"
                    aria-hidden="true"
                  />
                  <span>{{ addressText }}</span>
                  <span class="visually-hidden">(membuka tab baru)</span>
                </a>
              </li>
              <li>
                <a
                  :href="`mailto:${email}`"
                  class="ftr-contact__link"
                >
                  <i
                    class="las la-envelope"
                    aria-hidden="true"
                  />
                  <span>{{ email }}</span>
                </a>
              </li>
              <li>
                <a
                  :href="phoneHref"
                  class="ftr-contact__link"
                >
                  <i
                    class="las la-phone"
                    aria-hidden="true"
                  />
                  <span>{{ phoneDisplay }}</span>
                </a>
              </li>
            </ul>

            <ul
              v-if="socialLinks.length"
              class="ftr-social"
              role="list"
            >
              <li
                v-for="item in socialLinks"
                :key="item.name"
              >
                <a
                  :href="item.url"
                  class="ftr-social__btn"
                  :aria-label="item.name"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i
                    :class="item.icon"
                    aria-hidden="true"
                  />
                  <span class="visually-hidden">(membuka tab baru)</span>
                </a>
              </li>
            </ul>
          </div>

          <nav
            v-for="col in columns"
            :key="col.key"
            class="ftr-col"
            :aria-label="col.title"
          >
            <h3 class="ftr-col__title">{{ col.title }}</h3>
            <ul
              class="ftr-col__list"
              role="list"
            >
              <li
                v-for="(link, idx) in col.links"
                :key="`${col.key}-${idx}-${link.label}`"
              >
                <a
                  v-if="link.external || link.href"
                  :href="link.href || link.to || '#'"
                  class="ftr-col__link"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>{{ link.label }}</span>
                  <i
                    class="las la-external-link-alt ftr-col__ext"
                    aria-hidden="true"
                  />
                  <span
                    class="ftr-col__arrow"
                    aria-hidden="true"
                  >→</span>
                  <span class="visually-hidden">(membuka tab baru)</span>
                </a>
                <NuxtLink
                  v-else
                  :to="resolveInternal(link.to)"
                  class="ftr-col__link"
                >
                  <span>{{ link.label }}</span>
                  <span
                    class="ftr-col__arrow"
                    aria-hidden="true"
                  >→</span>
                </NuxtLink>
              </li>
            </ul>
          </nav>
        </div>
      </AppContainer>
    </div>

    <!-- ③ Bar bawah -->
    <div class="ftr-bottom">
      <AppContainer class="ftr-bottom__inner">
        <p class="ftr-bottom__copy">
          © {{ year }} {{ siteName }}
        </p>
        <div class="ftr-bottom__right">
          <nav
            class="ftr-legal"
            :aria-label="isEn ? 'Legal' : 'Legal'"
          >
            <NuxtLink
              v-for="item in legalLinks"
              :key="item.to"
              :to="resolveInternal(item.to)"
              class="ftr-legal__link"
            >
              {{ item.label }}
            </NuxtLink>
          </nav>
          <div
            class="ftr-lang"
            role="group"
            :aria-label="isEn ? 'Language' : 'Bahasa'"
          >
            <button
              type="button"
              class="ftr-lang__btn"
              :class="{ 'is-active': !isEn }"
              :aria-pressed="!isEn"
              @click="setLocale('id')"
            >
              ID
            </button>
            <span
              class="ftr-lang__sep"
              aria-hidden="true"
            >|</span>
            <button
              type="button"
              class="ftr-lang__btn"
              :class="{ 'is-active': isEn }"
              :aria-pressed="isEn"
              @click="setLocale('en')"
            >
              EN
            </button>
          </div>
          <button
            type="button"
            class="ftr-top"
            :aria-label="isEn ? 'Back to top' : 'Kembali ke atas'"
            @click="scrollToTop"
          >
            <i
              class="las la-arrow-up"
              aria-hidden="true"
            />
          </button>
        </div>
      </AppContainer>
    </div>
  </footer>
</template>

<style scoped>
.ftr {
  --f-surface: #0a0b10;
  --f-grid: #212225;
  --f-heading: #e8e8ec;
  --f-muted: #a1afc5;
  --f-soft: #8b97ad;
  --f-brand: #ea580c;
  --f-brand-hover: #c2410c;
  --f-brand-light: #fb923c;
  --f-btn-bg: rgba(221, 234, 248, 0.08);
  --f-btn-line: rgba(214, 235, 253, 0.19);

  position: relative;
  isolation: isolate;
  overflow: hidden;
  background: var(--f-surface);
  color: var(--f-heading);
}

.ftr__dots {
  position: absolute;
  top: 0;
  right: 0;
  width: min(520px, 55vw);
  height: min(360px, 40vw);
  pointer-events: none;
  z-index: 0;
  background-image: radial-gradient(rgba(255, 255, 255, 0.08) 0.75px, transparent 0.9px);
  background-size: 9.5px 9.5px;
  -webkit-mask-image: radial-gradient(60% 70% at 100% 0%, #000, transparent 70%);
  mask-image: radial-gradient(60% 70% at 100% 0%, #000, transparent 70%);
}

.ftr-cta,
.ftr-main,
.ftr-bottom {
  position: relative;
  z-index: 1;
}

.ftr-cta {
  border-bottom: 1px solid var(--f-grid);
}

.ftr-cta__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32px;
  padding-block: 56px;
}

.ftr-cta__title {
  margin: 0;
  max-width: 720px;
  font-size: clamp(24px, 2.4vw, 34px);
  font-weight: 500;
  line-height: 1.2;
  letter-spacing: -0.04em;
  color: var(--f-heading);
}

.ftr-cta__title span {
  color: var(--f-muted);
}

.ftr-cta__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  flex-shrink: 0;
}

.ftr-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 48px;
  padding: 0 22px;
  border-radius: 2px;
  border: 1px solid transparent;
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  line-height: 1;
  text-decoration: none;
  transition:
    background 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease,
    transform 0.2s ease;
}

.ftr-btn--primary {
  background: var(--f-brand);
  border-color: var(--f-brand);
}

.ftr-btn--primary:hover,
.ftr-btn--primary:focus-visible {
  background: var(--f-brand-hover);
  border-color: var(--f-brand-hover);
  color: #fff;
}

.ftr-btn--ghost {
  background: var(--f-btn-bg);
  border-color: var(--f-btn-line);
}

.ftr-btn--ghost:hover,
.ftr-btn--ghost:focus-visible {
  background: rgba(221, 234, 248, 0.14);
  color: #fff;
}

.ftr-btn:focus-visible,
.ftr-contact__link:focus-visible,
.ftr-social__btn:focus-visible,
.ftr-col__link:focus-visible,
.ftr-legal__link:focus-visible,
.ftr-lang__btn:focus-visible,
.ftr-top:focus-visible {
  outline: 2px solid var(--f-brand-light);
  outline-offset: 3px;
}

.ftr-main {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  padding-block: 72px 0;
}

.ftr-main__inner {
  position: relative;
  z-index: 1;
  padding-bottom: clamp(120px, 14vw, 240px);
}

.ftr-sketch {
  position: absolute;
  left: 50%;
  bottom: 0;
  transform: translateX(-50%);
  width: min(1600px, 100%);
  aspect-ratio: 1600 / 340;
  background: url('/images/footer/kampus-umpku-sketch-white.svg') center bottom / 100% auto no-repeat;
  opacity: 0.09;
  z-index: 0;
  pointer-events: none;
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent);
  mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent);
}

.ftr-main__grid {
  display: grid;
  grid-template-columns: minmax(0, 4.2fr) repeat(4, minmax(0, 1.7fr));
  column-gap: 40px;
  row-gap: 48px;
  align-items: start;
}

.ftr-brand__logo {
  display: inline-block;
  margin-bottom: 20px;
}

.ftr-brand__logo img {
  display: block;
  width: 200px;
  height: auto;
  max-width: 100%;
}

.ftr-brand__about {
  margin: 0 0 28px;
  max-width: 360px;
  color: var(--f-muted);
  font-size: 15px;
  line-height: 1.7;
}

.ftr-contact {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.ftr-contact__link {
  display: inline-flex;
  align-items: flex-start;
  gap: 10px;
  color: var(--f-muted);
  font-size: 15px;
  line-height: 1.5;
  text-decoration: none;
  transition: color 0.2s ease;
}

.ftr-contact__link i {
  margin-top: 2px;
  font-size: 18px;
  color: var(--f-brand-light);
}

.ftr-contact__link:hover,
.ftr-contact__link:focus-visible {
  color: #fff;
}

.ftr-social {
  list-style: none;
  margin: 28px 0 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.ftr-social__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
  color: var(--f-muted);
  text-decoration: none;
  transition:
    background 0.2s ease,
    color 0.2s ease,
    transform 0.2s ease;
}

.ftr-social__btn i {
  font-size: 18px;
  line-height: 1;
}

.ftr-social__btn:hover,
.ftr-social__btn:focus-visible {
  background: var(--f-brand);
  color: #fff;
  transform: translateY(-2px);
}

.ftr-col__title {
  margin: 0 0 20px;
  color: var(--f-soft);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  line-height: 1.3;
}

.ftr-col__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ftr-col__link {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--f-muted);
  font-size: 15px;
  line-height: 1.5;
  text-decoration: none;
  transition: color 0.2s ease;
}

.ftr-col__ext {
  font-size: 13px;
  opacity: 0.6;
}

.ftr-col__arrow {
  display: inline-block;
  opacity: 0;
  transform: translateX(-4px);
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.ftr-col__link:hover,
.ftr-col__link:focus-visible {
  color: #fff;
}

.ftr-col__link:hover .ftr-col__arrow,
.ftr-col__link:focus-visible .ftr-col__arrow {
  opacity: 1;
  transform: translateX(0);
}

.ftr-bottom {
  border-top: 1px solid var(--f-grid);
  background: rgba(0, 0, 0, 0.18);
}

.ftr-bottom__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  min-height: 72px;
  padding-block: 16px;
}

.ftr-bottom__copy {
  margin: 0;
  color: var(--f-soft);
  font-size: 14px;
  line-height: 1.4;
}

.ftr-bottom__right {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 16px 20px;
}

.ftr-legal {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 0;
}

.ftr-legal__link {
  color: var(--f-soft);
  font-size: 14px;
  text-decoration: none;
  transition: color 0.2s ease;
}

.ftr-legal__link + .ftr-legal__link::before {
  content: '·';
  margin: 0 10px;
  color: var(--f-soft);
}

.ftr-legal__link:hover,
.ftr-legal__link:focus-visible {
  color: #fff;
}

.ftr-lang {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding-left: 16px;
  border-left: 1px solid var(--f-grid);
}

.ftr-lang__btn {
  appearance: none;
  border: 0;
  background: transparent;
  padding: 0;
  color: var(--f-soft);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: color 0.2s ease;
}

.ftr-lang__btn.is-active,
.ftr-lang__btn:hover,
.ftr-lang__btn:focus-visible {
  color: #fff;
}

.ftr-lang__sep {
  color: var(--f-soft);
  opacity: 0.7;
}

.ftr-top {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 999px;
  border: 1px solid var(--f-grid);
  background: transparent;
  color: var(--f-soft);
  cursor: pointer;
  transition:
    background 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease;
}

.ftr-top:hover,
.ftr-top:focus-visible {
  background: var(--f-brand);
  border-color: var(--f-brand);
  color: #fff;
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

@media (max-width: 1279.98px) {
  .ftr-main__grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .ftr-brand {
    grid-column: 1 / -1;
    display: grid;
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
    gap: 32px 48px;
    align-items: start;
  }

  .ftr-brand__logo,
  .ftr-brand__about {
    grid-column: 1;
  }

  .ftr-contact,
  .ftr-social {
    grid-column: 2;
  }

  .ftr-social {
    margin-top: 0;
  }
}

@media (max-width: 767.98px) {
  .ftr-cta__inner {
    flex-direction: column;
    align-items: stretch;
    padding-block: 40px;
  }

  .ftr-cta__actions {
    flex-direction: column;
  }

  .ftr-btn {
    width: 100%;
  }

  .ftr-main {
    padding-block: 48px 0;
  }

  .ftr-main__inner {
    padding-bottom: clamp(100px, 28vw, 180px);
  }

  .ftr-brand {
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .ftr-brand__logo,
  .ftr-brand__about,
  .ftr-contact,
  .ftr-social {
    grid-column: 1;
  }

  .ftr-main__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: 24px;
    row-gap: 36px;
  }

  .ftr-bottom__inner {
    flex-direction: column;
    align-items: flex-start;
    padding-block: 20px;
  }

  .ftr-bottom__right {
    width: 100%;
    justify-content: space-between;
  }

  .ftr-lang {
    padding-left: 0;
    border-left: 0;
  }

}

@media (prefers-reduced-motion: reduce) {
  .ftr-btn,
  .ftr-contact__link,
  .ftr-social__btn,
  .ftr-col__link,
  .ftr-col__arrow,
  .ftr-legal__link,
  .ftr-lang__btn,
  .ftr-top {
    transition: none !important;
  }

  .ftr-social__btn:hover,
  .ftr-social__btn:focus-visible {
    transform: none;
  }
}
</style>
