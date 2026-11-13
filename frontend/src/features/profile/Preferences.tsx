import { useTranslation } from 'react-i18next'
import { Card, Switch } from '@/design-system'
import { useReducedMotion, useTheme } from '@/shared/theme'
import type { ThemeChoice } from '@/shared/theme'
import styles from './Preferences.module.css'

const THEMES: { value: ThemeChoice; key: string }[] = [
  { value: 'dark', key: 'themeDark' },
  { value: 'light', key: 'themeLight' },
  { value: 'system', key: 'themeSystem' },
]

/** Tema e "menos movimento": preferências só deste aparelho. */
export function Preferences() {
  const { t } = useTranslation('profile')
  const { t: tc } = useTranslation('common')
  const [theme, setTheme] = useTheme()
  const [reduced, setReduced] = useReducedMotion()

  return (
    <Card title={t('prefs.title')} large>
      <p className={styles.hint}>{t('prefs.themeHint')}</p>
      <div role="group" aria-label={t('prefs.theme')} className={styles.themes}>
        {THEMES.map(({ value, key }) => (
          <button key={value} type="button" className={styles.theme} aria-pressed={theme === value} onClick={() => setTheme(value)}>
            {/* a miniatura mostra o tema; "sistema" divide em dois, cada metade no seu tema */}
            {value === 'system' ? (
              <span className={styles.thumb} aria-hidden="true">
                <span className={styles.half} data-theme-scope="dark" />
                <span className={styles.half} data-theme-scope="light" />
              </span>
            ) : (
              <span className={styles.thumb} data-theme-scope={value} aria-hidden="true">
                <span className={styles.thumbBar} />
                <span className={styles.thumbLine} />
              </span>
            )}
            {tc(`settings.${key}`)}
          </button>
        ))}
      </div>
      <div className={styles.row}>
        <div>
          <p className={styles.name}>{t('prefs.reduceMotion')}</p>
          <p className={styles.hintSm}>{t('prefs.reduceMotionHint')}</p>
        </div>
        <Switch checked={reduced} onCheckedChange={setReduced} label={t('prefs.reduceMotion')} />
      </div>
    </Card>
  )
}
