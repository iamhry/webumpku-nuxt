<script setup lang="ts">
defineProps<{
  email?: string
  phone?: string
}>()

const { locale, setLocale } = useLocale()
const localePath = useLocalePath()
</script>

<template>
  <div class="hv2-topbar-inner">
    <div class="hv2-topbar-left">
      <div v-if="phone" class="hv2-meta">
        <span class="hv2-meta-label">Universitas Muhammadiyah PKU Surakarta</span>
      </div>
    </div>

    <div class="hv2-topbar-right">
      <div class="hv2-meta">
        <NuxtLink :to="localePath('/kontak')" class="hv2-meta-label hv2-contact-link">
          {{ locale === 'en' ? 'Contact Us' : 'Hubungi Kami' }}
        </NuxtLink>
      </div>
      <div class="hv2-lang">
        <a :class="{ active: locale === 'id' }" href="#" @click.prevent="setLocale('id')">ID</a>
        <span class="hv2-lang-divider">|</span>
        <a :class="{ active: locale === 'en' }" href="#" @click.prevent="setLocale('en')">EN</a>
      </div>
    </div>
  </div>
</template>
