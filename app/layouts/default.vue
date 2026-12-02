<script setup lang="ts">
import AppHeader from '~/components/header/AppHeader.vue'
import AppHeaderV2 from '~/components/header-v2/AppHeaderV2.vue'

const config = useRuntimeConfig()
const useHeaderV2 = computed(() => String(config.public.headerVariant || 'v2') === 'v2')
</script>

<template>
  <div>
    <AppHeaderV2 v-if="useHeaderV2" />
    <AppHeader v-else />
    <main>
      <slot />
    </main>
    <AppFooter />
    <QuickAccessSidebar />
    <QuickAccessOverlay />
    <FloatingBtnContainer />
    <ClientOnly>
      <AccessibilityWidget />
    </ClientOnly>
  </div>
</template>
