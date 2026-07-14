<script setup>
import { computed } from "vue";
import { bodyParts } from "@assets/bodyParts.js";

const props = defineProps({
  part: { type: String, required: true },
});

const icon = computed(() => bodyParts[props.part]);
</script>

<template>
  <svg
    v-if="icon"
    width="24"
    height="24"
    :viewBox="icon.viewBox"
    fill="currentColor"
  >
    <template v-for="(node, index) in icon.fill" :key="index">
      <path v-if="node.type === 'path'" :d="node.d" />
      <rect
        v-else-if="node.type === 'rect'"
        :x="node.x"
        :y="node.y"
        :width="node.width"
        :height="node.height"
        :rx="node.rx"
        :ry="node.ry"
      />
    </template>
  </svg>
</template>
