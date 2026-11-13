import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { describe, expect, it } from 'vitest'

/*
 * Lê os valores de tokens.css e confere o contraste dos pares que a interface usa,
 * nos dois temas (WCAG AA: 4,5:1 para texto, 3:1 para componente). Se alguém mudar uma cor,
 * este teste diz qual par deixou de passar.
 */

// o Vitest roda na raiz do frontend; no ambiente jsdom, import.meta.url não é um caminho de arquivo
const SRC = join(process.cwd(), 'src')
const css = readFileSync(join(SRC, 'design-system/tokens/tokens.css'), 'utf8')

/** Variáveis `--c-*: #hex` de um bloco que começa em `selector {`. */
function block(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`)
  if (start < 0) throw new Error(`bloco não encontrado: ${selector}`)
  const body = css.slice(start, css.indexOf('}', start))
  const vars: Record<string, string> = {}
  for (const m of body.matchAll(/--c-([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\b/g)) vars[m[1]] = m[2]
  return vars
}

const themes = {
  claro: block(':root'),
  escuro: block(":root[data-theme='dark']"),
} as const

function channel(v: number): number {
  const s = v / 255
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}

function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16)
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255)
}

function ratio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** [texto ou componente, fundo]. */
const TEXT_PAIRS: [string, string][] = [
  ['ink', 'ground'],
  ['ink', 'surface'],
  ['ink', 'surface-2'],
  ['ink-soft', 'ground'],
  ['ink-soft', 'surface'],
  ['ink-soft', 'surface-2'],
  ['blue-text', 'ground'],
  ['blue-text', 'surface'],
  ['blue-text', 'surface-2'],
  // laranja como texto só aparece sobre o fundo e sobre tiles, nunca sobre surface-2
  ['orange-text', 'ground'],
  ['orange-text', 'surface'],
  ['on-orange', 'orange'],
  ['on-blue', 'blue'],
  ['on-inverse', 'inverse'],
  ['on-danger', 'danger'],
  ['danger', 'ground'],
  ['danger', 'surface'],
  // verde de confirmação só aparece sobre tiles
  ['ok', 'surface'],
]

const UI_PAIRS: [string, string][] = [
  ['focus', 'ground'],
  ['focus', 'surface'],
  ['orange', 'surface'], // o Check marcado fica sobre tiles
  ['ink-soft', 'surface'], // borda do Check vazio
]

describe.each(Object.entries(themes))('contraste, tema %s', (_name, vars) => {
  it.each(TEXT_PAIRS)('%s sobre %s passa de 4,5:1', (fg, bg) => {
    expect(vars[fg], `--c-${fg}`).toBeDefined()
    expect(vars[bg], `--c-${bg}`).toBeDefined()
    expect(ratio(vars[fg], vars[bg])).toBeGreaterThanOrEqual(4.5)
  })

  it.each(UI_PAIRS)('%s sobre %s passa de 3:1 (componente)', (fg, bg) => {
    expect(ratio(vars[fg], vars[bg])).toBeGreaterThanOrEqual(3)
  })
})

describe('escopo de tema (página de demonstração)', () => {
  it('o escopo claro repete os valores do tema claro', () => {
    expect(block("[data-theme-scope='light']")).toEqual(themes.claro)
  })

  it('o escopo escuro repete os valores do tema escuro', () => {
    expect(block("[data-theme-scope='dark']")).toEqual(themes.escuro)
  })
})

describe('literais de cor fora dos tokens', () => {
  /** Marca e tokens: lugares onde um #hex é o certo. */
  const PERMITIDOS = ['design-system/tokens/tokens.css', 'design-system/Logo/Logo.module.css', 'design-system/Logo/Mascot.module.css']
  /**
   * Dívida conhecida, a limpar nas entregas V1 a V3 da spec do novo visual.
   * O teste falha se um arquivo daqui ficar limpo (tire-o da lista) ou se um arquivo novo trouxer #hex.
   */
  const PENDENTES = [
    'features/auth/AuthPage.module.css',
    'features/admin/Admin.module.css',
    'features/reminders/ReminderLabel.module.css',
  ]

  function cssFiles(dir: string): string[] {
    return readdirSync(dir).flatMap((name) => {
      const path = join(dir, name)
      if (statSync(path).isDirectory()) return cssFiles(path)
      return path.endsWith('.css') ? [path] : []
    })
  }

  const comHex = cssFiles(SRC)
    .filter((file) => /#[0-9a-fA-F]{3,8}\b/.test(readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')))
    .map((file) => relative(SRC, file).split(sep).join('/'))

  it('só marca, tokens e a dívida listada têm #hex', () => {
    const inesperados = comHex.filter((f) => !PERMITIDOS.includes(f) && !PENDENTES.includes(f))
    expect(inesperados).toEqual([])
  })

  it('a lista de pendências não guarda arquivo que já ficou limpo', () => {
    expect(PENDENTES.filter((f) => !comHex.includes(f))).toEqual([])
  })
})
