<script setup lang="ts">
const facebook = 'https://web.facebook.com/umpkusurakarta'
const instagram = 'https://www.instagram.com/umpkusurakarta/'
const youtube = 'https://www.youtube.com/@UMPKUSurakarta'
</script>

<template>
  <div class="hv2-social">
    <a
      :href="facebook"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Facebook"
    >
      <i class="lab la-facebook-f" />
    </a>
    <a
      :href="instagram"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Instagram"
    >
      <i class="lab la-instagram" />
    </a>
    <a
      :href="youtube"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="YouTube"
    >
      <i class="lab la-youtube" />
    </a>
  </div>
</template>
