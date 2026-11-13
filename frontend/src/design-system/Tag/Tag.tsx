import type { ReactNode } from 'react'
import styles from './Tag.module.css'

type Props = {
  /** `hot` = laranja cheio ("vence hoje"); `me` e `partner` = contorno azul ou laranja, para "só você" e "de {parceiro}". */
  variant?: 'default' | 'hot' | 'me' | 'partner'
  className?: string
  children: ReactNode
}

/** Etiqueta curta de 24 px. Sempre leva texto: a cor sozinha não diz nada. */
export function Tag({ variant = 'default', className, children }: Props) {
  return <span className={[styles.tag, styles[variant], className].filter(Boolean).join(' ')}>{children}</span>
}
