<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { useMenus } from '~/composables/useMenus'
import { useSettings } from '~/composables/useSettings'
import { useHeaderMenu } from '~/composables/useHeaderMenu'

import HeaderDesktopNav from '~/components/header/HeaderDesktopNav.vue'
import HeaderSearch from '~/components/header/HeaderSearch.vue'
import HeaderHamburgerBtn from '~/components/header/HeaderHamburgerBtn.vue'
import HeaderMobileDrawer from '~/components/header/HeaderMobileDrawer.vue'
import QuickAccessToggle from '~/components/header/QuickAccessToggle.vue'
import HeaderV2Topbar from './HeaderV2Topbar.vue'
import HeaderV2Social from './HeaderV2Social.vue'

const route = useRoute()
const { locale } = useLocale()
const { settings, fetchSettings } = useSettings()
const { headerMenus, fetchHeaderMenus } = useMenus()

await Promise.all([fetchSettings(), fetchHeaderMenus()])

const fallback = {
  email: 'info@umpku.ac.id',
  phone: '+62 271 857762',
  logo: '/assets/img/logo.png',
  pmbUrl: 'https://pmb.umpku.ac.id'
}

const isMobileOpen = ref(false)
const isScrolled = ref(false)

const {
  menus,
  openMegaId,
  isMegaOpen,
  openMega,
  closeMega,
  toggleMega,
  scheduleCloseMega,
  onMegaFocusOut,
  isMegaMenuItem,
  megaColumns,
  megaColumnGroups,
  isInternalLink,
  isActiveMenu
} = useHeaderMenu(headerMenus)

const siteLogo = computed(() => settings.value?.logo || fallback.logo)
const siteName = computed(() => settings.value?.site_name || 'UMPKU')
const siteEmail = computed(() => settings.value?.email || fallback.email)
const sitePhone = computed(() => settings.value?.phone || fallback.phone)
const pmbUrl = computed(() => fallback.pmbUrl)
const ctaLabel = computed(() => (locale.value === 'en' ? 'ADMISSION' : 'ADMISI'))

const onScroll = () => {
  if (isMobileOpen.value || isMegaOpen.value) {
    isScrolled.value = false
    return
  }
  isScrolled.value = window.scrollY > 80
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
})

watch(() => route.fullPath, () => {
  isMobileOpen.value = false
  closeMega()
  if (import.meta.client) document.body.style.overflow = ''
})

watch(isMobileOpen, (val) => {
  if (import.meta.client) document.body.style.overflow = val ? 'hidden' : ''
  if (val) isScrolled.value = false
})
</script>

<template>
  <header
    class="hv2-root"
    :class="{
      'hv2-root--scrolled': isScrolled,
      'hv2-root--mega-open': isMegaOpen,
    }"
  >
    <div class="hv2-shell">
      <!-- Asymmetric empty corner -->
      <div class="hv2-corner" aria-hidden="true" />

      <!-- Topbar (starts after logo column) -->
      <div class="hv2-topbar">
        <HeaderV2Topbar
          :email="siteEmail"
          :phone="sitePhone"
        />
      </div>

      <!-- Logo column -->
      <div class="hv2-logo-col">
        <NuxtLink to="/" class="hv2-logo-link">
          <img class="hv2-logo-img" :src="siteLogo" :alt="siteName" />
        </NuxtLink>
      </div>

      <!-- Main bar -->
      <div class="hv2-main">
        <HeaderV2Social />

        <div class="hv2-nav">
          <HeaderDesktopNav
            :menus="menus"
            :open-mega-id="openMegaId"
            :is-mega-menu-item="isMegaMenuItem"
            :mega-columns="megaColumns"
            :mega-column-groups="megaColumnGroups"
            :is-internal-link="isInternalLink"
            :is-active-menu="isActiveMenu"
            @open-mega="openMega"
            @close-mega="closeMega"
            @toggle-mega="toggleMega"
            @schedule-close-mega="scheduleCloseMega"
            @mega-focus-out="onMegaFocusOut"
          />
        </div>

        <div class="hv2-actions">
          <HeaderSearch />
          <a :href="pmbUrl" class="hv2-cta" target="_blank" rel="noopener">
            {{ ctaLabel }}
            <i class="las la-arrow-right" />
          </a>
          <QuickAccessToggle />
          <HeaderHamburgerBtn v-model="isMobileOpen" />
        </div>
      </div>
    </div>

    <HeaderMobileDrawer
      :is-open="isMobileOpen"
      :menus="menus"
      :site-logo="siteLogo"
      :site-name="siteName"
      :pmb-url="pmbUrl"
      @close="isMobileOpen = false"
    />
  </header>
</template>
