import type { Category, Transaction } from '@/db/types'
import { addDays, daysBetween, endOfMonth, monthShort, parseISO, shiftYears, toISO } from '@/lib/date'

/*
 * Savings-target math for the Insights "Savings" tab.
 *
 * Savings rate = (income - expenses) / income, over logged take-home income
 * and every expense. "Yearly bills" are expenses carrying one of the user's
 * bill tags (tax, property tax, insurance by default): big, lumpy payments
 * that land in a few months. With "spread yearly bills" on, the Month view
 * judges a month by its everyday spending against a monthly limit that
 * already reserves a twelfth of the last year's bills, so a property-tax
 * month doesn't read as a blow-out and a quiet month doesn't read as a win.
 *
 * Everything here is pure (transactions in, numbers out) so it can be tested
 * without the database.
 */

export interface SavingsConfig {
  /** Target savings rate as a fraction (0.2 = 20%), or null when not set. */
  target: number | null
  spreadBills: boolean
  /** Lowercased tag names that mark an expense as a yearly bill. */
  billTags: string[]
  /** A single non-bill expense at or above this is a "big one-off buy". */
  oneOffMin: number
}

/** Months whose everyday spending runs this far over a usual month count as
 * seasonal — both a relative and an absolute floor, so small budgets don't
 * flag noise and big ones don't flag rounding. */
const SEASONAL_RATIO = 0.15
const SEASONAL_MIN = 200

export function rateOf(income: number, expense: number): number | null {
  if (income <= 0) return null
  return (income - expense) / income
}

function tagSet(cfg: SavingsConfig): Set<string> {
  return new Set(cfg.billTags.map((t) => t.trim().toLowerCase()).filter(Boolean))
}

/** The bill tag this expense carries, or null if it isn't a yearly bill. */
export function billTagOf(t: Transaction, tags: Set<string>): string | null {
  if (t.type !== 'expense') return null
  for (const tag of t.tags) {
    const k = tag.toLowerCase()
    if (tags.has(k)) return k
  }
  return null
}

/** Groups the "same" bill across years: same category and same bill tag
 * (home insurance and car insurance stay apart even though both are tagged
 * insurance). */
function billKey(t: Transaction, tag: string): string {
  return `${t.categoryId}|${tag}`
}

export interface Totals {
  income: number
  expense: number
  bills: number
  /** Expenses that are not yearly bills. */
  everyday: number
}

export function totalsBetween(
  txs: Transaction[],
  fromISO: string,
  toISO_: string,
  tags: Set<string>,
): Totals {
  const out: Totals = { income: 0, expense: 0, bills: 0, everyday: 0 }
  for (const t of txs) {
    if (t.date < fromISO || t.date > toISO_) continue
    if (t.type === 'income') {
      out.income += t.baseAmount
      continue
    }
    out.expense += t.baseAmount
    if (billTagOf(t, tags)) out.bills += t.baseAmount
    else out.everyday += t.baseAmount
  }
  return out
}

/** The year ending on `endISO` (inclusive): the day after the same date a
 * year earlier, through `endISO`. */
export function trailingYear(endISO: string): { from: string; to: string } {
  return { from: toISO(addDays(shiftYears(parseISO(endISO), -1), 1)), to: endISO }
}

