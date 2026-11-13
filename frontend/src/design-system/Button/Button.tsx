import type { ButtonHTMLAttributes } from 'react'
import styles from './Button.module.css'

export type ButtonVariant = 'primary' | 'secondary' | 'inverse' | 'quiet' | 'danger'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  /** `compact` = 44 px, `large` = 52 px (por exemplo, o botão da tela Entrar). */
  size?: 'default' | 'compact' | 'large'
  /** Para usar sobre o card laranja: `primary` vira tinta escura e `secondary` vira contorno escuro. */
  tone?: 'onAccent'
  loading?: boolean
}

export function classes(variant: ButtonVariant, size: Props['size'], tone: Props['tone'], className?: string) {
  return [styles.button, styles[variant], size && size !== 'default' && styles[size], tone && styles[tone], className]
    .filter(Boolean)
    .join(' ')
}

export function Button({ variant = 'secondary', size, tone, loading, disabled, className, children, ...rest }: Props) {
  return (
    <button
      type="button"
      {...rest}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={classes(variant, size, tone, className)}
    >
      {children}
    </button>
  )
}
