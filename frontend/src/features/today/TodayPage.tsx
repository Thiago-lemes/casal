import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Button, Card, EmptyState, Ring, Skeleton } from '@/design-system'
import { useMe } from '@/features/auth/hooks'
import { TodayBills } from '@/features/finance/bills/TodayBills'
import { TodayGoals } from '@/features/goals/TodayGoals'
import { useHousehold } from '@/features/household/hooks'
import { isPending } from '@/features/reminders/api'
import { Composer } from '@/features/reminders/Composer'
import { ReminderLabel } from '@/features/reminders/ReminderLabel'
import { ReminderList } from '@/features/reminders/ReminderList'
import { tasksForToday } from '@/features/tasks/today'
import { useShopping } from '@/features/shopping/hooks'
import { useTaskActions, useTasks } from '@/features/tasks/hooks'
import { useReminderActions, useReminders } from '@/features/reminders/hooks'
import { busyDays, dayStats, weekSeries } from '@/features/reminders/stats'
import { formatLongDate, formatTime } from '@/shared/lib/time'
import { useModuleEnabled } from '@/shared/modules/hooks'
import { TourSection } from './TourSection'
import { NowPair } from './widgets/NowPair'
import { TodayTasks } from './widgets/TodayTasks'
import { MonthCalendar } from './widgets/MonthCalendar'
import { WeekBars } from './widgets/WeekBars'
import styles from './TodayPage.module.css'

