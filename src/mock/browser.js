/**
 * Mock de ambiente NUI (FiveM) para rodar o TattooShop no navegador durante o
 * dev.
 *
 * Fora do jogo não existe `GetParentResourceName`, o `fetch` para
 * `https://<resource>/<callback>` não resolve, e o client nunca dispara o
 * `SendNUIMessage`. Este módulo simula tudo isso. Todo o corpo fica atrás de
 * `import.meta.env.DEV && isBrowser()`, então em produção (`vite build`) vira
 * código morto e some do bundle, e dentro do CEF do FiveM não ativa.
 */
import isBrowser from "@utils/isBrowser";

if (import.meta.env.DEV && isBrowser()) {
  const THEME_URL = "https://cdn.atmus.dev.br/theme.json";
  const BACKGROUND_URL = "https://cdn.atmus.dev.br/background-customize.jpg";
  const FAVICON_URL = "https://cdn.atmus.dev.br/favicon.png";

  // 1) Stub do resource name (usado por fetchNui).
  if (typeof window.GetParentResourceName !== "function") {
    window.GetParentResourceName = () => "tattooshop";
  }

  // ---- catálogo fake ----
  // shop[listKey] = array de itens; cada item tem { name, part, id, type }.
  // O Page lê store.shop[components[route.name].list] e usa item.name / item.part
  // (active é indexado por item.name; active[name] === part marca como aplicado).
  const createMockThumbnail = (code, index) => {
    const hue = (index * 19 + code.length * 31) % 360;
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 150">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop stop-color="hsl(${hue} 22% 42%)"/>
            <stop offset="1" stop-color="hsl(${hue} 28% 16%)"/>
          </linearGradient>
        </defs>
        <rect width="120" height="150" fill="url(#bg)"/>
        <circle cx="60" cy="48" r="23" fill="rgba(255,255,255,.22)"/>
        <path d="M21 142c3-39 17-61 39-61s36 22 39 61" fill="rgba(255,255,255,.18)"/>
        <path d="M25 25h70" stroke="rgba(255,255,255,.14)" stroke-width="2"/>
      </svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  };

  const makeItems = (listKey, count) =>
    Array.from({ length: count }, (_, i) => ({
      id: i + 1,
      type: listKey,
      name: `${listKey}_${i + 1}`,
      part: `${listKey}_part_${i + 1}`,
      images: createMockThumbnail(listKey, i + 1),
    }));

  const mockShop = {
    head: makeItems("head", 23),
    torso: makeItems("torso", 31),
    rightarm: makeItems("rightarm", 18),
    leftarm: makeItems("leftarm", 18),
    rightleg: makeItems("rightleg", 14),
    leftleg: makeItems("leftleg", 14),
  };

  // Tema plausível devolvido pela action "Theme" (cores em hex; from/to e os
  // *Hover são DERIVADOS no registerTheme).
  const mockTheme = {
    shadow: true,
    main: "#7826ff",
    mainText: "#ffffff",
    accept: { letter: "#ffffff", background: "#2cc14a" },
    reject: { letter: "#ffffff", background: "#e23c3c" },
    scripts: {},
  };

  // 2) Intercepta as chamadas NUI (https://(tattooshop|vrp|nui-fallback)/<action>).
  const realFetch = window.fetch.bind(window);
  let themeCache = null;

  const getTheme = async () => {
    if (themeCache) return themeCache;
    try {
      const res = await realFetch(THEME_URL);
      themeCache = await res.json();
    } catch (err) {
      console.warn("[mock] falha ao buscar theme.json, usando defaults", err);
      themeCache = {};
    }
    return themeCache;
  };

  const callbacks = {
    Theme: () => getTheme(),
    Update: (body) => {
      console.log("[mock] Update", body);
      return {};
    },
    Clean: () => {
      console.log("[mock] Clean");
      return {};
    },
    Reset: () => {
      console.log("[mock] Reset");
      return {};
    },
    Save: () => {
      console.log("[mock] Save");
      return {};
    },
    Rotate: (body) => {
      console.log("[mock] Rotate", body);
      return {};
    },
    HandsUp: () => {
      console.log("[mock] HandsUp");
      return {};
    },
  };

  window.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : (input?.url ?? "");
    const match = /^https?:\/\/(?:tattooshop|vrp|nui-fallback)\/(.+)$/.exec(
      url,
    );
    if (!match) return realFetch(input, init);

    const action = match[1];
    let body = {};
    try {
      if (init?.body) body = JSON.parse(init.body);
    } catch {
      /* corpo não-JSON, ignora */
    }
    const handler = callbacks[action];
    const data = handler ? await handler(body) : {};
    return new Response(JSON.stringify(data ?? {}), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  // 3) Favicon + fundo (simula a cena do jogo atrás da NUI transparente).
  const applyAssets = () => {
    let icon = document.querySelector("link[rel~='icon']");
    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "icon";
      document.head.appendChild(icon);
    }
    icon.href = FAVICON_URL;

    const s = document.body.style;
    s.backgroundImage = `url("${BACKGROUND_URL}")`;
    s.backgroundSize = "cover";
    s.backgroundPosition = "center";
    s.backgroundRepeat = "no-repeat";
  };
  if (document.body) applyAssets();
  else document.addEventListener("DOMContentLoaded", applyAssets);

  // 4) Helpers de console (window.nui) + seed da UI.
  const send = (Action, Payload) =>
    window.postMessage({ Action, Payload }, "*");

  window.nui = {
    send,
    open: () => send("Open", [mockShop, {}]),
    shop: mockShop,
    theme: mockTheme,
  };

  const seed = () => {
    // Mesmo evento que o client mandaria: Payload = [shop, active].
    send("Open", [mockShop, {}]);

    console.log(
      [
        "%c[mock] Helpers de teste (window.nui):",
        "  nui.open()                              // reabre a NUI com o shop fake",
        "  nui.send('Open', [nui.shop, {}])        // abre com active customizado",
        "  nui.shop                                // catálogo fake (head/torso/...)",
        "  nui.theme                               // tema fake (hex)",
      ].join("\n"),
      "font-weight:bold",
    );
  };

  // Espera o mount/listeners (useNuiEvent registra no onMounted).
  setTimeout(seed, 50);
}
