import { useState } from 'react'
import {
  Avatar,
  AvatarPair,
  Button,
  ButtonLink,
  Card,
  Check,
  ChoiceGroup,
  Chip,
  Dialog,
  DialogClose,
  EmptyState,
  Logo,
  Ring,
  Skeleton,
  Switch,
  Tabs,
  Tag,
  TextArea,
  TextField,
  Track,
} from '@/design-system'
import styles from './DesignDemo.module.css'

/**
 * Página interna, só em desenvolvimento (rota /dev/design): lista cada componente do design-system
 * nos dois temas lado a lado, para conferir com o protótipo. Não existe no build de produção.
 */
export function DesignDemo() {
  return (
    <div className={styles.page}>
      <Column scope="dark" title="Noite tinta" />
      <Column scope="light" title="Dia claro" />
    </div>
  )
}

function Column({ scope, title }: { scope: 'light' | 'dark'; title: string }) {
  const [done, setDone] = useState(false)
  const [on, setOn] = useState(true)
  const [tab, setTab] = useState<'a' | 'b' | 'c'>('a')
  const [choice, setChoice] = useState<'me' | 'partner' | 'both'>('partner')
  const [pressed, setPressed] = useState('hoje')
  const [text, setText] = useState('Tirar o frango do freezer')
  const [open, setOpen] = useState(false)

  return (
    <div className={styles.column} data-theme-scope={scope}>
      <h1 className={styles.h1}>{title}</h1>

      <Section name="Logo">
        <div className={styles.row}>
          <Logo className={styles.logo} title="Zoog" />
          <Logo variant="mark" className={styles.mark} />
        </div>
      </Section>

      <Section name="Botões">
        <div className={styles.row}>
          <Button variant="primary">Principal</Button>
          <Button variant="secondary">Secundário</Button>
          <Button variant="inverse">Invertido</Button>
          <Button variant="quiet">Discreto</Button>
          <Button variant="danger">Sair do casal</Button>
          <Button variant="primary" disabled>
            Desabilitado
          </Button>
        </div>
        <div className={styles.row}>
          <Button variant="primary" size="compact">
            Compacto 44
          </Button>
          <Button variant="primary">Padrão 46</Button>
          <Button variant="primary" size="large">
            Grande 52
          </Button>
          <ButtonLink variant="secondary" href="#">
            Link com cara de botão
          </ButtonLink>
        </div>
        <div className={`${styles.row} ${styles.onAccent}`}>
          <Button variant="primary" tone="onAccent">
            Feito
          </Button>
          <Button variant="secondary" tone="onAccent">
            Adiar 1 h
          </Button>
        </div>
      </Section>

      <Section name="Chips, abas e escolhas">
        <div className={styles.row}>
          {['hoje', 'noite', 'amanha'].map((k) => (
            <Chip key={k} pressed={pressed === k} onClick={() => setPressed(k)}>
              {k === 'hoje' ? 'Hoje, 12:30' : k === 'noite' ? 'Hoje à noite' : 'Amanhã cedo'}
            </Chip>
          ))}
          <Chip>Adiar</Chip>
        </div>
        <Tabs
          label="Abas"
          tabs={[
            { value: 'a', label: 'Gastos' },
            { value: 'b', label: 'Saldo' },
            { value: 'c', label: 'Contas' },
          ]}
          value={tab}
          onChange={setTab}
        >
          <p className={styles.soft}>Painel da aba {tab}.</p>
        </Tabs>
        <ChoiceGroup
          legend="Para quem"
          options={[
            { value: 'me', label: 'Para mim' },
            { value: 'partner', label: 'Para Leo' },
            { value: 'both', label: 'Para os dois' },
          ]}
          value={choice}
          onChange={setChoice}
        />
      </Section>

      <Section name="Campos">
        <TextField label="O que lembrar?" value={text} onChange={(e) => setText(e.target.value)} />
        <TextField label="Com erro" defaultValue="abc" error="Confira os dados e tente de novo." />
        <TextArea label="Texto longo" value={text} onChange={(e) => setText(e.target.value)} maxLength={200} />
      </Section>

      <Section name="Check, chave, tag e faixa">
        <div className={styles.row}>
          <Check checked={done} onCheckedChange={setDone} label="Concluir: Buscar encomenda" />
          <Check checked label="Reabrir: Pagar o IPTU" />
          <Switch checked={on} onCheckedChange={setOn} label="Avisos neste aparelho" />
          <Switch checked={false} label="Menos movimento" />
        </div>
        <div className={styles.row}>
          <Tag>do casal</Tag>
          <Tag variant="hot">vence hoje</Tag>
          <Tag variant="me">só você</Tag>
          <Tag variant="partner">de Leo · você lê</Tag>
        </div>
        <Track value={68} label="68% do orçamento" />
        <Track value={62} variant="duo" size="lg" label="62% da meta" />
      </Section>

      <Section name="Avatares e anel">
        <div className={styles.row}>
          <Avatar name="Ana" />
          <Avatar name="Leo" tone="partner" />
          <AvatarPair me="Ana" partner="Leo" />
          <Avatar name="" />
          <Ring done={2} total={5} label="2 de 5 feitos hoje" caption="feitos" />
        </div>
      </Section>

      <Section name="Cards">
        <Card title="Tarefas de hoje" aside={<Tag>2</Tag>}>
          <p className={styles.soft}>Conteúdo do card, raio 24.</p>
        </Card>
        <Card title="Acerto de novembro" large>
          <p className={styles.soft}>Card grande, raio 28.</p>
        </Card>
        <Card title="Próximo" tone="hot">
          <p>Tirar o frango do freezer</p>
        </Card>
        <EmptyState title="Nada por aqui" body="Quando algo chegar, aparece neste lugar." />
        <div className={styles.skeletons}>
          <Skeleton height="3rem" />
          <Skeleton height="3rem" />
        </div>
      </Section>

      <Section name="Folha / diálogo">
        <Button variant="primary" onClick={() => setOpen(true)}>
          Abrir folha
        </Button>
        <Dialog open={open} onOpenChange={setOpen} title="Novo lembrete">
          <TextField label="O que lembrar?" defaultValue="Tirar o frango do freezer" />
          <DialogClose asChild>
            <Button variant="primary" size="large" className={styles.full}>
              Criar lembrete
            </Button>
          </DialogClose>
        </Dialog>
      </Section>
    </div>
  )
}

function Section({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <section className={styles.section}>
      <h2 className={styles.h2}>{name}</h2>
      {children}
    </section>
  )
}
