import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import { clock, dayKeyIn, formatClock, formatDay, minutesOfDay, weekDays } from './dates'
import { placeDay } from './layout'
import type { FreeWindow, Occurrence } from './api'
import type { Me } from './types'
import { toneOf } from './types'
import styles from './WeekGrid.module.css'

const HOUR = 32 // px por hora

type Props = {
  day: string
  today: string
  occurrences: Occurrence[]
  me: Me
  onSelect: (occ: Occurrence, day: string) => void
  onOpenDay: (day: string) => void
  /** janelas livres em comum por dia (só com parceiro) */
  free?: Record<string, FreeWindow[]>
}

/** A semana por hora, sete colunas lado a lado (desktop): azul é você, laranja é o parceiro. */
export function WeekGrid({ day, today, occurrences, me, onSelect, onOpenDay, free = {} }: Props) {
  const { t, i18n } = useTranslation('routine')
  const days = weekDays(day)
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 60_000)
    return () => window.clearInterval(id)
  }, [])

  const placed = days.map((d) => ({ d, items: placeDay(occurrences, d, me.timezone) }))
  const all = placed.flatMap((p) => p.items)
  // faixa visível: das 7 às 21 por padrão, abrindo se houver algo fora dela
  const startH = Math.min(7, Math.floor(Math.min(...all.map((p) => p.from), 7 * 60) / 60))
  const endH = Math.max(21, Math.ceil(Math.max(...all.map((p) => p.to), 21 * 60) / 60))
  const hours = Array.from({ length: endH - startH }, (_, i) => startH + i)
  const height = (endH - startH) * HOUR
  const y = (minutes: number) => ((minutes - startH * 60) / 60) * HOUR
  const nowMin = minutesOfDay(now.toISOString(), me.timezone)

  return (
    <div className={styles.grid} style={{ '--hour': `${HOUR}px`, '--h': `${height}px` } as CSSProperties}>
      <div className={styles.heads}>
        <span />
        {days.map((d) => (
          <button key={d} type="button" className={styles.head} data-today={d === today || undefined} onClick={() => onOpenDay(d)} aria-label={t('week.openDay', { day: formatDay(d, i18n.language) })}>
            {formatDay(d, i18n.language, { weekday: 'short', day: 'numeric' })}
          </button>
        ))}
      </div>
      <div className={styles.body}>
        <div className={styles.hours} aria-hidden="true">
          {hours.filter((h) => (h - startH) % 2 === 0).map((h) => (
            <span key={h} style={{ top: y(h * 60) - 8 }}>
              {clock(h * 60).slice(0, 2)}
            </span>
          ))}
        </div>
        {placed.map(({ d, items }) => (
          <div key={d} className={styles.col} role="group" aria-label={formatDay(d, i18n.language)}>
            {(free[d] ?? []).map((w) => {
              const from = Math.max(minutesOfDay(w.start_at, me.timezone), startH * 60)
              const to = Math.min(minutesOfDay(w.end_at, me.timezone) || 1440, endH * 60)
              if (to <= from) return null
              return (
                <div key={w.start_at} className={styles.together} style={{ top: y(from), height: y(to) - y(from) }}>
                  <span className={styles.srOnly}>
                    {t('free.together')}: {formatClock(w.start_at, i18n.language, me.timezone)} – {formatClock(w.end_at, i18n.language, me.timezone)}
                  </span>
                </div>
              )
            })}
            {items.map((p) => {
              const o = p.occ
              return (
                <button
                  key={`${o.block_id}-${o.start_at}`}
                  type="button"
                  className={styles.blk}
                  data-tone={toneOf(o.owner_id, me.id)}
                  data-busy={o.busy || undefined}
                  style={{ top: y(p.from), height: Math.max(20, y(p.to) - y(p.from)), left: `${(p.lane / p.lanes) * 100}%`, width: `calc(${100 / p.lanes}% - 2px)` }}
                  onClick={() => onSelect(o, d)}
                >
                  <span className={styles.what}>{o.busy ? t('busy') : o.title}</span>
                  <span className={styles.when}>{formatClock(o.start_at, i18n.language, me.timezone)}</span>
                  {!o.busy && o.owner_id !== me.id && <span className={styles.who}>{o.owner_name}</span>}
                </button>
              )
            })}
            {d === today && dayKeyIn(now, me.timezone) === today && nowMin >= startH * 60 && nowMin <= endH * 60 && (
              <div className={styles.now} role="img" aria-label={t('week.now', { time: clock(nowMin) })} style={{ top: y(nowMin) }} />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
