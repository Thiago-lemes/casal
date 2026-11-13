import styles from './Avatar.module.css'

/**
 * Círculo com as iniciais. Sem foto por enquanto; a foto opcional do produto entra aqui depois.
 * `me` é azul e `partner` é laranja, sempre do ponto de vista de quem está olhando.
 */
export function Avatar({
  name,
  tone = 'me',
  className,
}: {
  name?: string | null
  tone?: 'me' | 'partner'
  className?: string
}) {
  const initials = (name ?? '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')

  return (
    <span className={[styles.avatar, styles[tone], className].filter(Boolean).join(' ')} aria-hidden="true">
      {initials || '?'}
    </span>
  )
}

/** Os dois do casal, o segundo sobreposto com um anel na cor do fundo. O nome fica a cargo de quem usa (o avatar é decorativo). */
export function AvatarPair({ me, partner, className }: { me?: string | null; partner?: string | null; className?: string }) {
  return (
    <span className={[styles.pair, className].filter(Boolean).join(' ')}>
      <Avatar name={me} tone="me" />
      {partner !== undefined && <Avatar name={partner} tone="partner" className={styles.second} />}
    </span>
  )
}
