/**
 * Quantos avisos novos o sino mostra. V2: sem fonte de dados (0). Só em desenvolvimento dá para
 * simular com `?bell=3` na URL. A V4 troca isto pela Fase A (avisos derivados no cliente).
 */
export function useBellCount(): number {
  if (!import.meta.env.DEV) return 0
  const n = Number(new URLSearchParams(window.location.search).get('bell'))
  return Number.isInteger(n) && n > 0 ? n : 0
}
