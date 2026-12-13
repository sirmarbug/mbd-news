<script setup>
import Icon from './Icon.vue';
defineProps({ to: { type: String, required: true }, label: { type: String, required: true } });
</script>

<template>
  <router-link :to="to" class="pill" style="align-self: flex-start; padding: 0 16px 0 10px">
    <Icon name="back" />{{ label }}
  </router-link>
</template>
