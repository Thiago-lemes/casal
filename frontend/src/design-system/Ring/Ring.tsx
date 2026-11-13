import type { CSSProperties } from 'react'
import styles from './Ring.module.css'

const R = 40
const C = 2 * Math.PI * R // 251,3

type Props = {
  done: number
  total: number
  /** Para o leitor de tela. Ex.: "2 de 5 feitos hoje". */
  label: string
  /** A palavra pequena sob o número. Ex.: "feitos". */
  caption: string
  className?: string
}

/** O anel do dia: o arco laranja desenha ao abrir (1 s) e avança em 800 ms quando algo é concluído. */
export function Ring({ done, total, label, caption, className }: Props) {
  const progress = total > 0 ? Math.min(1, done / total) : 0
  return (
    <div className={[styles.ring, className].filter(Boolean).join(' ')}>
      <svg viewBox="0 0 100 100" className={styles.svg} role="img" aria-label={label}>
        <circle cx="50" cy="50" r={R} className={styles.track} />
        <circle
          cx="50"
          cy="50"
          r={R}
          className={styles.arc}
          style={{ '--ring-c': C, strokeDasharray: `${C * progress} ${C}` } as CSSProperties}
        />
      </svg>
      <p className={styles.center} aria-hidden="true">
        <span className={styles.number}>
          {done}/{total}
        </span>
        <span className={styles.caption}>{caption}</span>
      </p>
    </div>
  )
}
