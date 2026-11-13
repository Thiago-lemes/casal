import { Bell, BellRing, Wallet } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Avatar, Chip, Dialog, EmptyState, Skeleton } from '@/design-system'
import type { NoticeItem } from './useNotifications'
import styles from './NotificationPanel.module.css'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  items: NoticeItem[]
  loading: boolean
  onRead: (id: string) => void
  onReadAll: () => void
}

/** Horário relativo curto ("há 5 min", "ontem"). */
function ago(iso: string, lang: string): string {
  const diff = (new Date(iso).getTime() - Date.now()) / 1000
  const rtf = new Intl.RelativeTimeFormat(lang, { numeric: 'auto', style: 'short' })
  const abs = Math.abs(diff)
  if (abs < 3600) return rtf.format(Math.round(diff / 60), 'minute')
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), 'hour')
  return rtf.format(Math.round(diff / 86400), 'day')
}

const icon = (kind: NoticeItem['kind']) => (kind.startsWith('bill') ? Wallet : kind === 'reminderOverdue' ? BellRing : Bell)

/** Lista de avisos: celular em folha, desktop em diálogo. Abrir não marca nada; tocar num item marca e navega. */
export function NotificationPanel({ open, onOpenChange, items, loading, onRead, onReadAll }: Props) {
  const { t, i18n } = useTranslation()
  const hasUnread = items.some((i) => i.unread)

  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={t('notifications.title')}>
      <div className={styles.body}>
        {hasUnread && (
          <div>
            <Chip onClick={onReadAll}>{t('notifications.markAll')}</Chip>
          </div>
        )}
        {loading && (
          <div className={styles.skeletons}>
            <Skeleton />
            <Skeleton />
            <Skeleton />
          </div>
        )}
        {!loading && items.length === 0 && <EmptyState title={t('notifications.empty')} body={t('notifications.emptyHint')} />}
        {items.length > 0 && (
          <ul className={styles.list}>
            {items.map((n) => {
              const Icon = icon(n.kind)
              return (
                <li key={n.id}>
                  <Link
                    to={n.to}
                    className={styles.item}
                    onClick={() => {
                      onRead(n.id)
                      onOpenChange(false)
                    }}
                  >
                    {n.actor === 'partner' ? (
                      <Avatar name={n.params.name} tone="partner" />
                    ) : (
                      <span className={styles.system} aria-hidden="true">
                        <Icon size={18} />
                      </span>
                    )}
                    <span className={styles.text}>{t(`notifications.kind.${n.kind}`, n.params)}</span>
                    <span className={styles.when}>
                      {ago(n.at, i18n.language)}
                      {n.unread && (
                        <>
                          <span className={styles.dot} aria-hidden="true" />
                          <span className="visually-hidden">{t('notifications.unread')}</span>
                        </>
                      )}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </Dialog>
  )
}
