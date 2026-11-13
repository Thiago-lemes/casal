import type { ReactNode } from 'react'
import styles from './Card.module.css'

/** Cartão do painel: um título e uma pergunta respondida. Nunca aninhado em outro cartão. */
export function Card({
  title,
  aside,
  tone,
  large,
  className,
  children,
}: {
  title: string
  aside?: ReactNode
  /** `hot` = o card laranja do "próximo". */
  tone?: 'hot'
  /** Raio de 28 px, para os cards grandes do desktop. */
  large?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <section className={[styles.card, tone && styles[tone], large && styles.large, className].filter(Boolean).join(' ')}>
      <header className={styles.header}>
        <h2 className={styles.title}>{title}</h2>
        {aside}
      </header>
      {children}
    </section>
  )
}
