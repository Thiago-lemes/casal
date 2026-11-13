import type { Bill } from '@/features/finance/api'
import type { Goal } from '@/features/goals/api'
import type { Reminder } from '@/features/reminders/api'
import { isPending } from '@/features/reminders/api'
import type { Task } from '@/features/tasks/api'

export type NoticeKind =
  | 'reminderFromPartner'
  | 'reminderOverdue'
  | 'taskAssigned'
  | 'taskDeclined'
  | 'billDueToday'
  | 'billDueTomorrow'
  | 'billLate'
  | 'goalMarked'

export type Notice = {
  /** `tipo:id:versão`: muda de versão quando o item muda, e o aviso volta a ser novo */
  id: string
  kind: NoticeKind
  /** texto a traduzir: `notifications.kind.<kind>` com estes parâmetros */
  params: { name?: string; title: string }
  /** de quem veio: o parceiro (avatar laranja) ou o sistema (ícone) */
  actor: 'partner' | 'system'
  at: string
  to: string
}

export type NoticeInput = {
  me: { id: string }
  partner?: { id: string; name: string }
  /** dia de hoje no fuso da pessoa, `AAAA-MM-DD` */
  today: string
  now?: Date
  reminders?: Reminder[]
  openTasks?: Task[]
  declinedTasks?: Task[]
  bills?: Bill[]
  goals?: Goal[]
}

/** O dia seguinte a `AAAA-MM-DD`. */
export function nextDay(day: string): string {
  const d = new Date(`${day}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + 1)
  return d.toISOString().slice(0, 10)
}

/**
 * Avisos da Fase A, derivados só do que as consultas já devolveram a esta pessoa (nada novo na API).
 * Só entram itens que a pessoa pode ver, em texto neutro: nunca "fulano ainda não fez".
 */
export function deriveNotices(input: NoticeInput): Notice[] {
  const { me, partner, today } = input
  const now = input.now ?? new Date()
  const tomorrow = nextDay(today)
  const out: Notice[] = []

  for (const r of input.reminders ?? []) {
    // só o que cabe a esta pessoa resolver; o que ela criou para o parceiro não é aviso dela
    if (!isPending(r) || r.recipient_id !== me.id) continue
    if (new Date(r.remind_at) < now) {
      out.push({ id: `reminderOverdue:${r.id}:${r.remind_at}`, kind: 'reminderOverdue', params: { title: r.body }, actor: 'system', at: r.remind_at, to: '/reminders' })
    } else if (r.created_by !== me.id) {
      out.push({ id: `reminderFromPartner:${r.id}:${r.remind_at}`, kind: 'reminderFromPartner', params: { name: r.created_by_name, title: r.body }, actor: 'partner', at: r.remind_at, to: '/reminders' })
    }
  }

  for (const t of input.openTasks ?? []) {
    if (t.status !== 'open' || t.assignee_id !== me.id || t.created_by === me.id) continue
    out.push({ id: `taskAssigned:${t.id}:${t.created_at}`, kind: 'taskAssigned', params: { name: t.created_by_name, title: t.title }, actor: 'partner', at: t.created_at, to: '/tasks' })
  }

  for (const t of input.declinedTasks ?? []) {
    if (t.status !== 'declined' || t.created_by !== me.id || !partner || t.assignee_id !== partner.id) continue
    out.push({ id: `taskDeclined:${t.id}:${t.created_at}`, kind: 'taskDeclined', params: { name: partner.name, title: t.title }, actor: 'partner', at: t.created_at, to: '/tasks' })
  }

  for (const b of input.bills ?? []) {
    if (b.paid_at || b.due_on > tomorrow) continue
    if (b.responsible_id !== me.id && !b.notify_both) continue
    const kind: NoticeKind = b.due_on < today ? 'billLate' : b.due_on === today ? 'billDueToday' : 'billDueTomorrow'
    out.push({ id: `${kind}:${b.id}:${b.due_on}`, kind, params: { title: b.title }, actor: 'system', at: `${b.due_on}T00:00:00`, to: '/finance' })
  }

  // meta do casal que o parceiro marcou hoje: no máximo um aviso por meta por dia
  for (const g of input.goals ?? []) {
    if (g.kind !== 'shared' || g.scope !== 'household' || g.status !== 'active' || !partner) continue
    const marked = (g.recent?.checkins ?? []).some((d) => d.day === today && d.by.includes(partner.id))
    if (!marked) continue
    out.push({ id: `goalMarked:${g.id}:${today}`, kind: 'goalMarked', params: { name: partner.name, title: g.title }, actor: 'partner', at: `${today}T12:00:00`, to: '/goals' })
  }

  return out.sort((a, b) => b.at.localeCompare(a.at))
}
