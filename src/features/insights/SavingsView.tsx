import { useMemo, useState, type ReactNode } from 'react'
import { ChevronRightIcon, PencilIcon, TargetIcon } from '@/components/icons'
import { useCategoryMap, useEarliestTransactionDate, useSettings, useTransactionsInRange } from '@/hooks'
import type { Category, Transaction } from '@/db/types'
import { formatMoneyWhole } from '@/lib/currency'
import { cn } from '@/lib/cn'
import { monthLabel, monthShort, parseISO, todayISO } from '@/lib/date'
import SavingsTargetSheet from './SavingsTargetSheet'
import YearlyBillsSheet from './YearlyBillsSheet'
import {
  baseline,
  billRows,
  monthList,
  monthSummary,
  yearSummary,
  type MonthSummary,
  type SavingsConfig,
  type YearSummary,
} from './savings'

interface Props {
  granularity: 'month' | 'year'
  /** First day of the period in view. */
  startISO: string
}

/** The Insights "Savings" tab: are you on track for your savings target, for
 * the year (Year) or for one month's spending (Month). */
export default function SavingsView({ granularity, startISO }: Props) {
  const settings = useSettings()
  const categories = useCategoryMap()
  const earliest = useEarliestTransactionDate()
  const base = settings.baseCurrency
  const today = todayISO()
  const year = Number(startISO.slice(0, 4))
  const month = Number(startISO.slice(5, 7)) - 1

  // Two calendar years back covers every window the math looks at: last
  // year's bills, the trailing year behind a month's limit, and the same
  // month last year for seasonal comparison.
  const txs = useTransactionsInRange(`${year - 2}-01-01`, `${year}-12-31`)

  const cfg: SavingsConfig = useMemo(
    () => ({
      target: settings.savingsTarget,
      spreadBills: settings.spreadYearlyBills,
      billTags: settings.yearlyBillTags,
      oneOffMin: settings.oneOffMin,
    }),
    [settings.savingsTarget, settings.spreadYearlyBills, settings.yearlyBillTags, settings.oneOffMin],
  )

  const [targetOpen, setTargetOpen] = useState(false)
  const [billsOpen, setBillsOpen] = useState(false)

  const ys = useMemo(
    () => (granularity === 'year' ? yearSummary(txs, year, today, earliest, cfg, categories) : null),
    [granularity, txs, year, today, earliest, cfg, categories],
  )
  const ms = useMemo(
    () => (granularity === 'month' ? monthSummary(txs, year, month, today, earliest, cfg, categories) : null),
    [granularity, txs, year, month, today, earliest, cfg, categories],
  )
  const asOf = ys?.asOf ?? (ms ? (ms.isCurrent ? today : ms.endISO) : today)
  const rows = useMemo(() => billRows(txs, asOf, cfg, categories), [txs, asOf, cfg, categories])
  // The sheet's preview uses the year up to today — the same income the
  // current month's limit will be built from.
  const now = useMemo(() => baseline(txs, today, earliest, cfg), [txs, today, earliest, cfg])

  const pct = cfg.target != null ? fmtPct(cfg.target) : null

  return (
    <div className="flex flex-col gap-3">
      {cfg.target == null && (
        <button
          onClick={() => setTargetOpen(true)}
          className="flex items-center gap-3 rounded-[1.375rem] bg-primary/10 p-4 text-left"
        >
          <span className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-full bg-primary text-primary-fg">
            <TargetIcon size={20} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold">Set a savings target</span>
            <span className="block text-xs text-muted">
              See whether you're on track and what's left to spend.
            </span>
          </span>
          <ChevronRightIcon size={18} className="text-muted" />
        </button>
      )}

      {ys && (
        <YearView
          s={ys}
          base={base}
          pct={pct}
          target={cfg.target}
          onEditTarget={() => setTargetOpen(true)}
          onBills={() => setBillsOpen(true)}
          categories={categories}
          billTags={cfg.billTags}
        />
      )}
      {ms && (
        <MonthView
          s={ms}
          base={base}
          pct={pct}
          spread={cfg.spreadBills}
          onEditTarget={() => setTargetOpen(true)}
          onBills={() => setBillsOpen(true)}
          categories={categories}
          label={monthLabel(parseISO(startISO))}
        />
      )}

      <p className="px-2 text-center text-xs leading-relaxed text-muted">
        {granularity === 'month'
          ? `Month view judges ${monthName(month)} on its own${cfg.spreadBills ? ', with yearly bills spread out' : ''}. Year view shows the whole year.`
          : 'Uses the take-home pay you log and every expense, tax and insurance included.'}
      </p>

      <SavingsTargetSheet
        open={targetOpen}
        onClose={() => setTargetOpen(false)}
        settings={settings}
        avgIncome={now.avgIncome}
        setAside={now.setAside}
      />
      <YearlyBillsSheet
        open={billsOpen}
        onClose={() => setBillsOpen(false)}
        rows={rows}
        billTags={cfg.billTags}
        base={base}
      />
    </div>
  )
}

