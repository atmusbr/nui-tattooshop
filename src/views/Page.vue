<script setup>
import { ref, onMounted, watch } from "vue";
import { useRoute } from "vue-router";
import { useAppStore } from "@stores/app";
import { theme } from "@stores/theme";
import BodyPartIcon from "@components/BodyPartIcon.vue";

const route = useRoute();
const store = useAppStore();
const grid = ref(null);
const failedImages = ref(new Set());

const imageFor = (item, index) => {
  const source = item?.images ?? item?.image ?? item?.Image;
  if (Array.isArray(source)) return source[0] || null;
  if (typeof source === "string") return source;
  if (source && typeof source === "object") {
    return (
      source[item?.part] ??
      source[item?.name] ??
      source[index + 1] ??
      source[String(index + 1)] ??
      null
    );
  }

  const list = store.components[route.name].list;
  const imageBase =
    item?.imageBase ??
    store.shop?.imageBase?.[list] ??
    store.shop?.[`${list}ImageBase`];
  if (imageBase) {
    const file = item?.imageName ?? item?.name ?? index + 1;
    return `${String(imageBase).replace(/\/$/, "")}/${file}.webp`;
  }
  return null;
};

const isImageAvailable = (url) => url && !failedImages.value.has(url);

const markImageFailed = (url) => {
  if (!url) return;
  const next = new Set(failedImages.value);
  next.add(url);
  failedImages.value = next;
};

watch(
  () => route.name,
  () => (failedImages.value = new Set()),
);

onMounted(() => {
  store.grid = grid.value;
});
</script>

<template>
  <div class="h-full min-h-0 flex flex-col gap-5">
    <header class="shrink-0 flex items-end justify-between gap-4">
      <div>
        <p class="text-sm text-white/50">Categoria</p>
        <h1 class="text-2xl font-extrabold drop-shadow-light">
          {{ store.components[route.name].title }}
        </h1>
      </div>
      <p class="text-sm text-white/50">
        {{ store.shop[store.components[route.name].list]?.length ?? 0 }} tatuagens
      </p>
    </header>

    <div
      ref="grid"
      :class="[
        'min-h-0 flex-1 grid grid-cols-4 auto-rows-max gap-2 overflow-y-auto pr-2',
        theme.grayscale ? 'scrollbar-custom-grayscale' : 'scrollbar-custom',
      ]"
    >
      <button
        v-for="(item, idx) in store.shop[store.components[route.name].list]"
        :key="idx"
        :aria-label="`Tatuagem ${idx + 1}`"
        :class="[
          'group relative aspect-square overflow-hidden rounded-md border bg-from/60 transition-all',
          [
            store.active[item.name] && store.active[item.name] == item.part
              ? theme.grayscale
                ? 'border-white ring-2 ring-white'
                : 'border-main ring-2 ring-main'
              : 'border-white/10 hover:border-white/40',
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
        <img
          v-if="isImageAvailable(imageFor(item, idx))"
          :src="imageFor(item, idx)"
          :alt="`Tatuagem ${idx + 1}`"
          class="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
          @error="markImageFailed(imageFor(item, idx))"
        />
        <div
          v-else
          class="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-white/5 to-from/80"
        >
          <BodyPartIcon
            :part="route.name"
            :class="[
              'size-10 opacity-30',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
          />
        </div>
        <div
          class="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/90 to-transparent"
        />
        <span
          class="absolute bottom-1.5 right-2 text-sm font-semibold drop-shadow-light"
        >
          {{ idx + 1 }}
        </span>
        <span
          v-if="store.active[item.name] && store.active[item.name] == item.part"
          :class="[
            'absolute left-1.5 top-1.5 size-5 rounded-full flex items-center justify-center text-xs font-bold',
            theme.grayscale
              ? 'bg-white text-from'
              : 'bg-main text-mainText',
          ]"
        >
          ✓
        </span>
      </button>
    </div>

    <button
      class="h-12 shrink-0 rounded-md border border-white/10 bg-from/60 text-white/60 transition-colors hover:border-white/30 hover:text-white"
      @click="store.clean"
    >
      Limpar todas as tatuagens
    </button>
  </div>
</template>
