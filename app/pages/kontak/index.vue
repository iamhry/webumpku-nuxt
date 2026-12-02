<script setup lang="ts">
import { useContact } from '~/composables/useContact'
import ContactHero from '~/components/contact/ContactHero.vue'
import ContactMap from '~/components/contact/ContactMap.vue'
import ContactInfoPanel from '~/components/contact/ContactInfoPanel.vue'
import ContactLocationList from '~/components/contact/ContactLocationList.vue'
import ContactForm from '~/components/contact/ContactForm.vue'

const { fetchContact, mainLocation, locations, isLoading, hasError } = useContact()

await fetchContact()

// TODO: i18n
useHead({
  title: 'Hubungi Kami | Universitas Muhammadiyah PKU',
  meta: [
    {
      name: 'description',
      content: 'Temukan informasi kontak dan lokasi kampus Universitas Muhammadiyah PKU. Kampus Utama, Kampus 2, Kampus 3 beserta alamat lengkap, telepon, email, dan peta.',
    },
    {
      property: 'og:title',
      content: 'Hubungi Kami | Universitas Muhammadiyah PKU',
    },
    {
      property: 'og:description',
      content: 'Informasi kontak dan lokasi kampus Universitas Muhammadiyah PKU.',
    },
  ],
})
</script>

<template>
  <div class="contact-page">
    <ContactHero :location="mainLocation" />

    <div v-if="hasError" class="contact-page-error">
      <p>Gagal memuat data kontak. Silakan coba lagi nanti.</p>
    </div>

    <template v-else>
      <!-- Info + map -->
      <section class="contact-main" aria-label="Kontak utama">
        <div class="contact-main-inner">
          <div class="contact-main-grid">
            <div class="contact-main-info">
              <ContactInfoPanel
                v-if="mainLocation"
                :location="mainLocation"
              />
              <div v-else-if="!isLoading" class="contact-empty">
                <p>Data kontak belum tersedia.</p>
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
        </div>
      </section>

      <!-- Locations -->
      <section
        v-if="locations.length"
        class="contact-locations"
        aria-labelledby="contact-locations-title"
      >
        <div class="contact-section-inner">
          <header class="contact-section-head">
            <p class="contact-section-eyebrow">Lokasi</p>
            <h2 id="contact-locations-title" class="contact-section-title">
              Lokasi Kampus
            </h2>
            <p class="contact-section-lead">
              Temukan seluruh kampus kami di Surakarta dan sekitarnya.
            </p>
          </header>
          <ContactLocationList :locations="locations" />
        </div>
      </section>

      <!-- Form on navy band -->
      <section
        class="contact-form-band"
        aria-labelledby="contact-form-title"
      >
        <div class="contact-section-inner">
          <header class="contact-section-head contact-section-head--light">
            <p class="contact-section-eyebrow">Pesan</p>
            <h2 id="contact-form-title" class="contact-section-title">
              Kirim pertanyaan
            </h2>
            <p class="contact-section-lead">
              Ada pertanyaan? Kami siap membantu Anda.
            </p>
          </header>
          <div class="contact-form-card">
            <ContactForm />
          </div>
        </div>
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
  width: min(1200px, 100%);
  margin: 0 auto;
  padding: 48px 32px;
  text-align: center;
  color: var(--c-text);
}

.contact-main {
  background: #fff;
  border-bottom: 1px solid var(--c-line);
}

.contact-main-inner,
.contact-section-inner {
  width: min(1200px, 100%);
  margin-inline: auto;
  padding: 64px 32px;
  box-sizing: border-box;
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
  background: var(--c-bg);
  border-bottom: 1px solid var(--c-line);
}

.contact-section-head {
  margin-bottom: 40px;
  max-width: 560px;
}

.contact-section-eyebrow {
  margin: 0 0 10px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--c-accent);
}

.contact-section-title {
  margin: 0 0 12px;
  font-size: clamp(26px, 3vw, 36px);
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.15;
  color: var(--c-ink);
}

.contact-section-lead {
  margin: 0;
  font-size: 16px;
  line-height: 1.65;
  color: var(--c-text);
}

.contact-section-head--light .contact-section-title {
  color: #fff;
}

.contact-section-head--light .contact-section-lead {
  color: rgba(255, 255, 255, 0.72);
}

.contact-form-band {
  background: var(--c-navy);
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
  .contact-main-inner,
  .contact-section-inner {
    padding: 48px 20px;
  }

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
