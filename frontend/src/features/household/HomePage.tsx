import { BellRing, Check as CheckIcon, Copy, ListChecks, NotebookText, ShoppingCart, Target, Wallet } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { AvatarPair, Button, ButtonLink, Card, Switch, Tag } from '@/design-system'
import { useMe } from '@/features/auth/hooks'
import { useNotes } from '@/features/notes/hooks'
import { isPending } from '@/features/reminders/api'
import { useReminders } from '@/features/reminders/hooks'
import { useShopping } from '@/features/shopping/hooks'
import { useGoals } from '@/features/goals/hooks'
import { useTasks } from '@/features/tasks/hooks'
import { errorMessage } from '@/shared/api/errorMessage'
import { useModuleEnabled, useSetModule } from '@/shared/modules/hooks'
import { useCreateInvite, useHousehold } from './hooks'
import styles from './HomePage.module.css'

type Shortcut = { to: string; key: string; icon: LucideIcon; value?: number }

/** "Casa": o casal, os módulos ligados e os atalhos para cada parte do app. */
export function HomePage() {
  const { t, i18n } = useTranslation('household')
  const { t: tc } = useTranslation('common')
  const me = useMe().data
  const household = useHousehold().data
  const invite = useCreateInvite()
  const finance = useModuleEnabled('finance', Boolean(household))
  const setFinance = useSetModule('finance')
  const goalsMod = useModuleEnabled('goals', Boolean(household))
  const setGoals = useSetModule('goals')
  const shopping = useShopping()
  const notes = useNotes()
  const reminders = useReminders(Boolean(household))
  const openTasks = useTasks('open', Boolean(household))
  const goals = useGoals({ status: 'active' }, Boolean(household) && goalsMod.on)
  const [copied, setCopied] = useState(false)

  if (!me || !household) return null
  const partner = household.members.find((m) => m.id !== me.id)
  const pendingReminders = (reminders.data ?? []).filter(isPending)
  const shortcuts: Shortcut[] = [
    { to: '/shopping', key: 'shopping', icon: ShoppingCart, value: (shopping.data ?? []).filter((i) => !i.bought_at).length },
    { to: '/notes', key: 'notes', icon: NotebookText, value: notes.data?.length ?? 0 },
    { to: '/reminders', key: 'reminders', icon: BellRing, value: pendingReminders.length },
    { to: '/tasks', key: 'tasks', icon: ListChecks, value: openTasks.data?.length ?? 0 },
    ...(goalsMod.on ? [{ to: '/goals', key: 'goals', icon: Target, value: goals.data?.length ?? 0 } as Shortcut] : []),
    { to: '/finance', key: 'finance', icon: Wallet },
  ]

  async function copy(token: string) {
    try {
      await navigator.clipboard.writeText(token)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2500)
    } catch {
      /* sem permissão de área de transferência: o código continua visível para copiar à mão */
    }
  }

  const expires =
    invite.data &&
    new Intl.DateTimeFormat(i18n.language, { day: 'numeric', month: 'long' }).format(new Date(invite.data.expires_at))

  return (
    <div className={styles.page}>
      <header className={styles.top}>
        <h1 className={styles.title}>{t('title')}</h1>
        <p className={styles.sub}>{t('subtitle')}</p>
      </header>

      <div className={styles.row}>
        <section className={`${styles.tile} ${styles.couple}`}>
          <AvatarPair me={me.name} partner={partner?.name} className={styles.pair} />
          <div className={styles.coupleText}>
            <p className={styles.names}>{household.members.map((m) => m.name).join(' & ')}</p>
            <p className={styles.status}>{partner ? t('status.complete') : t('status.waiting')}</p>
          </div>
          <ButtonLink href="/profile">{t('openProfile')}</ButtonLink>
        </section>

        <section className={`${styles.tile} ${styles.modules}`}>
          <p className={styles.cap}>{t('modules.title')}</p>
          <div className={styles.line}>
            <span className={styles.lineName}>{t('modules.finance.name')}</span>
            <Switch checked={finance.on} disabled={setFinance.isPending} label={t('modules.finance.name')} onCheckedChange={(on) => setFinance.mutate(on)} />
          </div>
          <div className={styles.line}>
            <span className={styles.lineName}>{t('modules.goals.name')}</span>
            <Switch checked={goalsMod.on} disabled={setGoals.isPending} label={t('modules.goals.name')} onCheckedChange={(on) => setGoals.mutate(on)} />
          </div>
          <div className={styles.line}>
            <span className={styles.lineName}>{t('modules.meals')}</span>
            <Tag>{t('modules.soon')}</Tag>
          </div>
          {(setFinance.error != null || setGoals.error != null) && (
            <p className={styles.error} role="alert">
              {errorMessage(tc, setFinance.error ?? setGoals.error)}
            </p>
          )}
        </section>
      </div>

      <div className={styles.shortcuts}>
        {shortcuts.map(({ to, key, icon: Icon, value }) => (
          <Link key={key} to={to} className={styles.shortcut}>
            <Icon className={styles.shortcutIcon} aria-hidden="true" />
            <span className={styles.shortcutName}>{t(`shortcuts.${key}.name`)}</span>
            {value !== undefined && <span className={styles.shortcutValue}>{value}</span>}
            <span className={styles.shortcutHint}>{t(`shortcuts.${key}.hint`, { count: value })}</span>
          </Link>
        ))}
      </div>

      {!partner && (
        <Card title={t('invite.title')} className={styles.invite}>
          <p className={styles.lead}>{t('invite.lead')}</p>
          {!invite.data && (
            <Button variant="primary" loading={invite.isPending} onClick={() => invite.mutate()}>
              {t('invite.action')}
            </Button>
          )}
          {invite.data && (
            <>
              <code className={styles.token}>{invite.data.token}</code>
              <p className={styles.expires}>{t('invite.expires', { date: expires })}</p>
              <Button onClick={() => void copy(invite.data.token)}>
                {copied ? <CheckIcon size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
                {copied ? t('invite.copied') : t('invite.copy')}
              </Button>
            </>
          )}
          {invite.isError && (
            <p className={styles.error} role="alert">
              {errorMessage(tc, invite.error)}
            </p>
          )}
        </Card>
      )}
    </div>
  )
}
