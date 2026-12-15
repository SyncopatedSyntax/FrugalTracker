import { describe, expect, it } from 'vitest'
import { BENCHMARK_LINES } from './benchmarkData'
import {
  benchmarkFor,
  compare,
  DEFAULT_PROFILE,
  unmatchedCategories,
  type BenchmarkProfile,
} from './vancouverBenchmark'

const plain: BenchmarkProfile = { ...DEFAULT_PROFILE, metroUplift: false }

describe('benchmarkFor', () => {
  it('with no lens and no uplift, is the BC figure carried to today', () => {
    const rows = benchmarkFor(plain, 'bc')
    for (const line of BENCHMARK_LINES) {
      const row = rows.find((r) => r.key === line.key)!
      expect(row.monthly).toBeCloseTo((line.bcAnnual2023 * line.cpiToNow) / 12, 6)
    }
  })

  it('applies exactly one population factor, never a stack of them', () => {
    const full: BenchmarkProfile = {
      quintile: 'q5', householdType: 'coupleKids', tenure: 'ownerMortgage',
      age: 'age40to54', metroUplift: false, comfort: 'managing',
    }
    const housing = (lens: Parameters<typeof benchmarkFor>[1]) =>
      benchmarkFor(full, lens).find((r) => r.key === 'housing')!.monthly
    const base = benchmarkFor(plain, 'bc').find((r) => r.key === 'housing')!.monthly

    // Each lens moves the figure on its own...
    expect(housing('tenure') / base).toBeCloseTo(1.57, 2)
    expect(housing('income') / base).toBeCloseTo(1.64, 2)
    // ...and never compounds: the worst single lens stays far below the
    // product of all four, which is the bug this design exists to avoid.
    const product = 1.64 * 1.37 * 1.57 * 1.277
    expect(Math.max(housing('tenure'), housing('income')) / base).toBeLessThan(product / 2)
  })

  it('adds the metro uplift on top of the lens', () => {
    const p: BenchmarkProfile = { ...DEFAULT_PROFILE, tenure: 'renter', metroUplift: true }
    const off = benchmarkFor({ ...p, metroUplift: false }, 'tenure').find((r) => r.key === 'housing')!
    const on = benchmarkFor(p, 'tenure').find((r) => r.key === 'housing')!
    expect(on.monthly / off.monthly).toBeCloseTo(1.161, 3)
  })

  it('shows its working', () => {
    const rows = benchmarkFor({ ...DEFAULT_PROFILE, quintile: 'q2' }, 'income')
    const labels = rows.find((r) => r.key === 'groceries')!.factors.map((f) => f.label)
    expect(labels).toContain('My income bracket')
    expect(labels).toContain('2023 to today')
  })
})

describe('compare', () => {
  it('sums several app categories into one benchmark line', () => {
    const spend = new Map([['Dining Out', 300], ['Coffee', 60], ['Groceries', 700]])
    const rows = compare(plain, 'bc', spend)
    const dining = rows.find((r) => r.key === 'dining')!
    expect(dining.actual).toBe(360)
    expect(dining.from.sort()).toEqual(['Coffee', 'Dining Out'])
  })

  it('reports a ratio against the benchmark', () => {
    const rows = compare(plain, 'bc', new Map([['Groceries', 1000]]))
    const g = rows.find((r) => r.key === 'groceries')!
    expect(g.ratio).toBeCloseTo(1000 / g.monthly, 6)
  })

  it('leaves unmapped categories at zero rather than inventing a match', () => {
    const rows = compare(plain, 'bc', new Map([['Crypto gambling', 999]]))
    expect(rows.every((r) => r.actual === 0)).toBe(true)
    expect(unmatchedCategories(new Map([['Crypto gambling', 999]]))).toEqual(['Crypto gambling'])
  })
})

describe('plausibility', () => {
  it('puts a Vancouver mortgage-holder household in a believable range', () => {
    const p: BenchmarkProfile = { ...DEFAULT_PROFILE, tenure: 'ownerMortgage', metroUplift: true }
    const rows = benchmarkFor(p, 'tenure')
    const housing = rows.find((r) => r.key === 'housing')!.monthly
    const groceries = rows.find((r) => r.key === 'groceries')!.monthly
    // Shelter for a mortgage household in a big city: high, but not absurd.
    expect(housing).toBeGreaterThan(2500)
    expect(housing).toBeLessThan(5000)
    expect(groceries).toBeGreaterThan(600)
    expect(groceries).toBeLessThan(1400)
  })
})
