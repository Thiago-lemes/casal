import type { ReactNode } from 'react'
import styles from './ReminderList.module.css'

/** Um tile com as linhas de lembrete dentro. */
export function ReminderList({ children }: { children: ReactNode }) {
  return <ul className={styles.list}>{children}</ul>
}
