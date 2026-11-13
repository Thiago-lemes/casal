import { useCallback, useEffect, useState } from 'react'

export type ThemeChoice = 'system' | 'light' | 'dark'

const KEY = 'casal.theme'
const MOTION_KEY = 'casal.motion'
/** A paleta laranja opcional foi removida: o valor antigo é apagado na primeira abertura. */
const OLD_PALETTE_KEY = 'casal.palette'

/** Cor da barra do navegador em cada tema (o mesmo valor de --c-ground). */
export const BAR_COLOR = { light: '#EEF1F8', dark: '#0B1230' } as const

function read(): ThemeChoice {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'light' || v === 'dark' ? v : 'system'
  } catch {
    return 'system'
  }
}

/** A barra do navegador acompanha o tema efetivo. */
function applyBarColor() {
  const root = document.documentElement
  const theme = root.getAttribute('data-theme')
  const dark = theme === 'dark' || (theme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? BAR_COLOR.dark : BAR_COLOR.light)
}

function apply(choice: ThemeChoice) {
  const root = document.documentElement
  if (choice === 'system') root.removeAttribute('data-theme')
  else root.setAttribute('data-theme', choice)
  applyBarColor()
}

function readMotion(): boolean {
  try {
    return localStorage.getItem(MOTION_KEY) === 'reduced'
  } catch {
    return false
  }
}

/** "Menos movimento": a mesma regra do prefers-reduced-motion, escolhida no Perfil. */
function applyMotion(reduced: boolean) {
  const root = document.documentElement
  if (reduced) root.setAttribute('data-motion', 'reduced')
  else root.removeAttribute('data-motion')
}

/** Aplica o tema e a preferência de movimento salvos antes do primeiro desenho, para não piscar. */
export function initTheme() {
  try {
    localStorage.removeItem(OLD_PALETTE_KEY)
  } catch {
    /* sem armazenamento: nada a limpar */
  }
  document.documentElement.removeAttribute('data-palette')
  apply(read())
  applyMotion(readMotion())
}

export function useTheme() {
  const [choice, setChoice] = useState<ThemeChoice>(read)

  useEffect(() => apply(choice), [choice])

  const update = useCallback((next: ThemeChoice) => {
    try {
      if (next === 'system') localStorage.removeItem(KEY)
      else localStorage.setItem(KEY, next)
    } catch {
      /* sem armazenamento: vale só nesta sessão */
    }
    setChoice(next)
  }, [])

  return [choice, update] as const
}

/** Chave "Menos movimento" do Perfil. Devolve se está ligada e como mudar. */
export function useReducedMotion() {
  const [reduced, setReduced] = useState<boolean>(readMotion)

  useEffect(() => applyMotion(reduced), [reduced])

  const update = useCallback((next: boolean) => {
    try {
      if (next) localStorage.setItem(MOTION_KEY, 'reduced')
      else localStorage.removeItem(MOTION_KEY)
    } catch {
      /* sem armazenamento: vale só nesta sessão */
    }
    setReduced(next)
  }, [])

  return [reduced, update] as const
}
