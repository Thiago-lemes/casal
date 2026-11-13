import type { AnchorHTMLAttributes } from 'react'
import { classes } from './Button'
import type { ButtonVariant } from './Button'

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: ButtonVariant
  size?: 'default' | 'compact' | 'large'
  tone?: 'onAccent'
}

/** Um link com a cara do Button (por exemplo, para baixar um arquivo): um só elemento interativo, sem botão dentro de link. */
export function ButtonLink({ variant = 'secondary', size, tone, className, children, ...rest }: Props) {
  return (
    <a {...rest} className={classes(variant, size, tone, className)}>
      {children}
    </a>
  )
}
