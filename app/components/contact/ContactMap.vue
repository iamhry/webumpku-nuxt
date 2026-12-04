<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import type { CampusLocation } from '~/types/contact'
import { mapsDirectionsUrl, mapsEmbedUrl } from '~/utils/contact'

const { t } = useI18n()

const props = defineProps<{
  mapEmbedUrl?: string | null
  location?: CampusLocation | null
}>()

const iframeReady = ref(false)

const parsedCmsEmbed = computed<string | null>(() => {
  const raw = props.mapEmbedUrl?.trim()
  if (!raw) return null
  if (raw.startsWith('http')) return raw
  const srcMatch = raw.match(/src=["']([^"']+)["']/)
  return srcMatch?.[1] || null
})

/** Alamat lokasi diprioritaskan; embed CMS hanya fallback terakhir. */
const parsedMapSrc = computed<string | null>(() => {
  if (props.location) {
    const fromAddress = mapsEmbedUrl(props.location)
    if (fromAddress) return fromAddress
  }
  return parsedCmsEmbed.value
})

const hasMap = computed(() => !!parsedMapSrc.value)
const directions = computed(() =>
  props.location ? mapsDirectionsUrl(props.location) : null
)

onMounted(() => {
  requestAnimationFrame(() => {
    iframeReady.value = true
  })
})
</script>

<template>
  <div class="c-map">
    <iframe
      v-if="hasMap && iframeReady"
      :src="parsedMapSrc!"
      class="c-map-iframe"
      allowfullscreen
      loading="lazy"
      referrerpolicy="no-referrer-when-downgrade"
      :title="t('contact.map_title')"
    />

    <div
      v-if="!hasMap || !iframeReady"
      class="c-map-placeholder"
      :class="{ 'c-map-placeholder--overlay': hasMap && !iframeReady }"
    >
      <i class="las la-map-marker c-map-placeholder-icon" aria-hidden="true" />
      <p class="c-map-placeholder-text">
        {{ hasMap ? t('contact.map_loading') : t('contact.map_unavailable') }}
      </p>
      <a
        v-if="!hasMap && directions"
        :href="directions"
        class="c-map-fallback-btn"
        target="_blank"
        rel="noopener noreferrer"
      >
        {{ t('contact.open_maps') }}
      </a>
    </div>
  </div>
</template>

<style scoped>
.c-map {
  --c-accent: var(--brand-accent, #ea5501);
  --c-ink: #1b2134;
  --c-text: #6b7080;
  --c-line: #ececef;

  position: relative;
  width: 100%;
  height: 100%;
  min-height: 420px;
  background: #f3f4f6;
  overflow: hidden;
}

.c-map-iframe {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: 0;
  display: block;
}

.c-map-placeholder {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 24px;
  text-align: center;
  background: #f3f4f6;
  color: var(--c-text);
}

.c-map-placeholder--overlay {
  background: #f3f4f6;
}

.c-map-placeholder-icon {
  font-size: 40px;
  color: var(--c-accent);
  line-height: 1;
}

.c-map-placeholder-text {
  margin: 0;
  font-size: var(--fs-small, 0.875rem);
  max-width: 280px;
  line-height: var(--lh-body, 1.6);
}

.c-map-fallback-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  padding: 0 18px;
  margin-top: 4px;
  font-size: var(--fs-button, 0.9375rem);
  font-weight: var(--fw-semibold, 600);
  color: #fff;
  background: var(--c-accent);
  text-decoration: none;
  border-radius: 0;
  text-transform: none;
}

.c-map-fallback-btn:hover,
.c-map-fallback-btn:focus-visible {
  background: var(--brand-accent-hover, #d14a01);
}

.c-map-fallback-btn:focus-visible {
  outline: 2px solid var(--c-accent);
  outline-offset: 3px;
}

@media (max-width: 639.98px) {
  .c-map {
    min-height: 320px;
  }
}
</style>
