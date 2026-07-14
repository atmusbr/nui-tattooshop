<script setup>
import { nextTick, onMounted, watch } from "vue";
import { useRoute } from "vue-router";
import { useAppStore } from "@stores/app";
import { theme } from "@stores/theme";
import registerTheme from "@utils/registerTheme";
import { useNuiEvent } from "@composables/useNuiEvent";
import { useKeyboard } from "@composables/useKeyboard";
import BodyButton from "@components/BodyButton.vue";
import KeyCap from "@components/KeyCap.vue";
import Scribble from "@components/Scribble.vue";

const store = useAppStore();
const route = useRoute();

const currentItems = () => {
  const component = store.components[route.name];
  return component ? store.shop[component.list] ?? [] : [];
};

const revealFocusedModel = () => {
  nextTick(() => {
    store.grid
      ?.querySelector(`[data-model-index="${store.focusedIndex}"]`)
      ?.scrollIntoView({ block: "nearest" });
  });
};

const moveModelFocus = (offset) => {
  if (!store.display) return;
  const items = currentItems();
  if (!items.length) return;
  store.focusedIndex = Math.min(
    Math.max(store.focusedIndex + offset, 0),
    items.length - 1,
  );
  revealFocusedModel();
};

const toggleFocusedModel = (event) => {
  if (!store.display || event.repeat) return;
  event.preventDefault();
  const component = store.components[route.name];
  const item = currentItems()[store.focusedIndex];
  if (!component || !item) return;
  store.update(store.focusedIndex + 1, component.list, item.name, item.part);
};

// reset grid scroll on body-zone change (passed as click handler to each BodyButton)
const resetScroll = () => {
  store.focusedIndex = 0;
  if (store.grid) store.grid.scrollTop = 0;
};

// ---- NUI: abertura ({ Action:"Open", Payload:[shop, active] }) ----
useNuiEvent("Open", (payload) => {
  const [shop, active] = payload ?? [];
  store.shop = shop ?? {};
  store.active = active ?? {};
  store.focusedIndex = 0;
  store.display = true;
});

// ---- teclado: rotacionar (W/A/S/D), mãos pra cima (X), fechar (Esc) ----
useKeyboard("w", () => {
  if (store.display) store.rotate("Top");
});
useKeyboard("a", () => {
  if (store.display) store.rotate("Left");
});
useKeyboard("s", () => {
  if (store.display) store.rotate("Bottom");
});
useKeyboard("d", () => {
  if (store.display) store.rotate("Right");
});
useKeyboard("x", () => {
  if (store.display) store.handsUp();
});
useKeyboard("arrowleft", (event) => {
  if (!store.display) return;
  event.preventDefault();
  moveModelFocus(-1);
});
useKeyboard("arrowright", (event) => {
  if (!store.display) return;
  event.preventDefault();
  moveModelFocus(1);
});
useKeyboard("arrowup", (event) => {
  if (!store.display) return;
  event.preventDefault();
  moveModelFocus(-4);
});
useKeyboard("arrowdown", (event) => {
  if (!store.display) return;
  event.preventDefault();
  moveModelFocus(4);
});
useKeyboard(" ", toggleFocusedModel);
useKeyboard("Escape", () => {
  if (store.display) store.cancel();
});

watch(
  () => route.name,
  () => {
    store.focusedIndex = 0;
    revealFocusedModel();
  },
);

onMounted(() => {
  registerTheme({
    main: {
      rgb: true,
      fromTo: true,
      hover: true,
      grayscaleCheck: true,
      default: "#5865f2",
    },
    mainText: { rgb: true, default: "#ffffff" },
    shadow: { variable: "shadow", default: true },
    "accept-letter": { rgb: true, default: "#dcffe9" },
    "accept-background": { rgb: true, hover: true, default: "#3fa466" },
    "reject-letter": { rgb: true, default: "#ffe8e8" },
    "reject-background": { rgb: true, hover: true, default: "#ad4443" },
  });
});
</script>

