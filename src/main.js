import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import router from "@router";
import "./style.css";
import isBrowser from "@utils/isBrowser";

async function bootstrap() {
  // Mock só em DEV no navegador (fora do CEF do FiveM). Aguarda o patch de
  // fetch ficar ativo ANTES do mount/registerTheme.
  if (import.meta.env.DEV && isBrowser()) {
    await import("./mock/browser");
  }
  createApp(App).use(createPinia()).use(router).mount("#app");
}

bootstrap();
