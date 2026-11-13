import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { NowPair } from './NowPair'

afterEach(() => vi.unstubAllGlobals())

const occ = (over: object) => ({
  block_id: 'b',
  owner_id: 'other',
  owner_name: 'Bia',
  title: 'Aula',
  category: 'study',
  location: '',
  busy: false,
  start_at: '2026-11-13T12:00:00Z',
  end_at: '2026-11-13T14:00:00Z',
  exception: false,
  ...over,
})

function renderPair(now: unknown[]) {
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, json: async () => now })))
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={qc}>
      <NowPair meId="me" partnerName="Bia" timezone="America/Sao_Paulo" />
    </QueryClientProvider>,
  )
}

describe('NowPair', () => {
  it('mostra "Você agora" e "{parceiro} agora" com o que cada um faz', async () => {
    renderPair([
      { user_id: 'me', name: 'Ana', now: null },
      { user_id: 'other', name: 'Bia', now: occ({}) },
    ])
    expect(await screen.findByText('Você agora')).toBeInTheDocument()
    expect(screen.getByText('Bia agora')).toBeInTheDocument()
    expect(screen.getByText('Livre agora')).toBeInTheDocument()
    expect(screen.getByText(/Aula até/)).toBeInTheDocument()
  })

  it('bloco privado do parceiro chega como "ocupado", sem título', async () => {
    renderPair([
      { user_id: 'me', name: 'Ana', now: null },
      { user_id: 'other', name: 'Bia', now: occ({ busy: true, title: '' }) },
    ])
    expect(await screen.findByText(/Ocupado até/)).toBeInTheDocument()
    expect(screen.queryByText(/Aula/)).not.toBeInTheDocument()
  })
})
