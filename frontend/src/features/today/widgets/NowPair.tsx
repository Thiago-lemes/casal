import { useTranslation } from 'react-i18next'
import { formatClock } from '@/features/routine/dates'
import { useNow } from '@/features/routine/hooks'
import styles from './NowPair.module.css'

type Props = { meId: string; partnerName: string; timezone: string }

/**
 * "Você agora" e "{parceiro} agora": o que cada um está fazendo neste momento, pela rotina.
 * O que a API devolve já respeita a visibilidade (bloco privado do parceiro chega como "ocupado").
 * A cor é da pessoa (azul = você, laranja = o parceiro) e o nome vem junto, nunca só a cor.
 */
export function NowPair({ meId, partnerName, timezone }: Props) {
  const { t, i18n } = useTranslation('today')
  const { t: tr } = useTranslation('routine')
  const now = useNow()
  if (!now.data) return null

  const tiles = [
    { id: meId, tone: 'me' as const, label: t('now.you') },
    { id: '', tone: 'partner' as const, label: t('now.partner', { name: partnerName }) },
  ]

  return (
    <section className={styles.pair} aria-label={t('now.region')}>
      {tiles.map((tile) => {
        const person = tile.tone === 'me' ? now.data.find((p) => p.user_id === meId) : now.data.find((p) => p.user_id !== meId)
        if (!person) return null
        const o = person.now
        const what =
          o === null
            ? tr('now.free')
            : o.busy
              ? tr('now.busy', { until: formatClock(o.end_at, i18n.language, timezone) })
              : tr('now.doing', { title: o.title, until: formatClock(o.end_at, i18n.language, timezone) })
        return (
          <div key={tile.tone} className={styles.who} data-tone={tile.tone}>
            <p className={styles.label}>{tile.label}</p>
            <p className={styles.what}>{what}</p>
          </div>
        )
      })}
    </section>
  )
}
