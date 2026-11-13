import { useCallback, useMemo, useState } from 'react'
import { useMe } from '@/features/auth/hooks'
import { useBills } from '@/features/finance/hooks'
import { useGoals } from '@/features/goals/hooks'
import { useHousehold } from '@/features/household/hooks'
import { useReminders } from '@/features/reminders/hooks'
import { useTasks } from '@/features/tasks/hooks'
import { useModuleEnabled } from '@/shared/modules/hooks'
import { deriveNotices } from './derive'
import type { Notice } from './derive'
import { readIds, writeRead } from './read'

export type NoticeItem = Notice & { unread: boolean }

/** Dia de hoje (`AAAA-MM-DD`) no fuso da pessoa. */
function dayIn(timezone: string, now = new Date()): string {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
  } catch {
    return now.toISOString().slice(0, 10)
  }
}

/** Avisos do sino (Fase A): derivados das consultas que as telas já fazem, com "lido" guardado no aparelho. */
export function useNotifications() {
  const me = useMe().data
  const household = useHousehold().data
  const enabled = Boolean(me && household)
  const financeOn = useModuleEnabled('finance', enabled).on
  const goalsOn = useModuleEnabled('goals', enabled).on
  const reminders = useReminders(enabled)
  const openTasks = useTasks('open', enabled)
  const declinedTasks = useTasks('declined', enabled)
  const bills = useBills('open', enabled && financeOn)
  const goals = useGoals({ scope: 'household', status: 'active' }, enabled && goalsOn)
  const meId = me?.id
  const [read, setRead] = useState<string[]>(() => (meId ? readIds(meId) : []))

  const notices = useMemo(() => {
    if (!me || !household) return []
    return deriveNotices({
      me,
      partner: household.members.find((m) => m.id !== me.id),
      today: dayIn(me.timezone),
      reminders: reminders.data,
      openTasks: openTasks.data,
      declinedTasks: declinedTasks.data,
      bills: financeOn ? bills.data : undefined,
      goals: goalsOn ? goals.data : undefined,
    })
  }, [me, household, reminders.data, openTasks.data, declinedTasks.data, bills.data, goals.data, financeOn, goalsOn])

  const items: NoticeItem[] = useMemo(() => notices.map((n) => ({ ...n, unread: !read.includes(n.id) })), [notices, read])

  const markRead = useCallback(
    (ids: string[]) => {
      if (meId) setRead((cur) => writeRead(meId, cur, ids))
    },
    [meId],
  )

  return {
    items,
    loading: enabled && reminders.isPending,
    unread: items.filter((i) => i.unread).length,
    markRead: (id: string) => markRead([id]),
    markAll: () => markRead(items.map((i) => i.id)),
  }
}
