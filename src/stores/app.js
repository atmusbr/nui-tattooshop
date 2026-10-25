import { defineStore } from "pinia";
import fetchNui from "@utils/fetchNui";

/**
 * Store principal do TattooShop (Pinia, id "app").
 *
 * - `shop` é o catálogo, indexado pela `list` de cada rota (head, torso, ...).
 * - `active` são as tatuagens aplicadas, indexadas por `item.name`.
 * - `components` mapeia o nome da ROTA -> { title (PT-BR), list (chave em shop) }.
 *
 * O tema (cores/grayscale/shadow) NÃO mora aqui — fica no `theme` ref
 * (@stores/theme), preenchido por `registerTheme` que escreve as CSS vars
 * direto no documentElement.
 */
export const useAppStore = defineStore("app", {
  state: () => ({
    display: false,
    cameraBlocked: false,
    grid: null,
    shop: {},
    active: {},
    components: {
      Head: { title: "Cabeça", list: "head" },
      Torso: { title: "Peitoral", list: "torso" },
      RightArm: { title: "Braço Direito", list: "rightarm" },
      LeftArm: { title: "Braço Esquerdo", list: "leftarm" },
      RightLeg: { title: "Perna Direita", list: "rightleg" },
      LeftLeg: { title: "Perna Esquerda", list: "leftleg" },
    },
  }),

  actions: {
    /**
     * Alterna uma parte em `active` (remove se presente, adiciona se ausente) e
     * notifica o client.
     * @param {number} id - índice 1-based do item.
     * @param {string} type - chave da lista (head, torso, ...).
     * @param {string} partName - nome da parte (chave em active).
     * @param {*} part - dado da parte.
     */
    update(id, type, partName, part) {
      if (!partName || !part) return;
      if (Object.prototype.hasOwnProperty.call(this.active, partName)) {
        delete this.active[partName];
      } else {
        this.active[partName] = part;
      }
      fetchNui("Update", { id, type });
    },
    clean() {
      fetchNui("Clean");
      this.active = {};
    },
    cancel() {
      fetchNui("Reset");
      this.display = false;
    },
    save() {
      fetchNui("Save");
      this.display = false;
    },
    rotate(direction) {
      if (!this.display || this.cameraBlocked) return;
      fetchNui("Rotate", { direction }).catch((error) => {
        console.error("Falha ao mover câmera", error);
      });
    },
    handsUp() {
      fetchNui("HandsUp");
    },
  },
});
