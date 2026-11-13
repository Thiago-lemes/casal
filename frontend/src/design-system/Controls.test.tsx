import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Avatar, AvatarPair, Button, ButtonLink, Check, ChoiceGroup, Chip, Ring, Switch, Tabs, Tag, Track } from '@/design-system'

describe('Check', () => {
  it('é uma caixa marcável com nome e avisa o novo valor ao clicar', async () => {
    const onChange = vi.fn()
    render(<Check checked={false} onCheckedChange={onChange} label="Concluir: Buscar encomenda" />)
    const box = screen.getByRole('checkbox', { name: 'Concluir: Buscar encomenda' })
    expect(box).toHaveAttribute('aria-checked', 'false')
    await userEvent.click(box)
    expect(onChange).toHaveBeenCalledWith(true)
  })

  it('marcado, clicar devolve false', async () => {
    const onChange = vi.fn()
    render(<Check checked onCheckedChange={onChange} label="Reabrir" />)
    await userEvent.click(screen.getByRole('checkbox', { name: 'Reabrir' }))
    expect(onChange).toHaveBeenCalledWith(false)
  })

  it('desabilitado, não avisa nada', async () => {
    const onChange = vi.fn()
    render(<Check checked={false} onCheckedChange={onChange} label="x" disabled />)
    await userEvent.click(screen.getByRole('checkbox'))
    expect(onChange).not.toHaveBeenCalled()
  })
})

describe('Switch', () => {
  it('liga e desliga como uma chave', async () => {
    function Harness() {
      const [on, setOn] = useState(false)
      return <Switch checked={on} onCheckedChange={setOn} label="Avisos neste aparelho" />
    }
    render(<Harness />)
    const sw = screen.getByRole('switch', { name: 'Avisos neste aparelho' })
    expect(sw).toHaveAttribute('aria-checked', 'false')
    await userEvent.click(sw)
    expect(sw).toHaveAttribute('aria-checked', 'true')
    await userEvent.keyboard(' ')
    expect(sw).toHaveAttribute('aria-checked', 'false')
  })
})

describe('Chip', () => {
  it('chip de escolha leva aria-pressed', () => {
    render(
      <>
        <Chip pressed>Hoje</Chip>
        <Chip pressed={false}>Amanhã</Chip>
      </>,
    )
    expect(screen.getByRole('button', { name: 'Hoje' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Amanhã' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('chip de ação não finge ser um botão de ligar/desligar', () => {
    render(<Chip>Adiar</Chip>)
    expect(screen.getByRole('button', { name: 'Adiar' })).not.toHaveAttribute('aria-pressed')
  })
})

describe('ChoiceGroup e Tabs (agora em formato de chip)', () => {
  it('ChoiceGroup continua sendo um grupo de rádios', async () => {
    const onChange = vi.fn()
    render(
      <ChoiceGroup
        legend="Para quem"
        options={[
          { value: 'me', label: 'Para mim' },
          { value: 'partner', label: 'Para Leo' },
        ]}
        value="me"
        onChange={onChange}
      />,
    )
    expect(screen.getByRole('radio', { name: 'Para mim' })).toBeChecked()
    await userEvent.click(screen.getByRole('radio', { name: 'Para Leo' }))
    expect(onChange).toHaveBeenCalledWith('partner')
  })

  it('Tabs continua movendo a seleção com as setas', async () => {
    function Harness() {
      const [v, setV] = useState<'a' | 'b'>('a')
      return (
        <Tabs
          label="Abas"
          tabs={[
            { value: 'a', label: 'Gastos' },
            { value: 'b', label: 'Saldo' },
          ]}
          value={v}
          onChange={setV}
        >
          <p>painel</p>
        </Tabs>
      )
    }
    render(<Harness />)
    const first = screen.getByRole('tab', { name: 'Gastos' })
    first.focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Saldo' })).toHaveAttribute('aria-selected', 'true')
  })
})

describe('Track', () => {
  it('com rótulo é uma barra de progresso, com o valor limitado a 0–100', () => {
    render(<Track value={140} label="Meta" />)
    const bar = screen.getByRole('progressbar', { name: 'Meta' })
    expect(bar).toHaveAttribute('aria-valuenow', '100')
  })

  it('sem rótulo é só decoração', () => {
    const { container } = render(<Track value={40} />)
    expect(screen.queryByRole('progressbar')).toBeNull()
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true')
  })
})

describe('Ring', () => {
  it('diz o progresso ao leitor de tela e mostra feitos/total', () => {
    const { container } = render(<Ring done={2} total={5} label="2 de 5 feitos hoje" caption="feitos" />)
    expect(screen.getByRole('img', { name: '2 de 5 feitos hoje' })).toBeInTheDocument()
    expect(container).toHaveTextContent('2/5')
    expect(container).toHaveTextContent('feitos')
  })

  it('o arco cobre a fração concluída da circunferência', () => {
    const { container } = render(<Ring done={1} total={4} label="x" caption="feitos" />)
    const arc = container.querySelectorAll('circle')[1]
    const circumference = 2 * Math.PI * 40
    expect(arc.style.strokeDasharray).toBe(`${circumference * 0.25} ${circumference}`)
  })

  it('sem nada para fazer o arco fica vazio em vez de quebrar', () => {
    const { container } = render(<Ring done={0} total={0} label="x" caption="feitos" />)
    expect(container.querySelectorAll('circle')[1].style.strokeDasharray).toBe(`0 ${2 * Math.PI * 40}`)
  })
})

describe('Tag', () => {
  it('leva sempre o texto', () => {
    render(<Tag variant="hot">vence hoje</Tag>)
    expect(screen.getByText('vence hoje')).toBeInTheDocument()
  })
})

describe('Avatar', () => {
  it('mostra as iniciais e "?" sem nome', () => {
    const { container } = render(
      <>
        <Avatar name="Ana Souza" />
        <Avatar name="" />
      </>,
    )
    expect(container).toHaveTextContent('AS')
    expect(container).toHaveTextContent('?')
  })

  it('o par mostra os dois, na ordem eu e parceiro', () => {
    const { container } = render(<AvatarPair me="Ana" partner="Leo" />)
    expect(container.textContent).toBe('AL')
  })

  it('sem parceiro, o par é só um avatar', () => {
    const { container } = render(<AvatarPair me="Ana" />)
    expect(container.textContent).toBe('A')
  })
})

describe('Button', () => {
  it('variante invertida, tamanho grande e tom sobre o laranja entram nas classes', () => {
    render(
      <>
        <Button variant="inverse">A</Button>
        <Button size="large">B</Button>
        <Button variant="primary" tone="onAccent">
          C
        </Button>
      </>,
    )
    expect(screen.getByRole('button', { name: 'A' }).className).toMatch(/inverse/)
    expect(screen.getByRole('button', { name: 'B' }).className).toMatch(/large/)
    expect(screen.getByRole('button', { name: 'C' }).className).toMatch(/onAccent/)
  })

  it('carregando, fica ocupado e desabilitado', () => {
    render(<Button loading>Salvar</Button>)
    const b = screen.getByRole('button', { name: 'Salvar' })
    expect(b).toBeDisabled()
    expect(b).toHaveAttribute('aria-busy', 'true')
  })

  it('o link com cara de botão é um só elemento interativo', () => {
    render(
      <ButtonLink href="/x" variant="primary">
        Baixar
      </ButtonLink>,
    )
    expect(screen.getByRole('link', { name: 'Baixar' })).toHaveAttribute('href', '/x')
    expect(screen.queryByRole('button')).toBeNull()
  })
})
