import { describe, expect, it } from 'vitest'
import type { Reminder } from '@/features/reminders/api'
import type { Task } from '@/features/tasks/api'
import { deriveNotices, nextDay } from './derive'
import { readIds, writeRead } from './read'

const me = { id: 'me' }
const partner = { id: 'her', name: 'Ana' }
const now = new Date('2026-11-13T12:00:00Z')

const reminder = (o: Partial<Reminder>): Reminder => ({
  id: 'r1', created_by: 'her', created_by_name: 'Ana', recipient_id: 'me', body: 'Pão', remind_at: '2026-11-13T18:00:00Z', status: 'scheduled', ...o,
})
const task = (o: Partial<Task>): Task => ({
  id: 't1', created_by: 'her', created_by_name: 'Ana', assignee_id: 'me', title: 'Lixo', status: 'open', repeat: 'none', rotation: false, created_at: '2026-11-12T10:00:00Z', ...o,
})
const base = { me, partner, today: '2026-11-13', now }

describe('deriveNotices', () => {
  it('lembrete que o parceiro criou para mim vira aviso; o que eu criei para ele, não', () => {
    const out = deriveNotices({ ...base, reminders: [reminder({}), reminder({ id: 'r2', created_by: 'me', recipient_id: 'her' })] })
    expect(out.map((n) => n.kind)).toEqual(['reminderFromPartner'])
    expect(out[0].params).toEqual({ name: 'Ana', title: 'Pão' })
  })

  it('lembrete meu atrasado vira um só aviso (atrasado), não dois', () => {
    const out = deriveNotices({ ...base, reminders: [reminder({ remind_at: '2026-11-13T09:00:00Z' })] })
    expect(out.map((n) => n.kind)).toEqual(['reminderOverdue'])
  })

  it('tarefa atribuída a mim pelo parceiro e tarefa que ele recusou', () => {
    const out = deriveNotices({
      ...base,
      openTasks: [task({}), task({ id: 't2', created_by: 'me', created_by_name: 'Eu' })],
      declinedTasks: [task({ id: 't3', created_by: 'me', assignee_id: 'her', status: 'declined' }), task({ id: 't4', created_by: 'her', assignee_id: 'me', status: 'declined' })],
    })
    expect(out.map((n) => n.kind).sort()).toEqual(['taskAssigned', 'taskDeclined'])
  })

  it('conta que vence hoje, amanhã ou já venceu; depois de amanhã, paga e de outra pessoa não entram', () => {
    const bill = (id: string, due_on: string, extra = {}) => ({ id, created_by: 'her', title: id, due_on, responsible_id: 'me', category_id: 'c', notify_both: false, repeat: 'none' as const, ...extra })
    const out = deriveNotices({
      ...base,
      bills: [bill('a', '2026-11-13'), bill('b', '2026-11-14'), bill('c', '2026-11-12'), bill('d', '2026-11-15'), bill('e', '2026-11-13', { paid_at: 'x' }), bill('f', '2026-11-13', { responsible_id: 'her' })],
    })
    expect(out.map((n) => n.kind).sort()).toEqual(['billDueToday', 'billDueTomorrow', 'billLate'])
  })

  it('sem parceiro não há aviso do parceiro', () => {
    const out = deriveNotices({ me, today: '2026-11-13', now, declinedTasks: [task({ created_by: 'me', status: 'declined' })] })
    expect(out).toEqual([])
  })

  it('nextDay atravessa o fim do mês', () => {
    expect(nextDay('2026-11-30')).toBe('2026-12-01')
  })
})

describe('lido no aparelho', () => {
  it('guarda por pessoa e limita aos últimos 200', () => {
    localStorage.clear()
    let cur: string[] = []
    for (let i = 0; i < 205; i++) cur = writeRead('u1', cur, [`k:${i}`])
    expect(readIds('u1')).toHaveLength(200)
    expect(readIds('u1')).not.toContain('k:0')
    expect(readIds('u2')).toEqual([])
  })
})
