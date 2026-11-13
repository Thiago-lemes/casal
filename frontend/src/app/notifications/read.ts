const LIMIT = 200
const key = (userId: string) => `casal.notif.read.${userId}`

/** Ids de aviso já lidos por esta pessoa, neste aparelho (Fase A: não vai para o servidor). */
export function readIds(userId: string): string[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(key(userId)) ?? '[]')
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

/** Junta os novos ids e guarda só os últimos 200. */
export function writeRead(userId: string, current: string[], add: string[]): string[] {
  const next = [...current.filter((id) => !add.includes(id)), ...add].slice(-LIMIT)
  try {
    localStorage.setItem(key(userId), JSON.stringify(next))
  } catch {
    /* sem armazenamento: vale só nesta sessão */
  }
  return next
}