/* --------------------------------- Year --------------------------------- */

function YearView({
  s,
  base,
  pct,
  target,
  onEditTarget,
  onBills,
  categories,
  billTags,
}: {
  s: YearSummary
  base: string
  pct: string | null
  target: number | null
  onEditTarget: () => void
  onBills: () => void
  categories: Map<string, Category>
  billTags: string[]
}) {
  const saved = s.income - s.expense
  let status: Status | null = null
  if (target != null) {
    if (s.isCurrent) status = (s.leftForYear ?? 0) >= 0 ? 'good' : 'bad'
    else if (s.rate != null) status = s.rate >= target ? 'good' : 'bad'
  }
  const statusText =
    status == null
      ? null
      : s.isCurrent
        ? status === 'good'
          ? 'On track'
          : 'Behind'
        : status === 'good'
          ? 'Hit target'
          : 'Missed target'
  const curMonth = Number(s.asOf.slice(5, 7)) - 1
  const restLabel = curMonth === 11 ? 'Left for December' : `Left for the rest of ${s.year}`
  const maxBill = Math.max(1, ...s.billsByMonth)
  const seasonalOver = s.seasonal.reduce((a, m) => a + m.over, 0)
  const oneOffTotal = s.oneOffs.reduce((a, t) => a + t.baseAmount, 0)

  return (
    <>
      <Card>
        <div className="flex items-center justify-between">
          <StatusChip status={status} text={statusText} />
          <TargetButton pct={pct} onClick={onEditTarget} />
        </div>
        <p className="mt-3 text-4xl font-bold tabular-nums">{s.rate != null ? fmtPct(s.rate) : '–'}</p>
        <p className="mt-1 text-sm text-muted">
          saved in {s.year}
          {s.income > 0 &&
            ` · ${formatMoneyWhole(saved, base)} of ${formatMoneyWhole(s.income, base)} take-home`}
        </p>
        {s.leftForYear != null && (
          <div className="mt-3 rounded-2xl bg-surface2 px-4 py-3">
            <p className="text-xs text-muted">{restLabel}</p>
            <p
              className={cn(
                'text-2xl font-bold tabular-nums',
                s.leftForYear < 0 && 'text-amber-600 dark:text-amber-400',
              )}
            >
              {s.leftForYear < 0
                ? `${formatMoneyWhole(-s.leftForYear, base)} over`
                : formatMoneyWhole(s.leftForYear, base)}
            </p>
            <p className="text-xs text-muted">
              {s.leftForYear < 0
                ? `more than finishing the year at ${pct} allows`
                : `to spend and still finish at ${pct}`}
              {s.upcoming.length > 0 && ', after the bills still to come'}
            </p>
          </div>
        )}
      </Card>

      {s.isCurrent && s.trailing.rate != null && (
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Last 12 months</p>
          <div className="mt-1 flex items-end justify-between gap-3">
            <p className="text-2xl font-bold tabular-nums">{fmtPct(s.trailing.rate)}</p>
            {s.trailing.gap != null && (
              <div className="text-right">
                <p
                  className={cn(
                    'text-sm font-semibold',
                    s.trailing.gap > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-income',
                  )}
                >
                  {s.trailing.gap > 0
                    ? `${formatMoneyWhole(s.trailing.gap, base)} short of ${pct}`
                    : `${formatMoneyWhole(-s.trailing.gap, base)} ahead of ${pct}`}
                </p>
                <p className="text-xs text-muted">
                  about {formatMoneyWhole(Math.abs(s.trailing.gap) / 12, base)} a month
                </p>
              </div>
            )}
          </div>
        </Card>
      )}

      <Card>
        <SectionHead title="Yearly bills" onMore={onBills} />
        {s.billsTotal === 0 && s.billsByMonth.every((v) => v === 0) ? (
          <p className="text-sm leading-relaxed text-muted">
            None found yet. Expenses tagged {tagList(billTags)} count as yearly bills and get spread across
            the year.
          </p>
        ) : (
          <>
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-2xl font-bold tabular-nums">{formatMoneyWhole(s.setAside, base)}</p>
                <p className="text-xs text-muted">a month set aside</p>
              </div>
              <p className="text-xs text-muted">{formatMoneyWhole(s.billsTotal, base)} / yr</p>
            </div>
            <div className="mt-3 flex h-12 items-end gap-1" aria-hidden="true">
              {s.billsByMonth.map((v, i) => (
                <div key={i} className="flex flex-1 flex-col items-center gap-1">
                  <div
                    className={cn('w-full rounded-sm', v > 0 ? 'bg-primary' : 'bg-surface2')}
                    style={{ height: `${Math.max(3, (v / maxBill) * 36)}px` }}
                  />
                  <span className="text-[0.5625rem] text-muted">{monthShort(i).slice(0, 1)}</span>
                </div>
              ))}
            </div>
            {s.upcoming.length > 0 && (
              <div className="mt-3 flex items-center justify-between rounded-xl bg-surface2 px-3 py-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">Next: {s.upcoming[0].label}</p>
                  <p className="text-xs text-muted">{monthName(s.upcoming[0].month)}, going by last year</p>
                </div>
                <span className="text-sm font-semibold tabular-nums">
                  {formatMoneyWhole(s.upcoming[0].amount, base)}
                </span>
              </div>
            )}
          </>
        )}
        {s.missing.map((b) => (
          <p
            key={b.key}
            className="mt-2 rounded-xl bg-amber-500/15 px-3 py-2 text-xs text-amber-700 dark:text-amber-300"
          >
            {b.label} ({formatMoneyWhole(b.amount, base)} last {monthName(b.month)}) isn't logged in {s.year}
          </p>
        ))}
      </Card>

      <Card>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Seasonal and one-off</p>
        <Row
          title={
            s.seasonal.length > 0
              ? `Busier months · ${monthList(s.seasonal.map((m) => m.month))}`
              : 'Busier months'
          }
          sub={
            s.seasonal.length > 0 ? 'Over a usual month, in the last year' : 'No month ran well over usual'
          }
          value={s.seasonal.length > 0 ? `+${formatMoneyWhole(seasonalOver, base)}` : null}
        />
        <OneOffs txs={s.oneOffs} total={oneOffTotal} base={base} categories={categories} />
      </Card>
    </>
  )
}

