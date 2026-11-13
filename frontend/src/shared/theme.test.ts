import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { BAR_COLOR, initTheme } from './theme'

function setup() {
  // o jsdom não tem matchMedia: o sistema "pede" o tema claro
  window.matchMedia = ((query: string) => ({ matches: false, media: query })) as typeof window.matchMedia
  document.head.innerHTML = '<meta name="theme-color" content="#000000">'
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.removeAttribute('data-motion')
  document.documentElement.removeAttribute('data-palette')
  localStorage.clear()
}

const bar = () => document.querySelector('meta[name="theme-color"]')?.getAttribute('content')

describe('initTheme', () => {
  beforeEach(setup)
  afterEach(setup)

  it('aplica o tema escuro salvo e pinta a barra do navegador de tinta', () => {
    localStorage.setItem('casal.theme', 'dark')
    initTheme()
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
    expect(bar()).toBe(BAR_COLOR.dark)
  })

  it('aplica o tema claro salvo e pinta a barra de claro', () => {
    localStorage.setItem('casal.theme', 'light')
    initTheme()
    expect(document.documentElement.getAttribute('data-theme')).toBe('light')
    expect(bar()).toBe(BAR_COLOR.light)
  })

  it('apaga a paleta laranja antiga e o atributo que ela deixava', () => {
    localStorage.setItem('casal.palette', 'orange')
    document.documentElement.setAttribute('data-palette', 'orange')
    initTheme()
    expect(localStorage.getItem('casal.palette')).toBeNull()
    expect(document.documentElement.hasAttribute('data-palette')).toBe(false)
  })

  it('liga "menos movimento" quando o Perfil o salvou', () => {
    localStorage.setItem('casal.motion', 'reduced')
    initTheme()
    expect(document.documentElement.getAttribute('data-motion')).toBe('reduced')
  })

  it('sem preferência salva, não marca movimento reduzido', () => {
    initTheme()
    expect(document.documentElement.hasAttribute('data-motion')).toBe(false)
  })
})
