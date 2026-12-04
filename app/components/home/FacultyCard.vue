<script setup lang="ts">
import { computed } from 'vue'
import { useI18n, useLocalePath } from '#imports'
import type { Faculty } from '~/types/faculty'

const props = defineProps<{
  faculty: Faculty
}>()

const { t } = useI18n()
const localePath = useLocalePath()

const imageUrl = computed(() => {
  if (props.faculty.banner) return props.faculty.banner
  if (props.faculty.logo) return props.faculty.logo
  return '/assets/img/feature/feat-bg-1.jpg'
})

const description = computed(() => {
  const plain = (props.faculty.description || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
  return plain || t('faculty_section.fallback_desc', { name: props.faculty.name })
})

const websiteUrl = computed(() => {
  const value = (props.faculty.website || '').trim()
  if (!value) return ''
  return /^https?:\/\//i.test(value) ? value : `https://${value}`
})

const href = computed(() => websiteUrl.value || localePath(`/fakultas/${props.faculty.slug || props.faculty.id}`))
</script>

<template>
  <NuxtLink
    :to="href"
    :target="websiteUrl ? '_blank' : undefined"
    :rel="websiteUrl ? 'noopener noreferrer' : undefined"
    class="fac-card"
  >
    <div class="fac-card-media">
      <img :src="imageUrl" :alt="faculty.name" loading="lazy" decoding="async">
      <span class="fac-card-link-mark" aria-hidden="true">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M7 17L17 7" />
          <path d="M8 7h9v9" />
        </svg>
      </span>
    </div>

    <span v-if="faculty.short_name" class="fac-card-eyebrow">{{ faculty.short_name }}</span>
    <h3 class="fac-card-title">{{ faculty.name }}</h3>
    <p class="fac-card-desc">{{ description }}</p>
  </NuxtLink>
</template>

<style scoped>
.fac-card {
  --fac-accent: var(--brand-accent, #ea5501);
  --fac-ink: #1b2134;
  --fac-text: #6b7080;
  --fac-hover: #fcfcfd;

  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  height: 100%;
  padding: 40px 32px 44px;
  color: inherit;
  text-decoration: none;
  background: transparent;
  transition: background 0.3s ease;
}

.fac-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--fac-accent);
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform 0.3s ease;
  pointer-events: none;
}

.fac-card:hover,
.fac-card:focus-visible {
  background: var(--fac-hover);
  outline: none;
}

.fac-card:hover::before,
.fac-card:focus-visible::before {
  transform: scaleX(1);
}

.fac-card:focus-visible {
  outline: 2px solid var(--fac-accent);
  outline-offset: -2px;
}

.fac-card-media {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: #f3f4f6;
  border: 1px solid #ececef;
  margin-bottom: 20px;
}

.fac-card-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}

.fac-card:hover .fac-card-media img {
  transform: scale(1.03);
}

.fac-card-link-mark {
  position: absolute;
  top: 0;
  right: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  background: var(--brand-accent, #ea5501);
  color: #fff;
  pointer-events: none;
}

.fac-card-link-mark svg {
  width: 18px;
  height: 18px;
  display: block;
}

.fac-card-eyebrow {
  margin: 0 0 8px;
  font-size: var(--fs-meta);
  font-weight: var(--fw-semibold);
  letter-spacing: var(--ls-caps);
  text-transform: uppercase;
  color: var(--fac-accent);
}

.fac-card-title {
  margin: 0 0 10px;
  font-size: var(--fs-h3);
  font-weight: var(--fw-semibold);
  line-height: var(--lh-snug);
  letter-spacing: var(--ls-tight);
  color: var(--fac-ink);
}

.fac-card-desc {
  margin: 0;
  font-size: var(--fs-small);
  font-weight: var(--fw-regular);
  line-height: 1.55;
  color: var(--fac-text);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

@media (max-width: 639.98px) {
  .fac-card {
    padding: 28px 20px;
  }

  .fac-card-title {
    font-size: 16px;
  }

  .fac-card-link-mark {
    width: 36px;
    height: 36px;
  }

  .fac-card-link-mark svg {
    width: 15px;
    height: 15px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .fac-card,
  .fac-card::before,
  .fac-card-media img {
    transition: none !important;
  }
}
</style>