/* --------------------------------- Month -------------------------------- */

function MonthView({
  s,
  base,
  pct,
  spread,
  onEditTarget,
  onBills,
  categories,
  label,
}: {
  s: MonthSummary
  base: string
  pct: string | null
  spread: boolean
  onEditTarget: () => void
  onBills: () => void
  categories: Map<string, Category>
  label: string
}) {
  const name = monthName(Number(s.startISO.slice(5, 7)) - 1)
  let status: Status | null = null
  let statusText: string | null = null
  if (s.budget != null && !s.isFuture) {
    if (s.spent > s.budget) {
      status = 'bad'
      statusText = 'Over'
    } else if (s.isCurrent && s.spent > s.budget * s.elapsed) {
      status = 'warn'
      statusText = 'Spending fast'
    } else {
      status = 'good'
      statusText = s.isCurrent ? 'On pace' : 'Under limit'
    }
  }
  const what = spread ? 'everyday spending' : 'spending'
  const oneOffTotal = s.oneOffs.reduce((a, t) => a + t.baseAmount, 0)
  const progress = s.budget != null && s.budget > 0 ? Math.min(1, s.spent / s.budget) : 0
  const afterSeasonal = s.left != null && s.seasonalOver != null ? s.left - s.seasonalOver : null

  return (
    <>
      <Card>
        <div className="flex items-center justify-between">
          <StatusChip status={status} text={statusText} />
          <TargetButton pct={pct} onClick={onEditTarget} />
        </div>
        {s.left != null && s.budget != null ? (
          <>
            <p
              className={cn(
                'mt-3 text-4xl font-bold tabular-nums',
                s.left < 0 && 'text-amber-600 dark:text-amber-400',
              )}
            >
              {formatMoneyWhole(Math.abs(s.left), base)}
            </p>
            <p className="mt-1 text-sm text-muted">
              {s.left >= 0
                ? `left for ${what} in ${name} to save ${pct}`
                : `over the ${what} limit for ${name} at ${pct}`}
            </p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface2">
              <div
                className={cn('h-full rounded-full', status === 'good' ? 'bg-primary' : 'bg-amber-500')}
                style={{ width: `${progress * 100}%` }}
              />
            </div>
            <div className="mt-1.5 flex justify-between text-xs text-muted">
              <span className="tabular-nums">
                {formatMoneyWhole(s.spent, base)} of {formatMoneyWhole(s.budget, base)} spent
              </span>
              {s.isCurrent && (
                <span>
                  Day {s.dayOfMonth} of {s.daysInMonth}
                </span>
              )}
            </div>
          </>
        ) : (
          <>
            <p className="mt-3 text-4xl font-bold tabular-nums">{formatMoneyWhole(s.spent, base)}</p>
            <p className="mt-1 text-sm text-muted">
              {what} in {label}
              {s.budget == null && pct != null && ' · not enough history yet for a limit'}
            </p>
          </>
        )}
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Card>
          <p className="text-xs text-muted">Take-home {s.isCurrent ? 'so far' : ''}</p>
          <p className="text-xl font-bold tabular-nums">{formatMoneyWhole(s.income, base)}</p>
          <p className="text-xs text-muted">usually {formatMoneyWhole(s.avgIncome, base)} a month</p>
        </Card>
        <Card>
          <p className="text-xs text-muted">{spread ? 'Set aside this month' : 'Saved this month'}</p>
          <p className="text-xl font-bold tabular-nums">
            {spread ? formatMoneyWhole(s.setAside, base) : s.rate != null ? fmtPct(s.rate) : '–'}
          </p>
          <p className="text-xs text-muted">
            {spread ? (s.setAside > 0 ? 'for yearly bills' : 'no yearly bills tagged') : 'of take-home'}
          </p>
        </Card>
      </div>

      <Card>
        <SectionHead
          title={`Yearly bills ${s.isCurrent || s.isFuture ? 'due' : 'paid'} this month`}
          onMore={onBills}
        />
        {s.billsLogged.length === 0 && s.billsExpected.length === 0 ? (
          <p className="text-sm text-muted">None this month</p>
        ) : (
          <div className="flex flex-col gap-2">
            {s.billsLogged.map((b, i) => (
              <Row
                key={`l${i}`}
                title={b.label}
                sub={spread ? "Paid from the set-aside, not this month's spending" : 'Counted in this month'}
                value={formatMoneyWhole(b.amount, base)}
              />
            ))}
            {s.billsExpected.map((b) => (
              <Row
                key={b.key}
                title={b.label}
                sub={spread ? "Paid from the set-aside, not this month's spending" : 'Counted in this month'}
                value={formatMoneyWhole(b.amount, base)}
                note="Not logged yet"
              />
            ))}
          </div>
        )}
      </Card>

      <Card>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Seasonal and one-off</p>
        {s.seasonalOver != null ? (
          <div className="rounded-xl bg-surface2 px-3 py-2">
            <p className="text-sm font-medium">Busier month</p>
            <p className="text-xs leading-relaxed text-muted">
              Last {name} ran {formatMoneyWhole(s.seasonalOver, base)} over a usual month.
              {afterSeasonal != null &&
                s.isCurrent &&
                (afterSeasonal >= 0
                  ? ` Plan for that and about ${formatMoneyWhole(afterSeasonal, base)} is left for the rest.`
                  : ` Plan for that and you'd be about ${formatMoneyWhole(-afterSeasonal, base)} over.`)}
            </p>
          </div>
        ) : (
          <Row title="Busier month" sub={`Last ${name} was a usual month`} value={null} />
        )}
        <OneOffs txs={s.oneOffs} total={oneOffTotal} base={base} categories={categories} />
      </Card>
    </>
  )
}

