/**
 * `true` quando rodando num navegador comum (dev), `false` dentro do CEF do
 * FiveM (onde existe `window.invokeNative`). Usado para ligar o mock só fora do
 * jogo.
 */
export default function isBrowser() {
  return typeof window !== "undefined" && !window.invokeNative;
}
