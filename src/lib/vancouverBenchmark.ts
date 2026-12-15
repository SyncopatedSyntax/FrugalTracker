/**
 * Turns the published StatCan figures in `benchmarkData.ts` into a per-category
 * monthly benchmark for one household, and compares real spending against it.
 *
 * The honest framing matters here: this is a constructed estimate, not a
 * Vancouver lookup table (see benchmarkData.ts for why one does not exist).
 * Every row therefore carries the factors that produced it, so the UI can show
 * its working rather than asserting a number.
 */
import {
  AGE_BAND,
  AREA_SIZE,
  BENCHMARK_LINES,
  HOUSEHOLD_TYPE,
  QUINTILE_BC,
  TENURE,
  type BenchmarkLine,
  type FactorSet,
} from './benchmarkData'

export type QuintileKey = 'q1' | 'q2' | 'q3' | 'q4' | 'q5'
export type HouseholdTypeKey =
  | 'one' | 'coupleNoKids' | 'coupleKids' | 'coupleOther' | 'loneParent' | 'otherHh'
export type TenureKey = 'ownerMortgage' | 'ownerOutright' | 'renter'
export type AgeKey = 'under30' | 'age30s' | 'age40to54' | 'age55to64' | 'age65plus'
/** Self-rated, and deliberately NOT part of the arithmetic — see `comfort`. */
export type ComfortKey = 'stretched' | 'managing' | 'comfortable' | 'veryComfortable'

export interface BenchmarkProfile {
  quintile: QuintileKey | null
  householdType: HouseholdTypeKey | null
  tenure: TenureKey | null
  age: AgeKey | null
  /** Apply the 1,000,000+ population-centre uplift. Off by default: BC's own
   * baseline already leans urban, so applying it in full overstates. */
  metroUplift: boolean
  /** Shifts how the result is worded, never what it computes. "Above average"
   * is only a problem relative to how the household actually feels about its
   * money, and StatCan has no variable for that. */
  comfort: ComfortKey
}

export const DEFAULT_PROFILE: BenchmarkProfile = {
  quintile: null,
  householdType: null,
  tenure: null,
  age: null,
  metroUplift: true,
  comfort: 'managing',
}

/** Which single published cut the household is being compared against.
 *
 * ONE AT A TIME, ON PURPOSE. Income quintile, household type, tenure and age
 * are *marginal* cuts of the same population, and they overlap heavily — a
 * couple with children is disproportionately a mortgage-holder in their
 * forties in an upper quintile. Multiplying their factors together treats
 * them as independent and compounds the same effect four times: for that
 * household it values shelter at about $7,800 a month, which is not a real
 * number. Picking one lens keeps every figure a comparison StatCan actually
 * publishes, and the UI offers the others alongside rather than stacking them.
 *
 * Inflation and the metro uplift are different: time and geography are not
 * cuts of the population, so they are applied on top of whichever lens. */
export type Lens = 'bc' | 'income' | 'household' | 'tenure' | 'age'

export const LENS_LABELS: Record<Lens, string> = {
  bc: 'All BC households',
  income: 'My income bracket',
  household: 'My household type',
  tenure: 'Owners / renters like me',
  age: 'My age group',
}

export interface AppliedFactor {
  label: string
  value: number
}

export interface BenchmarkRow {
  key: string
  label: string
  /** Benchmark spend for this household, $/month in current dollars. */
  monthly: number
  /** BC average $/month, 2023, before any adjustment. */
  baseMonthly: number
  factors: AppliedFactor[]
}

function factor(set: FactorSet | undefined, line: BenchmarkLine): number {
  return set?.[line.group] ?? 1
}

/** The factor set for a lens, or undefined when the profile has not said. */
function lensSet(profile: BenchmarkProfile, lens: Lens): FactorSet | undefined {
  if (lens === 'income') return profile.quintile ? QUINTILE_BC[profile.quintile] : undefined
  if (lens === 'household') return profile.householdType ? HOUSEHOLD_TYPE[profile.householdType] : undefined
  if (lens === 'tenure') return profile.tenure ? TENURE[profile.tenure] : undefined
  if (lens === 'age') return profile.age ? AGE_BAND[profile.age] : undefined
  return undefined
}

/** Per-category monthly benchmark for one lens, in current dollars. */
export function benchmarkFor(profile: BenchmarkProfile, lens: Lens): BenchmarkRow[] {
  const set = lensSet(profile, lens)
  return BENCHMARK_LINES.map((line) => {
    const applied: AppliedFactor[] = []
    const push = (label: string, value: number) => {
      if (value !== 1) applied.push({ label, value })
    }

    const p = set ? factor(set, line) : 1
    const m = profile.metroUplift ? factor(AREA_SIZE.metro1m, line) : 1

    push(LENS_LABELS[lens], p)
    push('Big-city uplift', m)
    push('2023 to today', line.cpiToNow)

    const annual = line.bcAnnual2023 * p * m * line.cpiToNow
    return {
      key: line.key,
      label: line.label,
      monthly: annual / 12,
      baseMonthly: line.bcAnnual2023 / 12,
      factors: applied,
    }
  })
}

/**
 * Which benchmark line a FrugalTracker category is compared against. Several
 * categories can share a line (Coffee and Dining Out are both restaurant
 * spending to StatCan), so the comparison sums the app's categories per line
 * rather than matching one to one.
 */
export const CATEGORY_TO_LINE: Record<string, string> = {
  Groceries: 'groceries',
  'Dining Out': 'dining',
  Coffee: 'dining',
  Transport: 'transport',
  Rent: 'housing',
  Mortgage: 'housing',
  Utilities: 'utilities',
  Subscriptions: 'comms',
  Entertainment: 'recreation',
  Shopping: 'clothing',
  'Health & Fitness': 'health',
  Health: 'health',
  Travel: 'travel',
  'Personal Care': 'personal',
  'Gifts & Donations': 'gifts',
  Gifts: 'gifts',
  Education: 'education',
}

export interface ComparisonRow extends BenchmarkRow {
  /** The household's own $/month for the categories mapped to this line. */
  actual: number
  /** actual / monthly, or null when the benchmark is zero. */
  ratio: number | null
  /** App categories that fed `actual` — so a surprising row can be traced. */
  from: string[]
}

/** Joins per-category monthly spend to the benchmark. `spendByCategory` is
 * $/month in the same currency as the benchmark (assumed CAD). */
export function compare(
  profile: BenchmarkProfile,
  lens: Lens,
  spendByCategory: Map<string, number>,
): ComparisonRow[] {
  const actualByLine = new Map<string, { total: number; from: string[] }>()
  for (const [category, amount] of spendByCategory) {
    const line = CATEGORY_TO_LINE[category]
    if (!line) continue
    const e = actualByLine.get(line) ?? { total: 0, from: [] }
    e.total += amount
    e.from.push(category)
    actualByLine.set(line, e)
  }
  return benchmarkFor(profile, lens).map((row) => {
    const hit = actualByLine.get(row.key)
    const actual = hit?.total ?? 0
    return {
      ...row,
      actual,
      ratio: row.monthly > 0 ? actual / row.monthly : null,
      from: hit?.from ?? [],
    }
  })
}

/** App categories with no benchmark line — surfaced rather than dropped, so
 * the totals on screen can be reconciled against the Insights screen. */
export function unmatchedCategories(spendByCategory: Map<string, number>): string[] {
  return [...spendByCategory.keys()].filter((c) => !CATEGORY_TO_LINE[c])
}
