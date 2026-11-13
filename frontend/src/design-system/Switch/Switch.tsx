import styles from './Switch.module.css'

type Props = {
  checked: boolean
  onCheckedChange?: (next: boolean) => void
  /** Obrigatório: o nome da opção que a chave liga. */
  label: string
  disabled?: boolean
  className?: string
}

/** Chave de liga/desliga: alvo de 52×44, trilho laranja quando ligada. */
export function Switch({ checked, onCheckedChange, label, disabled, className }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      className={[styles.switch, className].filter(Boolean).join(' ')}
      onClick={() => onCheckedChange?.(!checked)}
    />
  )
}
