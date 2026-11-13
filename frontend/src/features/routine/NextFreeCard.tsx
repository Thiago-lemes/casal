import { useTranslation } from 'react-i18next'
import { Button, Card, Skeleton } from '@/design-system'
import type { FreeWindow } from './api'
import { duration, formatClock } from './dates'
import styles from './NextFreeCard.module.css'

type Props = { windows?: FreeWindow[]; pending: boolean; timezone: string; now: Date; onCreate: () => void }

/** O próximo horário de hoje em que os dois estão livres, com o atalho para criar um bloco. */
export function NextFreeCard({ windows, pending, timezone, now, onCreate }: Props) {
  const { t, i18n } = useTranslation('routine')
  const next = (windows ?? []).find((w) => new Date(w.end_at) > now)
  const startMs = next ? Math.max(new Date(next.start_at).getTime(), now.getTime()) : 0
  const minutes = next ? Math.round((new Date(next.end_at).getTime() - startMs) / 60000) : 0

  return (
    <Card title={t('nextFree.title')}>
      {pending && <Skeleton height="3rem" />}
      {!pending && (
        <div className={styles.row}>
          <p className={styles.what}>
            {next ? (
              <>
                <strong className={styles.range}>
                  {formatClock(new Date(startMs).toISOString(), i18n.language, timezone)} – {formatClock(next.end_at, i18n.language, timezone)}
                </strong>
                <span>{t('nextFree.length', { length: duration(minutes) })}</span>
              </>
            ) : (
              t('nextFree.none')
            )}
          </p>
          <Button onClick={onCreate}>{t('nextFree.action')}</Button>
        </div>
      )}
    </Card>
  )
}
