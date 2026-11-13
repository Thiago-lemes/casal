import styles from './Check.module.css'

type Props = {
  checked: boolean
  onCheckedChange?: (next: boolean) => void
  /** Obrigatório: o botão não tem texto. Ex.: "Concluir: Buscar encomenda". */
  label: string
  disabled?: boolean
  className?: string
}

/** Baixa redonda: alvo de 44 px com um círculo de 26 px. Marcado vira laranja e dá um único salto. */
export function Check({ checked, onCheckedChange, label, disabled, className }: Props) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      className={[styles.check, className].filter(Boolean).join(' ')}
      onClick={() => onCheckedChange?.(!checked)}
    />
  )
}