/* -------------------------------- Pieces -------------------------------- */

type Status = 'good' | 'warn' | 'bad'

function Card({ children }: { children: ReactNode }) {
  return <div className="rounded-[1.375rem] bg-surface p-4">{children}</div>
}

function StatusChip({ status, text }: { status: Status | null; text: string | null }) {
  if (!status || !text) return <span />
  return (
    <span
      className={cn(
        'rounded-full px-2.5 py-1 text-xs font-semibold',
        status === 'good' ? 'bg-income/15 text-income' : 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
      )}
    >
      {text}
    </span>
  )
}

function TargetButton({ pct, onClick }: { pct: string | null; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1 rounded-full bg-surface2 px-2.5 py-1 text-xs font-semibold text-muted"
    >
      {pct ? `Target ${pct}` : 'Set target'}
      <PencilIcon size={12} />
    </button>
  )
}

function SectionHead({ title, onMore }: { title: string; onMore: () => void }) {
  return (
    <div className="mb-2 flex items-center justify-between">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">{title}</p>
      <button onClick={onMore} className="flex items-center text-xs font-semibold text-primary">
        See all <ChevronRightIcon size={14} />
      </button>
    </div>
  )
}

function Row({
  title,
  sub,
  value,
  note,
}: {
  title: string
  sub: string
  value: string | null
  note?: string
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-surface2 px-3 py-2">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{title}</p>
        <p className="text-xs text-muted">{sub}</p>
      </div>
      {value != null && (
        <div className="text-right">
          <p className="text-sm font-semibold tabular-nums">{value}</p>
          {note && <p className="text-[0.6875rem] text-amber-600 dark:text-amber-400">{note}</p>}
        </div>
      )}
    </div>
  )
}

