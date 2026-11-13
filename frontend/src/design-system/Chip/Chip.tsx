import type { ButtonHTMLAttributes } from 'react'
import styles from './Chip.module.css'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Chip de escolha: ligado fica na cor invertida e leva `aria-pressed`. Sem a prop é uma ação simples ("Adiar"). */
  pressed?: boolean
}

/** Pílula de 44 px para filtros, escolhas e ações curtas. */
export function Chip({ pressed, className, children, ...rest }: Props) {
  return (
    <button type="button" {...rest} aria-pressed={pressed} className={[styles.chip, className].filter(Boolean).join(' ')}>
      {children}
    </button>
  )
}
