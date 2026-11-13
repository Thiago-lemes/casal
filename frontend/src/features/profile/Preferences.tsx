import { useTranslation } from 'react-i18next'
import { Card, Chip, Switch } from '@/design-system'
import { useReducedMotion, useTheme } from '@/shared/theme'
import type { ThemeChoice } from '@/shared/theme'
import styles from './Preferences.module.css'

const THEMES: { value: ThemeChoice; key: string }[] = [
  { value: 'system', key: 'themeSystem' },
  { value: 'light', key: 'themeLight' },
  { value: 'dark', key: 'themeDark' },
]

/** Tema e "menos movimento": preferências só deste aparelho. */
export function Preferences() {
  const { t } = useTranslation('profile')
  const { t: tc } = useTranslation('common')
  const [theme, setTheme] = useTheme()
  const [reduced, setReduced] = useReducedMotion()

  return (
    <Card title={t('prefs.title')}>
      <div role="group" aria-label={t('prefs.theme')} className={styles.chips}>
        {THEMES.map(({ value, key }) => (
          <Chip key={value} pressed={theme === value} onClick={() => setTheme(value)}>
            {tc(`settings.${key}`)}
          </Chip>
        ))}
      </div>
      <div className={styles.row}>
        <div>
          <p className={styles.name}>{t('prefs.reduceMotion')}</p>
          <p className={styles.hint}>{t('prefs.reduceMotionHint')}</p>
        </div>
        <Switch checked={reduced} onCheckedChange={setReduced} label={t('prefs.reduceMotion')} />
      </div>
    </Card>
  )
}
