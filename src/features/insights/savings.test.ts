import { describe, expect, it } from 'vitest'
import type { Category, Transaction } from '@/db/types'
import {
  baseline,
  billRows,
  missingBills,
  monthList,
  monthSummary,
  rateOf,
  seasonalMonths,
  trailingYear,
  yearSummary,
  type SavingsConfig,
} from './savings'

let n = 0
function tx(o: Partial<Transaction>): Transaction {
  const amount = o.amount ?? o.baseAmount ?? 100
  return {
    id: `t${n++}`,
    type: 'expense',
    amount,
    currency: 'CAD',
    categoryId: 'food',
    note: '',
    tags: [],
    date: '2026-01-01',
    createdAt: 0,
    updatedAt: 0,
    baseAmount: amount,
    baseRate: 1,
    ...o,
  }
}

const cats = new Map<string, Category>([
  ['house', { id: 'house', name: 'House' } as Category],
  ['car', { id: 'car', name: 'Car' } as Category],
])

const cfg: SavingsConfig = {
  target: 0.2,
  spreadBills: true,
  billTags: ['tax', 'propertytax', 'insurance'],
  oneOffMin: 500,
}

/** Everyday spending as ten small purchases, so none reads as a one-off. */
function spend(out: Transaction[], total: number, month: string) {
  for (let d = 1; d <= 10; d++) out.push(tx({ amount: total / 10, date: `${month}-${String(d).padStart(2, '0')}` }))
}

/** 2025 in full plus 2026 up to June 20: $5,000 pay mid-month, $3,000
 * everyday spending, car insurance in March, property tax in late June, and
 * a $1,000-heavier December. */
function data(): Transaction[] {
  const out: Transaction[] = []
  for (let m = 1; m <= 12; m++) {
    const mm = String(m).padStart(2, '0')
    out.push(tx({ type: 'income', amount: 5000, date: `2025-${mm}-15`, categoryId: 'pay' }))
    spend(out, m === 12 ? 4000 : 3000, `2025-${mm}`)
  }
  out.push(tx({ amount: 1200, date: '2025-03-05', categoryId: 'car', tags: ['insurance'], note: 'Car insurance' }))
  out.push(tx({ amount: 2400, date: '2025-06-25', categoryId: 'house', tags: ['propertytax'] }))
  for (let m = 1; m <= 6; m++) {
    const mm = String(m).padStart(2, '0')
    out.push(tx({ type: 'income', amount: 5000, date: `2026-${mm}-15`, categoryId: 'pay' }))
    spend(out, m === 6 ? 1500 : 3000, `2026-${mm}`)
  }
  out.push(tx({ amount: 1200, date: '2026-03-04', categoryId: 'car', tags: ['insurance'], note: 'Car insurance #car' }))
  out.push(tx({ amount: 700, date: '2026-06-12', note: 'New fridge' }))
  return out
}

const TODAY = '2026-06-20'

describe('rateOf', () => {
  it('is the share of income kept', () => {
    expect(rateOf(1000, 800)).toBeCloseTo(0.2)
    expect(rateOf(1000, 1200)).toBeCloseTo(-0.2)
  })
  it('is null without income', () => {
    expect(rateOf(0, 100)).toBeNull()
  })
})

describe('trailingYear', () => {
  it('keeps the day of month rather than snapping to the 1st', () => {
    expect(trailingYear('2026-06-20')).toEqual({ from: '2025-06-21', to: '2026-06-20' })
    expect(trailingYear('2026-12-31')).toEqual({ from: '2026-01-01', to: '2026-12-31' })
  })
})

describe('baseline', () => {
  it('averages a full year and spreads the bills across it', () => {
    const b = baseline(data(), '2025-12-31', '2025-01-10', cfg)
    expect(b.months).toBe(12)
    expect(b.avgIncome).toBeCloseTo(5000)
    expect(b.setAside).toBeCloseTo(300) // (1,200 + 2,400) / 12
    expect(b.usualEveryday).toBe(3000) // median, so December's spike doesn't move it
  })

  it("shortens to the history a new user has, so averages aren't diluted", () => {
    const txs = [
      tx({ type: 'income', amount: 4000, date: '2026-04-15' }),
      tx({ type: 'income', amount: 4000, date: '2026-05-15' }),
    ]
    const b = baseline(txs, '2026-05-31', '2026-04-01', cfg)
    expect(b.months).toBe(2)
    expect(b.avgIncome).toBeCloseTo(4000)
  })
})