/** Big one-off buys: one line with the total, tap to list them. */
function OneOffs({
  txs,
  total,
  base,
  categories,
}: {
  txs: Transaction[]
  total: number
  base: string
  categories: Map<string, Category>
}) {
  const [open, setOpen] = useState(false)
  const name = (t: Transaction) =>
    t.note
      .trim()
      .replace(/#\S+\s*/g, '')
      .trim() ||
    categories.get(t.categoryId)?.name ||
    'Expense'
  const sorted = [...txs].sort((a, b) => b.baseAmount - a.baseAmount)
  return (
    <div className="mt-2 rounded-xl bg-surface2">
      <button
        onClick={() => txs.length > 0 && setOpen((o) => !o)}
        className="flex w-full items-center gap-3 px-3 py-2 text-left"
        aria-expanded={open}
      >
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">Big one-off buys</p>
          <p className="truncate text-xs text-muted">
            {txs.length === 0
              ? 'None logged'
              : sorted.slice(0, 4).map(name).join(', ') + (txs.length > 4 ? '…' : '')}
          </p>
        </div>
        <span className="text-sm font-semibold tabular-nums">{formatMoneyWhole(total, base)}</span>
      </button>
      {open && (
        <div className="flex flex-col border-t border-border px-3 py-2">
          {sorted.map((t) => (
            <div key={t.id} className="flex justify-between gap-3 py-1 text-xs">
              <span className="truncate">{name(t)}</span>
              <span className="tabular-nums text-muted">
                {monthShort(Number(t.date.slice(5, 7)) - 1)} {Number(t.date.slice(8))} ·{' '}
                {formatMoneyWhole(t.baseAmount, base)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function tagList(tags: string[]): string {
  const t = tags.map((x) => `#${x}`)
  if (t.length === 0) return 'with a bill tag'
  if (t.length === 1) return t[0]
  return `${t.slice(0, -1).join(', ')} or ${t[t.length - 1]}`
}

function fmtPct(f: number): string {
  const p = Math.round(f * 1000) / 10
  return `${Number.isInteger(p) ? p : p.toFixed(1)}%`
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

function monthName(m: number): string {
  return MONTHS[m] ?? ''
}
