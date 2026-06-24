<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import { theme } from "@stores/theme";
import { bodyParts } from "@assets/bodyParts.js";

const props = defineProps({
  to: { type: String, required: true },
});

const emit = defineEmits(["click"]);

const route = useRoute();

const part = computed(() => bodyParts[props.to]);
const isActive = computed(() => route.name == props.to);
// active route shows the filled icon, otherwise the outline
const nodes = computed(() =>
  isActive.value ? part.value.fill : part.value.line,
);
</script>

<template>
  <router-link
    :to="{ name: to }"
    :class="[
      'w-16 h-16 min-w-16 min-h-16 rounded flex items-center justify-center',
      [
        isActive
          ? theme.grayscale
            ? 'bg-white text-black'
            : 'bg-main text-mainText'
          : theme.grayscale
            ? 'bg-from/40 text-white transition-colors hover:bg-white hover:text-black'
            : 'bg-from/40 text-main transition-colors hover:bg-main hover:text-mainText',
      ],
    ]"
    @click="emit('click')"
  >
    <svg
      width="24"
      height="24"
      :viewBox="part.viewBox"
      class="w-9 h-9"
      :fill="isActive ? 'currentColor' : 'none'"
      :stroke="isActive ? undefined : 'currentColor'"
      :stroke-width="isActive ? undefined : '1'"
      :stroke-linecap="isActive ? undefined : 'round'"
      :stroke-linejoin="isActive ? undefined : 'round'"
    >
      <template v-for="(node, i) in nodes" :key="i">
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
  </router-link>
</template>
