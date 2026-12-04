<script setup lang="ts">
import { useContact } from '~/composables/useContact'
import ContactHero from '~/components/contact/ContactHero.vue'
import ContactMap from '~/components/contact/ContactMap.vue'
import ContactInfoPanel from '~/components/contact/ContactInfoPanel.vue'
import ContactLocationList from '~/components/contact/ContactLocationList.vue'
import ContactForm from '~/components/contact/ContactForm.vue'

const { t } = useI18n()
const { fetchContact, mainLocation, locations, isLoading, hasError } = useContact()

await fetchContact()

useHead({
  title: () => t('contact.meta_title'),
  meta: [
    {
      name: 'description',
      content: () => t('contact.meta_description'),
    },
    {
      property: 'og:title',
      content: () => t('contact.meta_title'),
    },
    {
      property: 'og:description',
      content: () => t('contact.og_description'),
    },
  ],
})
</script>

<template>
  <div class="contact-page">
    <ContactHero :location="mainLocation" />

    <div v-if="hasError" class="contact-page-error">
      <p>{{ t('contact.error_load') }}</p>
    </div>

    <template v-else>
      <!-- Info + map -->
      <section class="contact-main section" aria-label="Kontak utama">
        <AppContainer class="contact-main-inner">
          <div class="contact-main-grid">
            <div class="contact-main-info">
              <ContactInfoPanel
                v-if="mainLocation"
                :location="mainLocation"
              />
              <div v-else-if="!isLoading" class="contact-empty">
                <p>{{ t('contact.empty') }}</p>
              </div>
              <div
                v-if="isLoading"
                class="contact-skeleton"
                aria-hidden="true"
              />
            </div>

            <div class="contact-main-map">
              <ContactMap
                :map-embed-url="mainLocation?.map_embed_url ?? null"
                :location="mainLocation"
              />
            </div>
          </div>
        </AppContainer>
      </section>

      <!-- Locations -->
      <section
        v-if="locations.length"
        class="contact-locations section section--bg-muted"
        aria-labelledby="contact-locations-title"
      >
        <AppContainer class="contact-section-inner">
          <header class="contact-section-head">
            <p class="contact-section-eyebrow">{{ t('contact.locations_eyebrow') }}</p>
            <h2 id="contact-locations-title" class="contact-section-title">
              {{ t('contact.locations_title') }}
            </h2>
            <p class="contact-section-lead">
              {{ t('contact.locations_lead') }}
            </p>
          </header>
          <ContactLocationList :locations="locations" />
        </AppContainer>
      </section>

      <!-- Form on navy band -->
      <section
        class="contact-form-band section section--bg-navy"
        aria-labelledby="contact-form-title"
      >
        <AppContainer class="contact-section-inner">
          <header class="contact-section-head contact-section-head--light">
            <p class="contact-section-eyebrow">{{ t('contact.form_eyebrow') }}</p>
            <h2 id="contact-form-title" class="contact-section-title">
              {{ t('contact.form_title') }}
            </h2>
            <p class="contact-section-lead">
              {{ t('contact.form_lead') }}
            </p>
          </header>
          <div class="contact-form-card">
            <ContactForm />
          </div>
        </AppContainer>
      </section>
    </template>
  </div>
</template>

<style scoped>
.contact-page {
  --c-accent: var(--brand-accent, #ea5501);
  --c-navy: #0f2140;
  --c-ink: #1b2134;
  --c-text: #6b7080;
  --c-muted: #8a8f9c;
  --c-line: #ececef;
  --c-bg: #f8f8fb;
}

.contact-page-error,
.contact-empty {
  width: calc(100% - (var(--container-pad) * 2));
  max-width: var(--container-max);
  margin: 0 auto;
  padding: 48px 0;
  text-align: center;
  color: var(--c-text);
}

.contact-main {
  background: #fff;
  border-bottom: 1px solid var(--c-line);
}

.contact-main-inner,
.contact-section-inner {
  /* AppContainer provides rail; keep vertical rhythm here */
  padding-block: 0;
}

.contact-main-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
  gap: 40px;
  align-items: stretch;
}

.contact-main-map {
  min-height: 420px;
  border: 1px solid var(--c-line);
}

.contact-locations {
  border-bottom: 1px solid var(--c-line);
}

.contact-section-head {
  margin-bottom: 40px;
  max-width: 560px;
}

.contact-section-eyebrow {
  margin: 0 0 10px;
  font-size: var(--fs-eyebrow);
  font-weight: var(--fw-semibold);
  letter-spacing: var(--ls-caps);
  text-transform: uppercase;
  color: var(--c-accent);
}

.contact-section-title {
  margin: 0 0 12px;
  font-size: var(--fs-h2);
  font-weight: var(--fw-bold);
  letter-spacing: var(--ls-tighter);
  line-height: var(--lh-heading);
  color: var(--c-ink);
}

.contact-section-lead {
  margin: 0;
  font-size: var(--fs-lead);
  line-height: var(--lh-lead);
  color: var(--c-text);
}

.contact-section-head--light .contact-section-title {
  color: #fff;
}

.contact-section-head--light .contact-section-lead {
  color: rgba(255, 255, 255, 0.72);
}

.contact-form-band {
  padding-bottom: 8px;
}

.contact-form-card {
  background: #fff;
  border: 1px solid var(--c-line);
  padding: 40px 32px;
}

.contact-skeleton {
  height: 320px;
  background: linear-gradient(90deg, #f3f4f6 25%, #e5e7eb 37%, #f3f4f6 63%);
  background-size: 400% 100%;
  animation: contact-shimmer 1.4s ease infinite;
}

@keyframes contact-shimmer {
  0% { background-position: 100% 0; }
  100% { background-position: 0 0; }
}

@media (max-width: 1023.98px) {
  .contact-main-grid {
    grid-template-columns: 1fr;
  }

  .contact-main-map {
    min-height: 360px;
  }
}

@media (max-width: 639.98px) {
  .contact-form-card {
    padding: 28px 20px;
  }

  .contact-main-map {
    min-height: 320px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .contact-skeleton {
    animation: none;
  }
}
</style>