<template>
  <div class="size-full flex items-center justify-center">
    <Transition name="fade">
      <div
        v-if="store.display && theme.shadow"
        class="absolute z-0 top-0 left-0 size-full bg-default pointer-events-none"
      >
        <div class="opacity-50">
          <Scribble
            :class="[
              'absolute -top-[25rem] -left-[17.5rem] w-[50rem] h-[50rem] opacity-5',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
          />
          <div
            :class="[
              'absolute -top-[34.5rem] -left-[30rem] w-[60rem] h-[60rem] opacity-40',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          />
          <Scribble
            :class="[
              'absolute -top-[29.5rem] -left-[25rem] w-[50rem] h-[50rem]',
              theme.grayscale ? 'text-white opacity-50' : 'text-main',
            ]"
          />
          <div
            :class="[
              'absolute -top-[17.5rem] -left-[15.5rem] w-[60rem] h-[60rem] opacity-20',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          />
        </div>
      </div>
    </Transition>

    <Transition name="fade-left">
      <div
        v-if="store.display"
        :class="[
          'absolute top-1/2 -translate-y-1/2 left-16 z-50 w-12 flex flex-col items-center gap-4',
          { 'pointer-events-none': store.loading },
        ]"
      >
        <BodyButton to="Head" @click="resetScroll" />
        <BodyButton to="Torso" @click="resetScroll" />
        <BodyButton to="RightArm" @click="resetScroll" />
        <BodyButton to="LeftArm" @click="resetScroll" />
        <BodyButton to="RightLeg" @click="resetScroll" />
        <BodyButton to="LeftLeg" @click="resetScroll" />
      </div>
    </Transition>

    <Transition name="fade-left">
      <div
        v-if="store.display"
        :class="[
          'absolute top-1/2 -translate-y-1/2 left-[8.5rem] pt-16 pb-10 z-50 w-[28rem] h-full flex flex-col',
          { 'pointer-events-none': store.loading },
        ]"
      >
        <div class="min-h-0 flex-1 relative overflow-hidden">
          <router-view v-slot="{ Component }">
            <Transition name="catalog-fade-left">
              <component
                :is="Component"
                :key="$route.name"
                class="absolute top-1/2 -translate-y-1/2 left-0 w-full h-full max-h-full overflow-hidden pr-4"
              />
            </Transition>
          </router-view>
        </div>

        <div
          :class="[
            'shrink-0 pt-4 pr-4 flex flex-col gap-3',
            { 'opacity-50': store.loading },
          ]"
        >
          <button
            class="h-12 shrink-0 rounded-md border border-white/10 bg-from/60 text-white/60 transition-colors hover:border-white/30 hover:text-white"
            @click="store.clean"
          >
            Limpar todas as tatuagens
          </button>
          <div class="flex items-stretch gap-3">
            <button
              class="flex-1 rounded-md p-4 transition-colors font-medium text-reject-letter bg-reject-background hover:bg-reject-backgroundHover"
              @click="store.cancel"
            >
              Cancelar
            </button>
            <button
              class="flex-1 rounded-md p-4 transition-colors font-medium text-accept-letter bg-accept-background hover:bg-accept-backgroundHover"
              @click="store.save"
            >
              Salvar
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <Transition name="fade-down">
      <div
        v-if="store.display"
        class="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3"
      >
        <div class="px-2 flex items-center gap-2 drop-shadow-light">
          <KeyCap>W</KeyCap>
          <KeyCap>A</KeyCap>
          <KeyCap>S</KeyCap>
          <KeyCap>D</KeyCap>
          <KeyCap>X</KeyCap>
        </div>
        <p class="drop-shadow-light text-sm tracking-[0.15em]">
          ROTACIONAR · MÃOS AO ALTO
        </p>
      </div>
    </Transition>
  </div>
</template>
