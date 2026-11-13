import { BellRing, FileText, House, LayoutDashboard, ListChecks, Plus, ShoppingCart, Target, Wallet, Calendar } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useState } from 'react'
import type { CSSProperties } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Logo } from '@/design-system'
import { useMe } from '@/features/auth/hooks'
import { useHousehold } from '@/features/household/hooks'
import { Composer } from '@/features/reminders/Composer'
import { useReminderActions } from '@/features/reminders/hooks'
import { APP_NAME } from '@/shared/config'
import { NotificationBell } from './NotificationBell'
import styles from './Shell.module.css'
import { UserMenu } from './UserMenu'
import { NotificationPanel } from './notifications/NotificationPanel'
import { useNotifications } from './notifications/useNotifications'

type Item = {
  to: string
  key: string
  icon: LucideIcon
  end?: boolean
  /** na barra do celular (as demais ficam em Casa e no menu do avatar) */
  mobile?: boolean
  /** só com casal formado */
  needsHousehold?: boolean
}

/** Ordem do menu lateral do desktop; Finanças e Metas ficam sempre (desligados, a página convida a ligar). */
const items: Item[] = [
  { to: '/', key: 'today', icon: LayoutDashboard, end: true, mobile: true },
  { to: '/routine', key: 'routine', icon: Calendar },
  { to: '/tasks', key: 'tasks', icon: ListChecks, mobile: true },
  { to: '/reminders', key: 'reminders', icon: BellRing, needsHousehold: true },
  { to: '/shopping', key: 'shopping', icon: ShoppingCart, needsHousehold: true },
  { to: '/notes', key: 'notes', icon: FileText, needsHousehold: true },
  { to: '/finance', key: 'finance', icon: Wallet, mobile: true, needsHousehold: true },
  { to: '/goals', key: 'goals', icon: Target, needsHousehold: true },
  { to: '/home', key: 'home', icon: House, mobile: true },
]

/** O item ativo da rota atual (a Semana, as Notas etc. contam também nas subrotas). */
const isActive = (item: Item, path: string) => (item.end ? path === item.to : path === item.to || path.startsWith(`${item.to}/`))

/** Moldura do app: barra inferior em pílula no celular, menu lateral plano no desktop; sino e avatar no topo. */
export function Shell() {
  const { t } = useTranslation()
  const me = useMe().data
  const household = useHousehold().data
  const actions = useReminderActions()
  const notices = useNotifications()
  const [bellOpen, setBellOpen] = useState(false)
  const { pathname } = useLocation()
  const [composing, setComposing] = useState(false)
  const nav = items.filter((i) => household || !i.needsHousehold)
  const partner = household?.members.find((m) => m.id !== me?.id)
  const canCompose = Boolean(me && household)

  const link = ({ to, key, icon: Icon, end, mobile }: Item) => (
    <li key={key} className={mobile ? undefined : styles.desktopOnly}>
      <NavLink to={to} end={end} className={styles.link} data-tour={key === 'home' ? 'home' : undefined}>
        <Icon className={styles.icon} aria-hidden="true" />
        <span className={styles.text}>{t(`nav.${key}`)}</span>
      </NavLink>
    </li>
  )

  const newReminder = (
    <button type="button" className={styles.add} onClick={() => setComposing(true)}>
      <Plus className={styles.icon} aria-hidden="true" />
      <span className={styles.addText}>{t('nav.newReminder')}</span>
    </button>
  )

  // celular: o "+" ocupa o espaço do meio (3º de 5), antes do 3º item da barra
  const mobileItems = nav.filter((i) => i.mobile)
  const mid = 2
  const cells = canCompose ? mobileItems.length + 1 : mobileItems.length
  // posição do item ativo em cada leiaute: o "+" ocupa a 3ª casa da barra do celular
  const activeDesktop = nav.findIndex((i) => isActive(i, pathname))
  const activeMobileRaw = mobileItems.findIndex((i) => isActive(i, pathname))
  const activeMobile = activeMobileRaw < 0 ? -1 : canCompose && activeMobileRaw >= mid ? activeMobileRaw + 1 : activeMobileRaw

  return (
    <div className={styles.shell}>
      <nav className={styles.nav} aria-label={t('nav.main')} data-tour="nav">
        <Logo className={styles.brandRail} title={APP_NAME} />
        <ul className={styles.items}>
          {/* o indicador desliga até o item tocado (transform); um por leiaute, porque o celular tem o "+" no meio */}
          <li aria-hidden="true" className={styles.slideM} data-none={activeMobile < 0 || undefined} style={{ '--i': Math.max(activeMobile, 0), '--n': Math.max(cells, 1) } as CSSProperties} />
          <li aria-hidden="true" className={styles.slideD} data-none={activeDesktop < 0 || undefined} style={{ '--i': Math.max(activeDesktop, 0) } as CSSProperties} />
          {nav.flatMap((item) => {
            const cell = link(item)
            return canCompose && item.mobile && mobileItems.indexOf(item) === mid
              ? [<li key="add" className={styles.addCell}>{newReminder}</li>, cell]
              : [cell]
          })}
        </ul>
        {canCompose && <div className={styles.railFoot}>{newReminder}</div>}
      </nav>

      <div className={styles.column}>
        <header className={styles.top}>
          <Logo className={styles.brandMobile} title={APP_NAME} />
          <div className={styles.actions}>
            <NotificationBell count={notices.unread} open={bellOpen} onClick={() => setBellOpen(true)} />
            <UserMenu />
          </div>
        </header>
        <main className={styles.main}>
          <Outlet />
        </main>
      </div>

      <NotificationPanel
        open={bellOpen}
        onOpenChange={setBellOpen}
        items={notices.items}
        loading={notices.loading}
        onRead={notices.markRead}
        onReadAll={notices.markAll}
      />

      {canCompose && me && (
        <Composer
          open={composing}
          onOpenChange={setComposing}
          me={me}
          partner={partner}
          actions={actions}
        />
      )}
    </div>
  )
}