export function TodayPage() {
  const { t, i18n } = useTranslation('today')
  const { t: tc } = useTranslation('common')
  const me = useMe().data
  const household = useHousehold().data
  const reminders = useReminders(Boolean(household))
  const actions = useReminderActions()
  const openTasks = useTasks('open', Boolean(household))
  const taskActions = useTaskActions()
  const finance = useModuleEnabled('finance', Boolean(household))
  const goals = useModuleEnabled('goals', Boolean(household))
  const shopping = useShopping()
  const [composing, setComposing] = useState(false)
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(id)
  }, [])

  const all = reminders.data
  const pending = useMemo(
    () => (all ?? []).filter(isPending).sort((a, b) => a.remind_at.localeCompare(b.remind_at)),
    [all],
  )
  const stats = useMemo(() => dayStats(all ?? []), [all])
  const week = useMemo(() => weekSeries(all ?? []), [all])
  const busy = useMemo(() => busyDays(all ?? []), [all])

  const todayTasks = useMemo(() => tasksForToday(openTasks.data ?? [], me?.id ?? ''), [openTasks.data, me?.id])

  if (!me || !household) return null

  const partner = household.members.find((m) => m.id !== me.id)
  const { weekday, day, month } = formatLongDate(new Date(), i18n.language, me.timezone)
  const dueTotal = stats.doneToday + stats.dueToday
  const progressTotal = stats.progress === null ? 0 : dueTotal
  // o "próximo": o lembrete mais cedo que cabe a esta pessoa resolver
  const shoppingOpen = (shopping.data ?? []).filter((i) => !i.bought_at).length
  const next = pending.find((r) => r.recipient_id === me.id)
  // o único movimento contínuo do app: só quando faltam 15 minutos ou menos
  const soon = next !== undefined && new Date(next.remind_at).getTime() - now <= 15 * 60_000

  return (
    <>
      <TourSection me={me} hasPartner={Boolean(partner)} composing={composing} />
      <div className={styles.page}>
      <div className={styles.row}>
        <header className={styles.day}>
          <div className={styles.dayText}>
            <p className={styles.cap}>
              {weekday.slice(0, 3)} · {month}
            </p>
            <p className={styles.dayNumber}>{day}</p>
            <p className={styles.greeting}>{t('greeting', { name: me.name })}</p>
          </div>
          {progressTotal > 0 ? (
            <Ring
              className={styles.ring}
              done={stats.doneToday}
              total={dueTotal}
              label={t('ring.label', { done: stats.doneToday, total: dueTotal })}
              caption={t('ring.done')}
            />
          ) : (
            <p className={styles.clear}>{t('ring.clear')}</p>
          )}
        </header>

        {next && (
          <Card tone="hot" title={t('next.label')} className={styles.next} aside={<span className={styles.nextTime} data-soon={soon || undefined}>{formatTime(next.remind_at, i18n.language, me.timezone)}</span>}>
            <div>
              <p className={styles.nextTitle}>{next.body}</p>
              <p className={styles.nextMeta}>{next.created_by === me.id ? t('fromYou') : t('from', { name: next.created_by_name })}</p>
            </div>
            <div className={styles.nextActions}>
              <Button variant="primary" tone="onAccent" loading={actions.resolve.isPending} onClick={() => actions.resolve.mutate(next.id, { onSuccess: () => void actions.refresh() })}>
                {t('next.done')}
              </Button>
              <Button variant="secondary" tone="onAccent" onClick={() => actions.snooze.mutate({ id: next.id, minutes: 60 }, { onSuccess: () => void actions.refresh() })}>
                {t('next.snooze')}
              </Button>
            </div>
          </Card>
        )}
      </div>

      {partner && <NowPair meId={me.id} partnerName={partner.name} timezone={me.timezone} />}

      {/* celular: dois números rápidos; no desktop os mesmos dados moram nos tiles abaixo */}
      <div className={styles.counts}>
        <Link to="/tasks" className={styles.count}>
          <span className={styles.countLabel}>{t('tasks.title')}</span>
          <span className={styles.countValue}>{todayTasks.length}</span>
          <span className={styles.countHint}>{t('tasks.openToday')}</span>
        </Link>
        <Link to="/shopping" className={styles.count}>
          <span className={styles.countLabel}>{t('shopping.title')}</span>
          <span className={styles.countValue}>{shoppingOpen}</span>
          <span className={styles.countHint}>{t('shopping.inList', { count: shoppingOpen })}</span>
        </Link>
      </div>

      <div className={styles.newRow}>
        <Button variant="primary" data-tour="new-reminder" onClick={() => setComposing(true)}>
          {t('newReminder')}
        </Button>
      </div>

      <section className={styles.list} data-tour="today-list" aria-live="polite" aria-label={t('listTitle')}>
        <div className={styles.listHead}>
          <h2 className={styles.listTitle}>{t('listTitle')}</h2>
          <Link to="/reminders">{t('seeAll')}</Link>
        </div>

        {reminders.isPending && (
          <div className={styles.skeletons}>
            <Skeleton />
            <Skeleton />
          </div>
        )}

        {reminders.isError && (
          <EmptyState
            title={t('loadError')}
            action={<Button onClick={() => void reminders.refetch()}>{tc('actions.tryAgain')}</Button>}
          />
        )}

        {reminders.isSuccess && pending.length === 0 && (
          <EmptyState
            title={t('emptyTitle')}
            body={t('emptyBody')}
            action={
              <Button variant="primary" onClick={() => setComposing(true)}>
                {t('newReminder')}
              </Button>
            }
          />
        )}

        {reminders.isSuccess && pending.length > 0 && (
          <ReminderList>
            {pending.map((r) => (
              <ReminderLabel key={r.id} reminder={r} me={me} partnerName={partner?.name} actions={actions} />
            ))}
          </ReminderList>
        )}
      </section>

      <div className={styles.row}>
        <div className={styles.wide}>
          <WeekBars week={week} />
        </div>
        <TodayTasks
          timezone={me.timezone}
          items={todayTasks.map((t) => ({
            id: t.id,
            title: t.title,
            due_at: t.due_at,
            late: !!t.due_at && new Date(t.due_at) < new Date(),
          }))}
          onComplete={(id) => taskActions.complete.mutate(id)}
        />
      </div>

      <div className={styles.row}>
        {/* só com o módulo ligado: as contas que vencem hoje ou já venceram */}
        {finance.on && <TodayBills ctx={{ me, people: household.members, partner }} />}
        <Link to="/shopping" className={styles.shoppingTile}>
          <span className={styles.countLabel}>{t('shopping.title')}</span>
          <span className={styles.countValue}>{shoppingOpen}</span>
          <span className={styles.countHint}>{t('shopping.inList', { count: shoppingOpen })}</span>
        </Link>
        {/* só com o módulo ligado: o que ainda dá para marcar hoje */}
        {goals.on && <TodayGoals me={me} />}
      </div>

      <div className={styles.calendar}>
        <MonthCalendar busy={busy} />
      </div>

      <Composer open={composing} onOpenChange={setComposing} me={me} partner={partner} actions={actions} />
      </div>
    </>
  )
}
