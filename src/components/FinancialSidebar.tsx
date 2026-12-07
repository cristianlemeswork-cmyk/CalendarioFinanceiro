import { formatCurrency } from '../lib/finance'
import type { CategoryTotal } from '../types/entry'

type FinancialSidebarProps = {
  incomeTotal: number
  expenseTotal: number
  balance: number
  incomeByType: CategoryTotal[]
  expenseByType: CategoryTotal[]
}

export function FinancialSidebar({ incomeTotal, expenseTotal, balance, incomeByType, expenseByType }: FinancialSidebarProps) {
  return (
    <aside className="financial-sidebar" aria-label={'Recebimentos, pagamentos e saldo do m\u00eas'}>
      <div className="side-summary-card receita">
        <span className="side-summary-label">Recebimentos</span>
        <strong className="side-summary-value">+{formatCurrency(incomeTotal)}</strong>
        <div className="category-breakdown">
          {incomeByType.map(({ type, total }) => (
            <div className="category-row" key={type}><span>{type}</span><strong>+{formatCurrency(total)}</strong></div>
          ))}
        </div>
      </div>
      <div className="side-summary-card despesa">
        <span className="side-summary-label">Pagamentos</span>
        <strong className="side-summary-value">{'\u2212' + formatCurrency(expenseTotal)}</strong>
        <div className="category-breakdown">
          {expenseByType.map(({ type, total }) => (
            <div className="category-row" key={type}><span>{type}</span><strong>{'\u2212' + formatCurrency(total)}</strong></div>
          ))}
        </div>
      </div>
      <div className="side-summary-card saldo">
        <span className="side-summary-label">{'Saldo do m\u00eas'}</span>
        <strong className="side-summary-value">{formatCurrency(balance)}</strong>
      </div>
    </aside>
  )
}
