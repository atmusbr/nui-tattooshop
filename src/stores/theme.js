import { ref } from "vue";

/**
 * Estado reativo de tema. Preenchido por `registerTheme`:
 * - `grayscale` quando a cor principal é dessaturada;
 * - `shadow` (liga o fundo `bg-default` + os brilhos), vindo do server.
 */
export const theme = ref({});