describe('billRows', () => {
  it('groups bills by kind and says whether each is paid this year', () => {
    const rows = billRows(data(), TODAY, cfg, cats)
    expect(rows.map((r) => [r.label, r.status, r.total])).toEqual([
      ['House · #propertytax', 'due', 2400],
      ['Car insurance', 'paid', 1200],
    ])
    expect(rows[0].months).toEqual([5])
  })

  it('flags a bill whose month has passed with nothing logged this year', () => {
    const txs = data().filter((t) => !(t.tags.includes('insurance') && t.date.startsWith('2026')))
    const rows = billRows(txs, TODAY, cfg, cats)
    expect(rows.find((r) => r.key === 'car|insurance')?.status).toBe('missing')
    expect(missingBills(txs, 2026, 5, cfg, cats).map((b) => b.label)).toEqual(['Car insurance'])
  })
})

describe('seasonalMonths', () => {
  it('finds months well over a usual month', () => {
    expect(seasonalMonths(data(), '2025-12-31', '2025-01-10', cfg)).toEqual([{ month: 11, over: 1000 }])
  })
})

describe('yearSummary', () => {
  it('reports the year so far, what is left, and the bills to come', () => {
    const s = yearSummary(data(), 2026, TODAY, '2025-01-10', cfg, cats)
    expect(s.isCurrent).toBe(true)
    expect(s.income).toBe(30000)
    expect(s.expense).toBe(3000 * 5 + 1500 + 1200 + 700)
    expect(s.upcoming.map((b) => [b.label, b.amount])).toEqual([['House · #propertytax', 2400]])
    expect(s.missing).toEqual([])
    expect(s.oneOffs.map((t) => t.note)).toEqual(['New fridge'])
    // Last December counts as a busier month when looking at this year.
    expect(s.seasonal.map((m) => m.month)).toEqual([11])

    // Pay to come is the average month over the days left.
    const expectedIncome = (5000 * 12 * 194) / 365
    expect(s.leftForYear).toBeCloseTo((30000 + expectedIncome) * 0.8 - s.expense - 2400, 0)
  })

  it('has no "left" figure without a target, or for a past year', () => {
    expect(yearSummary(data(), 2026, TODAY, '2025-01-10', { ...cfg, target: null }, cats).leftForYear).toBeNull()
    const past = yearSummary(data(), 2025, TODAY, '2025-01-10', cfg, cats)
    expect(past.isCurrent).toBe(false)
    expect(past.leftForYear).toBeNull()
    expect(past.rate).toBeCloseTo((60000 - 37000 - 3600) / 60000)
  })
})

describe('monthSummary', () => {
  it('measures everyday spending against a limit that sets aside for bills', () => {
    const s = monthSummary(data(), 2026, 5, TODAY, '2025-01-10', cfg, cats)
    expect(s.isCurrent).toBe(true)
    expect(s.dayOfMonth).toBe(20)
    expect(s.spent).toBe(1500 + 700)
    // The year before June: income 5,000 a month, bills 3,600 a year.
    expect(s.avgIncome).toBeCloseTo(5000)
    expect(s.budget).toBeCloseTo(5000 * 0.8 - 3600 / 12)
    expect(s.left).toBeCloseTo((s.budget ?? 0) - 2200)
    expect(s.billsExpected.map((b) => b.label)).toEqual(['House · #propertytax'])
  })

  it('counts bills against the month when spreading is off', () => {
    const s = monthSummary(data(), 2026, 2, TODAY, '2025-01-10', { ...cfg, spreadBills: false }, cats)
    expect(s.spent).toBe(3000 + 1200)
    expect(s.budget).toBeCloseTo(5000 * 0.8)
    expect(s.billsLogged.map((b) => b.label)).toEqual(['Car insurance'])
  })

  it('remembers last year ran over in the same month', () => {
    const s = monthSummary(data(), 2026, 11, '2026-12-05', '2025-01-10', cfg, cats)
    expect(s.seasonalOver).toBe(1000)
  })
})

describe('monthList', () => {
  it('reads naturally', () => {
    expect(monthList([2])).toBe('Mar')
    expect(monthList([2, 5, 8])).toBe('Mar, Jun and Sep')
  })
})

describe('oneOffs', () => {
  it('leaves out big spending that repeats every month, like rent', () => {
    const txs: Transaction[] = []
    for (let m = 1; m <= 6; m++) txs.push(tx({ amount: 1500, note: 'Rent', date: `2026-0${m}-01` }))
    txs.push(tx({ amount: 900, note: 'Sofa', date: '2026-05-20' }))
    const s = yearSummary(txs, 2026, TODAY, '2026-01-01', cfg, cats)
    expect(s.oneOffs.map((t) => t.note)).toEqual(['Sofa'])
  })
})
