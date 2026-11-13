import { useState } from 'react'
import type { ReactNode } from 'react'
import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Avatar, Button, ButtonLink, Card, Dialog, DialogClose, TextField } from '@/design-system'
import { errorMessage } from '@/shared/api/errorMessage'
import styles from './ProfilePage.module.css'
import { isValidZone } from './timezones'
import { ZonePicker } from './ZonePicker'

type Mutation<V> = { mutate: (vars: V, o?: { onSuccess?: () => void }) => void; isPending: boolean; error: unknown; isSuccess: boolean }

type Props = {
  me: { name: string; email: string; timezone: string }
  /** vem de `useUpdateProfile`; o fuso é o nome IANA escolhido */
  update: Mutation<{ name?: string; timezone?: string }>
  /** vem de `useLeaveHousehold`; sem casal, a pessoa não tem o que sair */
  leave?: Mutation<void>
  /** com Finanças ligado: link para baixar a cópia dos dados antes de sair (a promessa do produto a quem sai) */
  exportHref?: string
  /** com Metas ligado: a cópia das metas que a pessoa pode ver (as pessoais dela e as do casal) */
  goalsExportHref?: string
  /** preferências do aparelho (tema, movimento), montadas por quem compõe a rota */
  preferences?: ReactNode
}

export function ProfilePage({ me, update, leave, exportHref, goalsExportHref, preferences }: Props) {
  const { t } = useTranslation('profile')
  const { t: tc } = useTranslation('common')
  const [name, setName] = useState(me.name)
  const [zone, setZone] = useState(me.timezone)
  const [confirming, setConfirming] = useState(false)

  function saveName(e: FormEvent) {
    e.preventDefault()
    update.mutate({ name: name.trim() })
  }

  function saveZone(e: FormEvent) {
    e.preventDefault()
    update.mutate({ timezone: zone })
  }

  return (
    <div className={styles.page}>
      <div className={styles.col}>
      <header className={styles.hero}>
        <Avatar name={me.name} className={styles.avatar} />
        <div>
          <h1 className={styles.title}>{me.name}</h1>
          <p className={styles.email}>{me.email}</p>
        </div>
      </header>

      <Card title={t('name.title')}>
        <form className={styles.form} onSubmit={saveName}>
          <TextField label={t('name.label')} value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} />
          <div>
            <Button type="submit" variant="primary" loading={update.isPending} disabled={!name.trim() || name.trim() === me.name}>
              {t('save')}
            </Button>
          </div>
        </form>
      </Card>

      <Card title={t('zone.title')}>
        <form className={styles.form} onSubmit={saveZone}>
          <p className={styles.lead}>{t('zone.lead')}</p>
          <ZonePicker label={t('zone.label')} value={zone} onChange={setZone} />
          <div>
            <Button type="submit" variant="primary" loading={update.isPending} disabled={zone === me.timezone || !isValidZone(zone)}>
              {t('save')}
            </Button>
          </div>
        </form>
      </Card>

      </div>

      <div className={styles.col}>
      {preferences}

      {update.error != null && (
        <p className={styles.error} role="alert">
          {errorMessage(tc, update.error)}
        </p>
      )}
      {update.isSuccess && !update.isPending && update.error == null && (
        <p className={styles.saved} role="status">
          {t('saved')}
        </p>
      )}

      {leave && (
        <Card title={t('leave.title')}>
          <p className={styles.lead}>{t('leave.lead')}</p>
          <div>
            <Button variant="danger" onClick={() => setConfirming(true)}>
              {t('leave.action')}
            </Button>
          </div>
        </Card>
      )}

      </div>

      {leave && (
        <Dialog open={confirming} onOpenChange={setConfirming} title={t('leave.confirmTitle')}>
          <div className={styles.form}>
            <ul className={styles.consequences}>
              <li>{t('leave.keep')}</li>
              <li>{t('leave.takes')}</li>
              <li>{t('leave.cancels')}</li>
              {exportHref && <li>{t('leave.financeSettle')}</li>}
              <li>{t('leave.final')}</li>
            </ul>
            {exportHref && (
              <div>
                <ButtonLink href={exportHref} download>
                  {t('leave.download')}
                </ButtonLink>
              </div>
            )}
            {goalsExportHref && (
              <div>
                <ButtonLink href={goalsExportHref} download>
                  {t('leave.downloadGoals')}
                </ButtonLink>
              </div>
            )}
            {leave.error != null && (
              <p className={styles.error} role="alert">
                {errorMessage(tc, leave.error)}
              </p>
            )}
            <div className={styles.footer}>
              <DialogClose asChild>
                <Button variant="quiet">{tc('actions.cancel')}</Button>
              </DialogClose>
              <Button variant="danger" loading={leave.isPending} onClick={() => leave.mutate(undefined, { onSuccess: () => setConfirming(false) })}>
                {t('leave.confirm')}
              </Button>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  )
}
