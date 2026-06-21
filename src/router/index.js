import { createRouter, createWebHashHistory } from "vue-router";

import Page from "@views/Page.vue";

/**
 * As 6 zonas do corpo renderizam todas a mesma view (Page). O nome da rota é a
 * chave em `store.components` (que dá title + list). Ordem/paths iguais ao
 * bundle original.
 */
const routes = [
  { path: "/", name: "Head", component: Page },
  { path: "/Torso", name: "Torso", component: Page },
  { path: "/LeftArm", name: "LeftArm", component: Page },
  { path: "/RightArm", name: "RightArm", component: Page },
  { path: "/LeftLeg", name: "LeftLeg", component: Page },
  { path: "/RightLeg", name: "RightLeg", component: Page },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

export default router;
