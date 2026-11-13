import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { NotificationBell } from './NotificationBell'


describe('NotificationBell', () => {
  it('sem avisos: sem selo e nome sem número', () => {
    render(<NotificationBell count={0} />)
    expect(screen.getByRole('button').textContent).toBe('')
  })

  it('mostra a contagem, com "9+" a partir de 10, e o nome acessível traz o número', () => {
    const { rerender } = render(<NotificationBell count={3} />)
    expect(screen.getByRole('button').textContent).toBe('3')
    expect(screen.getByRole('button').getAttribute('aria-label')).toMatch(/3/)
    rerender(<NotificationBell count={12} />)
    expect(screen.getByRole('button').textContent).toBe('9+')
  })

  it('anuncia só quando a contagem aumenta, em região educada', () => {
    const { rerender } = render(<NotificationBell count={1} />)
    const live = screen.getByRole('status')
    expect(live.getAttribute('aria-live')).toBe('polite')
    expect(live.textContent).toBe('')
    rerender(<NotificationBell count={3} />)
    expect(live.textContent).toMatch(/2/)
    rerender(<NotificationBell count={2} />)
    expect(live.textContent).toBe('')
  })
})
