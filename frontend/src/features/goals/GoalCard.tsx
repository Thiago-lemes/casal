import { Check } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Chip, Tag } from '@/design-system'
import { errorMessage } from '@/shared/api/errorMessage'
import { formatDay, todayIn } from '@/shared/lib/dates'
import type { Goal } from './api'
import { addDays } from './days'
import { ContributionDialog } from './financial/ContributionDialog'
import { GoalProgress } from './GoalProgress'
import { useCheckinActions, useHistory } from './hooks'
import { KIND_ICONS } from './kinds'
import { goalActions } from './permissions'
import type { Me, Person } from './types'
import styles from './goals.module.css'

/**
 * Um cartão da lista. Não destaca, ordena nem compara pessoas: mostra a meta e o progresso que o servidor calculou.
 * Quem só enxerga (`access = 'view'`) vê o selo "Compartilhada por" e nenhuma ação.
 */
export function GoalCard({ goal, people, me }: { goal: Goal; people: Person[]; me: Me }) {
  const { t, i18n } = useTranslation('goals')
  const Icon = KIND_ICONS[goal.kind]
  const owner = people.find((p) => p.id === goal.owner_id)

  return (
    <div className={styles.goalCard} data-paused={goal.status === 'paused' || undefined}>
      <Link to={`/goals/${goal.id}`} className={styles.goalLink}>
        <div className={styles.goalHead}>
          <div className={styles.goalHeadText}>
            <p className={styles.cap}>{t(`kind.${goal.kind}`)}</p>
            <h3 className={styles.goalTitle}>{goal.title}</h3>
          </div>
          <span className={styles.badges}>
            {goal.status === 'paused' && <Tag>{t('status.paused')}</Tag>}
            {goal.status === 'done' && <Tag>{t('status.done')}</Tag>}
            {goal.status === 'archived' && <Tag>{t('status.archived')}</Tag>}
            {goal.status === 'active' && goal.progress.suggest_complete && <Tag variant="hot">{t('card.readyToComplete')}</Tag>}
            {goal.access === 'view' ? (
              <Tag variant="partner">{t('card.sharedBy', { name: owner?.name ?? t('card.partner') })}</Tag>
            ) : goal.scope === 'household' ? (
              <Tag>{t('card.tag.household')}</Tag>
            ) : (
              <Tag variant="me">{t('card.tag.private')}</Tag>
            )}
          </span>
        </div>
        {goal.due_on && (
          <p className={styles.meta}>
            <Icon size={16} aria-hidden="true" />
            <span>{t('card.due', { date: formatDay(goal.due_on, i18n.language, { day: 'numeric', month: 'short', year: 'numeric' }) })}</span>
          </p>
        )}
        <GoalProgress progress={goal.progress} label={goal.title} duo={goal.scope === 'household'} />
      </Link>
      <GoalQuick goal={goal} me={me} />
    </div>
  )
}

/** Os sete dias do hábito e a ação rápida do cartão, fora do link. Usam só as ações e consultas que a página da meta já usa. */
function GoalQuick({ goal, me }: { goal: Goal; me: Me }) {
  const { t } = useTranslation('goals')
  const { t: tc } = useTranslation('common')
  const { mark } = useCheckinActions(goal.id)
  const [saving, setSaving] = useState(false)
  const actions = goalActions(goal)
  const open = goal.status === 'active'
  const marked = goal.progress.marked_today === true
  const showDays = goal.kind === 'habit' && goal.access === 'full' && open
  const markLabel = t(marked ? 'mark.marked' : goal.kind === 'habit' ? 'mark.today' : 'card.markShared')
  const showActions = open && (actions.mark || actions.contribute)

  if (!showDays && !showActions) return null
  return (
    <div className={styles.quick}>
      {showDays && <HabitDays goal={goal} me={me} />}
      {showActions && (
        <div className={styles.quickActions}>
          {actions.mark && (
            <Chip
              pressed={goal.kind === 'habit' ? marked : undefined}
              disabled={marked || mark.isPending}
              aria-label={t('card.forGoal', { action: markLabel, title: goal.title })}
              onClick={() => mark.mutate(undefined)}
            >
              {markLabel}
            </Chip>
          )}
          {actions.contribute && (
            <Chip aria-label={t('card.forGoal', { action: t('card.saveAmount'), title: goal.title })} onClick={() => setSaving(true)}>
              {t('card.saveAmount')}
            </Chip>
          )}
        </div>
      )}
      {mark.error != null && (
        <p className={styles.error} role="alert">
          {errorMessage(tc, mark.error)}
        </p>
      )}
      {saving && <ContributionDialog goal={goal} me={me} mode="add" onClose={() => setSaving(false)} />}
    </div>
  )
}

/** Sete pílulas: a semana do hábito (ou os últimos sete dias, se o período é o mês). Marcado = azul com ✓; hoje tem contorno. */
function HabitDays({ goal, me }: { goal: Goal; me: Me }) {
  const { t, i18n } = useTranslation('goals')
  const history = useHistory(goal.id)
  const today = todayIn(me.timezone)
  const start = goal.habit?.period === 'week' && goal.progress.period ? goal.progress.period.start : addDays(today, -6)
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i))
  const marked = new Set((history.data?.days ?? []).filter((d) => d.by.length > 0).map((d) => d.day))
  if (goal.progress.marked_today) marked.add(today)

  return (
    <ul className={styles.weekDays} aria-label={t('card.weekDays')}>
      {days.map((d) => {
        const on = marked.has(d)
        return (
          <li key={d} className={styles.weekDay} data-today={d === today || undefined}>
            <span className={styles.weekPill} data-on={on || undefined}>
              {on && <Check size={14} strokeWidth={3} aria-hidden="true" />}
            </span>
            <span aria-hidden="true">{formatDay(d, i18n.language, { weekday: 'narrow' })}</span>
            <span className={styles.srOnly}>
              {formatDay(d, i18n.language, { weekday: 'long' })}, {t(on ? 'card.dayMarked' : 'card.dayNotMarked')}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
