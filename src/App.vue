<script setup>
import { onMounted } from "vue";
import { useAppStore } from "@stores/app";
import { theme } from "@stores/theme";
import registerTheme from "@utils/registerTheme";
import { useNuiEvent } from "@composables/useNuiEvent";
import { useKeyboard } from "@composables/useKeyboard";
import BodyButton from "@components/BodyButton.vue";
import Scribble from "@components/Scribble.vue";

const store = useAppStore();

// reset grid scroll on body-zone change (passed as click handler to each BodyButton)
const resetScroll = () => {
  if (store.grid) store.grid.scrollTop = 0;
};

// ---- NUI: abertura ({ Action:"Open", Payload:[shop, active] }) ----
useNuiEvent("Open", (payload) => {
  const [shop, active] = payload ?? [];
  store.shop = shop ?? {};
  store.active = active ?? {};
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
useKeyboard("Escape", () => {
  if (store.display) store.cancel();
});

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
          <div
            :class="[
              'absolute -top-[34.5rem] -left-[30rem] w-[60rem] h-[60rem] opacity-40',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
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
          <Scribble
            :class="[
              'absolute -bottom-[14.5rem] -right-[12rem] w-[50rem] h-[50rem] opacity-5',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
          />
          <div
            :class="[
              'absolute -bottom-[15rem] -right-[8.25rem] w-[46rem] h-[45rem] opacity-40',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          />
          <Scribble
            :class="[
              'absolute -bottom-[12.5rem] -right-[5.75rem] w-[36rem] h-[35rem]',
              theme.grayscale ? 'text-white opacity-50' : 'text-main',
            ]"
          />
          <div
            :class="[
              'absolute -bottom-[20.5rem] -right-[17.5rem] w-[60rem] h-[60rem] opacity-20',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          />
        </div>
      </div>
    </Transition>

    <Transition name="fade-down">
      <div
        v-if="store.display"
        :class="[
          'absolute bottom-10 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4',
          { 'pointer-events-none opacity-50': store.loading },
        ]"
      >
        <button
          class="w-40 rounded-md p-4 transition-colors font-medium text-reject-letter bg-reject-background hover:bg-reject-backgroundHover"
          @click="store.cancel"
        >
          Cancelar
        </button>
        <button
          class="w-40 rounded-md p-4 transition-colors font-medium text-accept-letter bg-accept-background hover:bg-accept-backgroundHover"
          @click="store.save"
        >
          Salvar
        </button>
      </div>
    </Transition>

    <Transition name="fade-left">
      <div
        v-if="store.display"
        :class="[
          'absolute top-1/2 -translate-y-1/2 left-16 py-16 z-50 w-96 flex flex-col items-start gap-6',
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

    <Transition name="fade-right">
      <div
        v-if="store.display"
        :class="[
          'absolute top-1/2 -translate-y-1/2 right-16 py-16 z-50 w-[28rem] h-full',
          { 'pointer-events-none': store.loading },
        ]"
      >
        <div class="h-full relative">
          <router-view v-slot="{ Component }">
            <Transition name="fade-right">
              <component
                :is="Component"
                :key="$route.name"
                class="absolute top-1/2 -translate-y-1/2 left-0 w-full h-full max-h-full overflow-hidden pr-4"
              />
            </Transition>
          </router-view>
        </div>
      </div>
    </Transition>

    <Transition name="fade-down">
      <div
        v-if="store.display"
        class="absolute bottom-10 left-16 flex flex-col items-start gap-3"
      >
        <div
          class="px-2 flex items-center gap-6 font-extrabold drop-shadow-light"
        >
          <span>W</span>
          <span>A</span>
          <span>S</span>
          <span>D</span>
          <span>X</span>
        </div>
        <p class="drop-shadow-light text-sm tracking-[0.15em]">
          ROTACIONAR · MÃOS AO ALTO
        </p>
      </div>
    </Transition>
  </div>
</template>
