import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Tag } from '@/design-system'
import { formatDay } from '@/shared/lib/dates'
import type { Goal } from './api'
import { GoalProgress } from './GoalProgress'
import { KIND_ICONS } from './kinds'
import type { Person } from './types'
import styles from './goals.module.css'

/**
 * Um cartão da lista. Não destaca, ordena nem compara pessoas: mostra a meta e o progresso que o servidor calculou.
 * Quem só enxerga (`access = 'view'`) vê o selo "Compartilhada por" e nenhuma ação.
 */
export function GoalCard({ goal, people }: { goal: Goal; people: Person[] }) {
  const { t, i18n } = useTranslation('goals')
  const Icon = KIND_ICONS[goal.kind]
  const owner = people.find((p) => p.id === goal.owner_id)

  return (
    <Link to={`/goals/${goal.id}`} className={styles.goalCard} data-paused={goal.status === 'paused' || undefined}>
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
  )
}
