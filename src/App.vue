<script setup>
import { onMounted } from "vue";
import { useAppStore } from "@stores/app";
import { theme } from "@stores/theme";
import registerTheme from "@utils/registerTheme";
import { useNuiEvent } from "@composables/useNuiEvent";
import { useKeyboard } from "@composables/useKeyboard";
import KeyHint from "@components/KeyHint.vue";
import BodyButton from "@components/BodyButton.vue";
import BgIcon from "@components/BgIcon.vue";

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
    main: { rgb: true, fromTo: true, grayscaleCheck: true, default: "#7826ff" },
    mainText: { rgb: true, default: "#ffffff" },
    "accept-letter": { rgb: true, default: "#ffffff" },
    "accept-background": { rgb: true, hover: true, default: "#2cc14a" },
    "reject-letter": { rgb: true, default: "#ffffff" },
    "reject-background": { rgb: true, hover: true, default: "#e23c3c" },
    shadow: { variable: "shadow", default: true },
  });
});
</script>

<template>
  <Transition name="fade">
    <div
      v-if="store.display"
      :class="['flex items-center h-full p-16', { 'bg-default': theme.shadow }]"
    >
      <!-- 4 absolute background shapes (only when shadow) -->
      <div
        v-if="theme.shadow"
        class="absolute top-0 left-0 w-full h-full z-0 opacity-50 pointer-events-none"
      >
        <BgIcon
          :class="[
            'absolute -top-[25rem] -left-[17.5rem] w-[50rem] h-[50rem] opacity-5',
            [theme.grayscale ? 'text-white' : 'text-main'],
          ]"
        />
        <div
          :class="[
            'absolute -top-[34.5rem] -left-[30rem] w-[60rem] h-[60rem] opacity-40',
            [
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ],
          ]"
        ></div>
        <BgIcon
          :class="[
            'absolute -top-[29.5rem] -left-[25rem] w-[50rem] h-[50rem]',
            [theme.grayscale ? 'text-white opacity-50' : 'text-main'],
          ]"
        />
        <div
          :class="[
            'absolute -top-[17.5rem] -left-[15.5rem] w-[60rem] h-[60rem] opacity-20',
            [
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ],
          ]"
        ></div>
      </div>

      <!-- W A S D X badge column + ROTACIONAR label -->
      <div
        class="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1"
      >
        <div class="flex items-center gap-2">
          <KeyHint>W</KeyHint>
          <KeyHint>A</KeyHint>
          <KeyHint>S</KeyHint>
          <KeyHint>D</KeyHint>
          <KeyHint>X</KeyHint>
        </div>
        <p class="drop-shadow-light text-sm tracking-[0.2em]">ROTACIONAR</p>
      </div>

      <!-- body silhouette + router-view + action buttons -->
      <div class="relative flex flex-col gap-6">
        <div class="flex items-stretch gap-10">
          <!-- body zone buttons -->
          <div class="flex flex-col gap-6">
            <div class="h-10"></div>
            <BodyButton to="Head" @click="resetScroll" />
            <BodyButton to="Torso" @click="resetScroll" />
            <BodyButton to="RightArm" @click="resetScroll" />
            <BodyButton to="LeftArm" @click="resetScroll" />
            <BodyButton to="RightLeg" @click="resetScroll" />
            <BodyButton to="LeftLeg" @click="resetScroll" />
          </div>
          <!-- page (current zone's tattoo grid) -->
          <div class="w-80 h-[35.5rem] overflow-hidden">
            <router-view />
          </div>
        </div>

        <!-- clean button -->
        <div class="flex items-stretch h-14 gap-6">
          <button
            :class="[
              'flex-1 flex items-center justify-center font-medium relative rounded transition-colors tracking-widest bg-from/40',
              [
                theme.grayscale
                  ? 'text-white hover:bg-white hover:text-black'
                  : 'hover:bg-main hover:text-mainText',
              ],
            ]"
            @click="store.clean"
          >
            Limpar todas as tatuagens
          </button>
        </div>

        <!-- cancel / save buttons -->
        <div class="flex items-stretch h-14 gap-6">
          <button
            class="flex-1 flex items-center justify-center font-medium relative rounded transition-colors tracking-widest text-reject-letter bg-reject-background hover:bg-reject-background-hover"
            @click="store.cancel"
          >
            Cancelar
          </button>
          <button
            class="flex-1 flex items-center justify-center font-medium relative rounded transition-colors tracking-widest text-accept-letter bg-accept-background hover:bg-accept-background-hover"
            @click="store.save"
          >
            Salvar
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>
