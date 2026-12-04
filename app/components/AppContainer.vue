<script setup lang="ts">
withDefaults(
  defineProps<{
    size?: 'default' | 'wide' | 'text' | 'read' | 'narrow'
    as?: string
  }>(),
  { size: 'default', as: 'div' }
)
</script>

<template>
  <component
    :is="as"
    :class="['umpku-container', size !== 'default' && `umpku-container--${size}`]"
  >
    <slot />
  </component>
</template>
