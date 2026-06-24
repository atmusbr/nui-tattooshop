<script setup>
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import { useAppStore } from "@stores/app";
import { theme } from "@stores/theme";

const route = useRoute();
const store = useAppStore();
const grid = ref(null);

onMounted(() => {
  store.grid = grid.value;
});
</script>

<template>
  <div class="h-full flex flex-col gap-6">
    <div class="h-10 flex items-start">
      <h1 class="font-extrabold text-2xl">
        {{ store.components[route.name].title }}
      </h1>
    </div>

    <div
      ref="grid"
      class="flex-1 grid grid-cols-5 auto-rows-min gap-2 overflow-hidden overflow-y-auto pr-1 scrollbar-hide"
    >
      <div
        v-for="(item, idx) in store.shop[store.components[route.name].list]"
        :key="idx"
        :class="[
          'rounded aspect-square flex items-center justify-center cursor-pointer',
          [
            store.active[item.name] && store.active[item.name] == item.part
              ? theme.grayscale
                ? 'bg-white text-black'
                : 'bg-main text-mainText'
              : 'transition-colors bg-from/40 ' +
                (theme.grayscale
                  ? 'hover:bg-white hover:text-black'
                  : 'hover:bg-main hover:text-mainText'),
          ],
        ]"
        @click="
          store.update(
            idx + 1,
            store.components[route.name].list,
            item.name,
            item.part,
          )
        "
      >
        {{ idx + 1 }}
      </div>
    </div>
  </div>
</template>
