import styles from './Track.module.css'

type Props = {
  /** 0 a 100. */
  value: number
  /** `duo` = gradiente duro 50/50 azul e laranja, o rótulo visual de "do casal". */
  variant?: 'default' | 'duo'
  /** `lg` = 12 px, nos cards grandes do desktop. */
  size?: 'md' | 'lg'
  /** Com rótulo vira uma barra de progresso para o leitor de tela; sem rótulo é só decoração (o número já está no texto ao lado). */
  label?: string
  className?: string
}

/** Faixa de progresso. Enche da esquerda ao abrir a tela. */
export function Track({ value, variant = 'default', size = 'md', label, className }: Props) {
  const pct = Math.max(0, Math.min(100, value))
  return (
    <div
      className={[styles.track, size === 'lg' && styles.lg, className].filter(Boolean).join(' ')}
      role={label ? 'progressbar' : undefined}
      aria-label={label}
      aria-valuemin={label ? 0 : undefined}
      aria-valuemax={label ? 100 : undefined}
      aria-valuenow={label ? Math.round(pct) : undefined}
      aria-hidden={label ? undefined : true}
    >
      <span className={[styles.fill, variant === 'duo' && styles.duo].filter(Boolean).join(' ')} style={{ width: `${pct}%` }} />
    </div>
  )
}
