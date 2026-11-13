import { Bell } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import styles from './NotificationBell.module.css'

/** Sino de avisos: selo laranja com a contagem (1 a 9, depois "9+") e uma região educada que anuncia os novos. */
export function NotificationBell({ count, onClick, open = false }: { count: number; onClick?: () => void; open?: boolean }) {
  const { t } = useTranslation()
  const previous = useRef(count)
  const [live, setLive] = useState('')

  useEffect(() => {
    if (count > previous.current) setLive(t('notifications.live', { count: count - previous.current }))
    else setLive('')
    previous.current = count
  }, [count, t])

  return (
    <>
      <button
        type="button"
        className={styles.bell}
        aria-label={count > 0 ? t('notifications.badge', { count }) : t('notifications.none')}
        aria-expanded={onClick ? open : undefined}
        data-open={open || undefined}
        onClick={onClick}
      >
        <Bell className={styles.icon} aria-hidden="true" />
        {count > 0 && (
          <span className={styles.badge} aria-hidden="true">
            {count > 9 ? '9+' : count}
          </span>
        )}
      </button>
      <span className="visually-hidden" role="status" aria-live="polite">
        {live}
      </span>
    </>
  )
}
