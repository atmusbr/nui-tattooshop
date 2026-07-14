<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import { useAppStore } from "@stores/app";
import { theme } from "@stores/theme";
import { bodyParts } from "@assets/bodyParts.js";

const props = defineProps({
  to: { type: String, required: true },
});

const emit = defineEmits(["click"]);

const route = useRoute();
const store = useAppStore();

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
    class="flex items-center gap-2 group"
    @click="emit('click')"
  >
    <div
      :class="[
        'size-10 min-w-10 rounded-md flex items-center justify-center transition-colors',
        isActive
          ? theme.grayscale
            ? 'bg-white text-from'
            : 'bg-main text-mainText'
          : theme.grayscale
            ? 'bg-from/50 text-white group-hover:bg-white group-hover:text-from'
            : 'bg-from/50 text-main group-hover:bg-main group-hover:text-mainText',
      ]"
    >
      <svg
        width="24"
        height="24"
        :viewBox="part.viewBox"
        class="size-6"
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
    </div>
    <p
      :class="[
        'drop-shadow-light transition-colors',
        { 'text-white/60 group-hover:text-white': !isActive },
      ]"
    >
      {{ store.components[to].title }}
    </p>
  </router-link>
</template>