function median(xs: number[]): number {
  if (xs.length === 0) return 0
  const s = [...xs].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

function ym(iso: string): string {
  return iso.slice(0, 7)
}

export interface Baseline {
  /** How many months of history the averages are taken over (1-12). */
  months: number
  avgIncome: number
  /** A month's share of the last year's yearly bills. */
  setAside: number
  /** Total yearly bills over the window. */
  billsTotal: number
  /** Median monthly everyday spending over the window's whole months. */
  usualEveryday: number
}

/** Monthly averages over the year ending `endISO`, shortened to the history
 * the user actually has (from `earliestISO`) so a new user's averages aren't
 * diluted by months before they started logging. */
export function baseline(
  txs: Transaction[],
  endISO: string,
  earliestISO: string,
  cfg: SavingsConfig,
): Baseline {
  const tags = tagSet(cfg)
  const win = trailingYear(endISO)
  const from = earliestISO && earliestISO > win.from ? earliestISO : win.from
  const days = Math.max(1, daysBetween(from, endISO) + 1)
  const months = Math.min(12, Math.max(1, Math.round(days / 30.44)))
  const tot = totalsBetween(txs, from, endISO, tags)

  const byMonth = new Map<string, number>()
  for (const t of txs) {
    if (t.date < from || t.date > endISO || t.type !== 'expense' || billTagOf(t, tags)) continue
    byMonth.set(ym(t.date), (byMonth.get(ym(t.date)) ?? 0) + t.baseAmount)
  }
  // Only whole months count toward "usual": a half-logged first or current
  // month would drag the median down.
  const whole: number[] = []
  let d = parseISO(from.slice(0, 7) + '-01')
  if (from.slice(8) !== '01') d = new Date(d.getFullYear(), d.getMonth() + 1, 1)
  for (; toISO(endOfMonth(d)) <= endISO; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) {
    whole.push(byMonth.get(toISO(d).slice(0, 7)) ?? 0)
  }

  return {
    months,
    avgIncome: tot.income / months,
    setAside: tot.bills / months,
    billsTotal: tot.bills,
    usualEveryday: median(whole),
  }
}

export interface BillItem {
  key: string
  label: string
  /** 0-based month. */
  month: number
  amount: number
}

function labelFor(t: Transaction, tag: string, categories: Map<string, Category>): string {
  if (t.note.trim()) return t.note.trim().replace(/#\S+\s*/g, '').trim() || `#${tag}`
  const cat = categories.get(t.categoryId)?.name
  return cat ? `${cat} · #${tag}` : `#${tag}`
}

/** Bills paid in the same month last year that haven't been logged in that
 * month this year — from `fromMonth` to December. Last year's amount stands
 * in as the estimate. */
export function expectedBills(
  txs: Transaction[],
  year: number,
  fromMonth: number,
  cfg: SavingsConfig,
  categories: Map<string, Category>,
): BillItem[] {
  const tags = tagSet(cfg)
  const thisYear = new Set<string>()
  const last = new Map<string, BillItem>()
  for (const t of txs) {
    const tag = billTagOf(t, tags)
    if (!tag) continue
    const y = Number(t.date.slice(0, 4))
    const m = Number(t.date.slice(5, 7)) - 1
    const k = billKey(t, tag)
    if (y === year) thisYear.add(`${k}@${m}`)
    else if (y === year - 1 && m >= fromMonth) {
      const id = `${k}@${m}`
      const prev = last.get(id)
      if (prev) prev.amount += t.baseAmount
      else last.set(id, { key: k, label: labelFor(t, tag, categories), month: m, amount: t.baseAmount })
    }
  }
  return [...last.entries()]
    .filter(([id]) => !thisYear.has(id))
    .map(([, b]) => b)
    .sort((a, b) => a.month - b.month || b.amount - a.amount)
}

/** Bills seen last year (before `beforeMonth`) whose kind hasn't been logged
 * at all this year — the "did you forget to log house insurance?" check. */
export function missingBills(
  txs: Transaction[],
  year: number,
  beforeMonth: number,
  cfg: SavingsConfig,
  categories: Map<string, Category>,
): BillItem[] {
  const tags = tagSet(cfg)
  const seenThisYear = new Set<string>()
  const lastYear = new Map<string, BillItem>()
  for (const t of txs) {
    const tag = billTagOf(t, tags)
    if (!tag) continue
    const y = Number(t.date.slice(0, 4))
    const m = Number(t.date.slice(5, 7)) - 1
    const k = billKey(t, tag)
    if (y === year) seenThisYear.add(k)
    else if (y === year - 1 && m < beforeMonth && !lastYear.has(k)) {
      lastYear.set(k, { key: k, label: labelFor(t, tag, categories), month: m, amount: t.baseAmount })
    }
  }
  return [...lastYear.values()].filter((b) => !seenThisYear.has(b.key)).sort((a, b) => a.month - b.month)
}

export interface BillRow {
  key: string
  label: string
  /** Months it was paid in over the last year, 0-based, ascending. */
  months: number[]
  total: number
  status: 'paid' | 'due' | 'missing'
}

/** The yearly bills list: every bill kind paid over the year ending `endISO`,
 * with whether it's been paid this calendar year yet. */
export function billRows(
  txs: Transaction[],
  endISO: string,
  cfg: SavingsConfig,
  categories: Map<string, Category>,
): BillRow[] {
  const tags = tagSet(cfg)
  const win = trailingYear(endISO)
  const year = Number(endISO.slice(0, 4))
  const curMonth = Number(endISO.slice(5, 7)) - 1
  const rows = new Map<string, BillRow & { latest: string; paidThisYear: boolean }>()
  for (const t of txs) {
    if (t.date < win.from || t.date > win.to) continue
    const tag = billTagOf(t, tags)
    if (!tag) continue
    const k = billKey(t, tag)
    const m = Number(t.date.slice(5, 7)) - 1
    const r =
      rows.get(k) ??
      { key: k, label: '', months: [], total: 0, status: 'paid' as const, latest: '', paidThisYear: false }
    r.total += t.baseAmount
    if (!r.months.includes(m)) r.months.push(m)
    if (t.date >= r.latest) {
      r.latest = t.date
      r.label = labelFor(t, tag, categories)
    }
    if (Number(t.date.slice(0, 4)) === year) r.paidThisYear = true
    rows.set(k, r)
  }
  // A bill paid last year only before the window began (say last March,
  // seen from June) and not this year would otherwise drop off the list —
  // exactly the one worth showing as not logged.
  const extra: BillRow[] = missingBills(txs, year, curMonth, cfg, categories)
    .filter((b) => !rows.has(b.key))
    .map((b) => ({ key: b.key, label: b.label, months: [b.month], total: b.amount, status: 'missing' }))
  return [...rows.values()]
    .map(({ latest: _l, paidThisYear, ...r }) => {
      const months = [...r.months].sort((a, b) => a - b)
      // Not paid yet this year: still to come if last year's payment month
      // hasn't passed, otherwise it looks forgotten.
      const status: BillRow['status'] = paidThisYear
        ? 'paid'
        : months.some((m) => m >= curMonth)
          ? 'due'
          : 'missing'
      return { ...r, months, status }
    })
    .concat(extra)
    .sort((a, b) => b.total - a.total)
}

export interface SeasonalMonth {
  month: number
  /** How far that month's everyday spending ran over a usual month. */
  over: number
}

/** Months in the year ending `endISO` whose everyday spending ran well over a
 * usual month. */
export function seasonalMonths(
  txs: Transaction[],
  endISO: string,
  earliestISO: string,
  cfg: SavingsConfig,
): SeasonalMonth[] {
  const tags = tagSet(cfg)
  const base = baseline(txs, endISO, earliestISO, cfg)
  const usual = base.usualEveryday
  if (usual <= 0) return []
  const win = trailingYear(endISO)
  const byMonth = new Map<string, number>()
  for (const t of txs) {
    if (t.date < win.from || t.date > endISO || t.type !== 'expense' || billTagOf(t, tags)) continue
    byMonth.set(ym(t.date), (byMonth.get(ym(t.date)) ?? 0) + t.baseAmount)
  }
  const out: SeasonalMonth[] = []
  for (const [k, v] of byMonth) {
    // Skip the window's partial first and last months.
    if (k === ym(win.from) && win.from.slice(8) !== '01') continue
    if (k === ym(endISO) && toISO(endOfMonth(parseISO(endISO))) !== endISO) continue
    const over = v - usual
    if (over >= SEASONAL_MIN && over >= usual * SEASONAL_RATIO) {
      out.push({ month: Number(k.slice(5, 7)) - 1, over })
    }
  }
  return out.sort((a, b) => a.month - b.month)
}

/** Big single non-bill expenses between two dates, largest first. Spending
 * that repeats — the same category and note at this size in three or more
 * months of the year before (rent, a car payment) — is regular, not a
 * one-off, so it's left out. */
export function oneOffs(txs: Transaction[], fromISO: string, toISO_: string, cfg: SavingsConfig): Transaction[] {
  const tags = tagSet(cfg)
  const big = (t: Transaction) => t.type === 'expense' && t.baseAmount >= cfg.oneOffMin && !billTagOf(t, tags)
  const key = (t: Transaction) => `${t.categoryId}|${t.note.trim().toLowerCase()}`
  const lookback = toISO(shiftYears(parseISO(fromISO), -1))
  const monthsSeen = new Map<string, Set<string>>()
  for (const t of txs) {
    if (t.date < lookback || t.date > toISO_ || !big(t)) continue
    const k = key(t)
    const set = monthsSeen.get(k) ?? new Set<string>()
    set.add(ym(t.date))
    monthsSeen.set(k, set)
  }
  return txs
    .filter(
      (t) => big(t) && t.date >= fromISO && t.date <= toISO_ && (monthsSeen.get(key(t))?.size ?? 0) < 3,
    )
    .sort((a, b) => b.baseAmount - a.baseAmount)
}

/* --------------------------------- Year --------------------------------- */

export interface YearSummary {
  year: number
  isCurrent: boolean
  /** Last day counted: today for the current year, Dec 31 for past ones. */
  asOf: string
  income: number
  expense: number
  rate: number | null
  /** Current year only: spending left for the rest of the year to finish at
   * the target, after the bills still expected. null with no target. */
  leftForYear: number | null
  /** Bills from last year not yet logged this year, still to come. */
  upcoming: BillItem[]
  trailing: { income: number; expense: number; rate: number | null; gap: number | null }
  setAside: number
  billsTotal: number
  /** Yearly bills per month of this year (actual). */
  billsByMonth: number[]
  missing: BillItem[]
  seasonal: SeasonalMonth[]
  oneOffs: Transaction[]
}

export function yearSummary(
  txs: Transaction[],
  year: number,
  todayISO: string,
  earliestISO: string,
  cfg: SavingsConfig,
  categories: Map<string, Category>,
): YearSummary {
  const tags = tagSet(cfg)
  const start = `${year}-01-01`
  const end = `${year}-12-31`
  const isCurrent = todayISO >= start && todayISO <= end
  const asOf = isCurrent ? todayISO : end
  const ytd = totalsBetween(txs, start, asOf, tags)
  const rate = rateOf(ytd.income, ytd.expense)
  const base = baseline(txs, asOf, earliestISO, cfg)

  const curMonth = Number(asOf.slice(5, 7)) - 1
  const upcoming = isCurrent ? expectedBills(txs, year, curMonth, cfg, categories) : []
  let leftForYear: number | null = null
  if (cfg.target != null && isCurrent) {
    const daysLeft = daysBetween(asOf, end)
    const expectedIncome = (base.avgIncome * 12 * daysLeft) / 365
    const upcomingTotal = upcoming.reduce((s, b) => s + b.amount, 0)
    leftForYear = (ytd.income + expectedIncome) * (1 - cfg.target) - ytd.expense - upcomingTotal
  }

  const tw = trailingYear(asOf)
  const tt = totalsBetween(txs, tw.from, tw.to, tags)
  const trate = rateOf(tt.income, tt.expense)
  const gap = cfg.target != null ? cfg.target * tt.income - (tt.income - tt.expense) : null

  const billsByMonth = Array(12).fill(0) as number[]
  for (const t of txs) {
    if (t.date < start || t.date > end || !billTagOf(t, tags)) continue
    billsByMonth[Number(t.date.slice(5, 7)) - 1] += t.baseAmount
  }

  return {
    year,
    isCurrent,
    asOf,
    income: ytd.income,
    expense: ytd.expense,
    rate,
    leftForYear,
    upcoming,
    trailing: { income: tt.income, expense: tt.expense, rate: trate, gap },
    setAside: base.setAside,
    billsTotal: base.billsTotal,
    billsByMonth,
    missing: isCurrent ? missingBills(txs, year, curMonth, cfg, categories) : [],
    // Seasonal months come from the last whole months up to now — for the
    // current year that's the year ending last month, so last December still
    // counts when looking ahead to this one.
    seasonal: seasonalMonths(
      txs,
      isCurrent ? toISO(addDays(new Date(year, curMonth, 1), -1)) : end,
      earliestISO,
      cfg,
    ),
    oneOffs: oneOffs(txs, start, asOf, cfg),
  }
}

/* --------------------------------- Month -------------------------------- */

export interface MonthSummary {
  startISO: string
  endISO: string
  isCurrent: boolean
  isFuture: boolean
  /** Fraction of the month gone (1 for past months). */
  elapsed: number
  dayOfMonth: number
  daysInMonth: number
  income: number
  expense: number
  rate: number | null
  /** What's being measured against the limit: everyday spending when bills
   * are spread, all spending otherwise. */
  spent: number
  /** Monthly spending limit for what `spent` measures; null with no target. */
  budget: number | null
  left: number | null
  setAside: number
  avgIncome: number
  billsLogged: Array<{ label: string; amount: number }>
  billsExpected: BillItem[]
  /** How far the same month last year ran over a usual month, if it did. */
  seasonalOver: number | null
  oneOffs: Transaction[]
}

export function monthSummary(
  txs: Transaction[],
  year: number,
  month: number,
  todayISO: string,
  earliestISO: string,
  cfg: SavingsConfig,
  categories: Map<string, Category>,
): MonthSummary {
  const tags = tagSet(cfg)
  const first = new Date(year, month, 1)
  const startISO = toISO(first)
  const endISO = toISO(endOfMonth(first))
  const dim = Number(endISO.slice(8))
  const isFuture = todayISO < startISO
  const isCurrent = todayISO >= startISO && todayISO <= endISO
  const asOf = isCurrent ? todayISO : endISO
  const dayOfMonth = isCurrent ? Number(todayISO.slice(8)) : isFuture ? 0 : dim

  // The limit comes from the year before this month, so the month being
  // judged doesn't move its own goalposts.
  const base = baseline(txs, toISO(addDays(first, -1)), earliestISO, cfg)
  const tot = totalsBetween(txs, startISO, asOf, tags)
  const spent = cfg.spreadBills ? tot.everyday : tot.expense
  let budget: number | null = null
  if (cfg.target != null && base.avgIncome > 0) {
    const limit = base.avgIncome * (1 - cfg.target)
    budget = cfg.spreadBills ? limit - base.setAside : limit
  }

  const billsLogged: Array<{ label: string; amount: number }> = []
  for (const t of txs) {
    if (t.date < startISO || t.date > endISO) continue
    const tag = billTagOf(t, tags)
    if (tag) billsLogged.push({ label: labelFor(t, tag, categories), amount: t.baseAmount })
  }
  const billsExpected = expectedBills(txs, year, month, cfg, categories).filter((b) => b.month === month)

  const lastYearMonthEnd = toISO(endOfMonth(new Date(year - 1, month, 1)))
  const seasonal = seasonalMonths(txs, lastYearMonthEnd, earliestISO, cfg).find((s) => s.month === month)

  return {
    startISO,
    endISO,
    isCurrent,
    isFuture,
    elapsed: dayOfMonth / dim,
    dayOfMonth,
    daysInMonth: dim,
    income: tot.income,
    expense: tot.expense,
    rate: rateOf(tot.income, tot.expense),
    spent,
    budget,
    left: budget != null ? budget - spent : null,
    setAside: base.setAside,
    avgIncome: base.avgIncome,
    billsLogged,
    billsExpected,
    seasonalOver: seasonal ? seasonal.over : null,
    oneOffs: oneOffs(txs, startISO, asOf, cfg),
  }
}

/** "Mar, Jun and Sep". */
export function monthList(months: number[]): string {
  const names = months.map(monthShort)
  if (names.length <= 1) return names.join('')
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
}
