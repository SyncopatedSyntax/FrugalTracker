import { useMemo, useState } from 'react'
import SubScreen from '@/components/SubScreen'
import Sheet from '@/components/Sheet'
import Segmented from '@/components/Segmented'
import { ChevronRightIcon } from '@/components/icons'
import { useCategoryMap, useSettings, useTransactionsInRange } from '@/hooks'
import { formatMoney } from '@/lib/currency'
import { addMonths, endOfMonth, startOfMonth, toISO } from '@/lib/date'
import { cn } from '@/lib/cn'
import {
  compare,
  DEFAULT_PROFILE,
  LENS_LABELS,
  unmatchedCategories,
  type AgeKey,
  type BenchmarkProfile,
  type ComfortKey,
  type HouseholdTypeKey,
  type Lens,
  type QuintileKey,
  type TenureKey,
} from '@/lib/vancouverBenchmark'

/** Trailing complete calendar months the comparison averages over. The current
 * month is excluded — a half-finished month always reads as underspending. */
const WINDOW = 12

const QUINTILES: { k: QuintileKey; label: string; hint: string }[] = [
  { k: 'q1', label: 'Lowest fifth', hint: 'bottom 20% of BC households' },
  { k: 'q2', label: 'Second fifth', hint: '20–40%' },
  { k: 'q3', label: 'Middle fifth', hint: '40–60%' },
  { k: 'q4', label: 'Fourth fifth', hint: '60–80%' },
  { k: 'q5', label: 'Top fifth', hint: 'top 20%' },
]
const TYPES: { k: HouseholdTypeKey; label: string }[] = [
  { k: 'one', label: 'One person' },
  { k: 'coupleNoKids', label: 'Couple, no children' },
  { k: 'coupleKids', label: 'Couple with children' },
  { k: 'loneParent', label: 'Lone parent' },
  { k: 'coupleOther', label: 'Couple + others' },
  { k: 'otherHh', label: 'Other / shared' },
]
const TENURES: { k: TenureKey; label: string }[] = [
  { k: 'ownerMortgage', label: 'Own, with mortgage' },
  { k: 'ownerOutright', label: 'Own, no mortgage' },
  { k: 'renter', label: 'Rent' },
]
const AGES: { k: AgeKey; label: string }[] = [
  { k: 'under30', label: 'Under 30' },
  { k: 'age30s', label: '30–39' },
  { k: 'age40to54', label: '40–54' },
  { k: 'age55to64', label: '55–64' },
  { k: 'age65plus', label: '65+' },
]
const COMFORT: { k: ComfortKey; label: string }[] = [
  { k: 'stretched', label: 'Stretched' },
  { k: 'managing', label: 'Managing' },
  { k: 'comfortable', label: 'Comfortable' },
  { k: 'veryComfortable', label: 'Very comfortable' },
]

export default function BenchmarkScreen() {
  const settings = useSettings()
  const base = settings.baseCurrency
  const categoryMap = useCategoryMap()
  const [profile, setProfile] = useState<BenchmarkProfile>(DEFAULT_PROFILE)
  const [lens, setLens] = useState<Lens>('bc')
  const [editing, setEditing] = useState(false)

  const now = new Date()
  const from = toISO(startOfMonth(addMonths(now, -WINDOW)))
  const to = toISO(endOfMonth(addMonths(now, -1)))
  const txs = useTransactionsInRange(from, to)

  /** Average $/month per category over the window. */
  const spendByCategory = useMemo(() => {
    const months = new Set<string>()
    const totals = new Map<string, number>()
    for (const t of txs) {
      if (t.type !== 'expense') continue
      months.add(t.date.slice(0, 7))
      const name = categoryMap.get(t.categoryId)?.name
      if (!name) continue
      totals.set(name, (totals.get(name) ?? 0) + t.baseAmount)
    }
    const n = Math.max(1, months.size)
    return new Map([...totals].map(([k, v]) => [k, v / n]))
  }, [txs, categoryMap])

  const rows = useMemo(
    () => compare(profile, lens, spendByCategory).filter((r) => r.actual > 0 || r.monthly > 0),
    [profile, lens, spendByCategory],
  )
  const unmatched = useMemo(() => unmatchedCategories(spendByCategory), [spendByCategory])

  const yours = rows.reduce((s, r) => s + r.actual, 0)
  const theirs = rows.reduce((s, r) => s + r.monthly, 0)
  const overall = theirs > 0 ? yours / theirs : null

  const described = [
    profile.quintile && QUINTILES.find((q) => q.k === profile.quintile)?.label,
    profile.householdType && TYPES.find((t) => t.k === profile.householdType)?.label,
    profile.tenure && TENURES.find((t) => t.k === profile.tenure)?.label,
    profile.age && AGES.find((a) => a.k === profile.age)?.label,
  ].filter(Boolean) as string[]

  return (
    <SubScreen title="Vancouver comparison">
      <div className="px-4 py-4">
        {base !== 'CAD' && (
          <p className="mb-3 rounded-xl bg-expense/10 px-3 py-2 text-xs leading-relaxed text-expense">
            Your base currency is {base}, but the benchmark is in Canadian dollars. These figures
            are not comparable until you convert.
          </p>
        )}

        {/* Headline */}
        <div className="rounded-[1.375rem] bg-surface p-4">
          <p className="text-xs text-muted">
            Your average month over the last {WINDOW} complete months
          </p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-3xl font-bold tabular-nums">{formatMoney(yours, base)}</span>
            {overall !== null && (
              <span
                className={cn(
                  'text-sm font-semibold tabular-nums',
                  overall > 1 ? 'text-expense' : 'text-income',
                )}
              >
                {overall > 1 ? '+' : ''}
                {Math.round((overall - 1) * 100)}%
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-muted">
            against {formatMoney(theirs, base)} for {LENS_LABELS[lens].toLowerCase()}
          </p>

          <button
            onClick={() => setEditing(true)}
            className="mt-3 flex w-full items-center justify-between rounded-xl bg-surface2 px-3 py-2.5 text-left active:scale-[0.99]"
          >
            <span className="min-w-0">
              <span className="block text-xs text-muted">Your profile</span>
              <span className="block truncate text-sm font-medium">
                {described.length ? described.join(' · ') : 'Not set — tap to choose'}
              </span>
            </span>
            <ChevronRightIcon size={16} className="flex-shrink-0 text-muted/60" />
          </button>
        </div>

        {/* Lens picker */}
        <p className="mb-1.5 mt-4 text-[0.6875rem] font-semibold uppercase tracking-wide text-muted">
          Compare me against
        </p>
        <div className="-mx-4 overflow-x-auto px-4">
          <div className="flex w-max gap-1.5">
            {(Object.keys(LENS_LABELS) as Lens[]).map((l) => {
              const unavailable =
                (l === 'income' && !profile.quintile) ||
                (l === 'household' && !profile.householdType) ||
                (l === 'tenure' && !profile.tenure) ||
                (l === 'age' && !profile.age)
              return (
                <button
                  key={l}
                  onClick={() => (unavailable ? setEditing(true) : setLens(l))}
                  className={cn(
                    'flex-shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium',
                    lens === l
                      ? 'border-primary bg-primary/10 text-primary'
                      : unavailable
                        ? 'border-dashed border-border text-muted/50'
                        : 'border-border text-muted',
                  )}
                >
                  {LENS_LABELS[l]}
                </button>
              )
            })}
          </div>
        </div>

        {/* Rows */}
        <div className="mt-3 space-y-1">
          {rows.map((r) => {
            const ratio = r.ratio ?? 0
            const over = ratio > 1
            const pct = Math.min(Math.max(ratio, 0), 2) / 2
            return (
              <div key={r.key} className="rounded-xl bg-surface p-3">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-sm font-medium">{r.label}</span>
                  <span className="flex-shrink-0 text-sm font-semibold tabular-nums">
                    {formatMoney(r.actual, base)}
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <span className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-surface2">
                    <span
                      className={cn(
                        'block h-full rounded-full',
                        over ? 'bg-expense' : 'bg-income',
                      )}
                      style={{ width: `${pct * 100}%` }}
                    />
                    {/* The benchmark sits at the midpoint of the track. */}
                    <span className="absolute inset-y-0 left-1/2 w-px bg-content/40" />
                  </span>
                  <span className="w-28 flex-shrink-0 whitespace-nowrap text-right text-[0.6875rem] text-muted">
                    vs {formatMoney(r.monthly, base)}
                  </span>
                </div>
                {r.from.length > 1 && (
                  <p className="mt-1.5 text-[0.6875rem] text-muted/70">{r.from.join(' + ')}</p>
                )}
              </div>
            )
          })}
        </div>

        {unmatched.length > 0 && (
          <p className="mt-3 text-[0.6875rem] leading-relaxed text-muted">
            Not compared, because Statistics Canada has no matching line:{' '}
            {unmatched.join(', ')}.
          </p>
        )}

        <Method />
      </div>

      <ProfileSheet
        open={editing}
        onClose={() => setEditing(false)}
        profile={profile}
        onChange={setProfile}
      />
    </SubScreen>
  )
}

function Method() {
  return (
    <div className="mt-4 rounded-xl bg-surface2 p-3">
      <p className="text-[0.6875rem] font-semibold uppercase tracking-wide text-muted">
        Where these numbers come from
      </p>
      <p className="mt-1.5 text-[0.6875rem] leading-relaxed text-muted">
        Statistics Canada's Survey of Household Spending, 2023 — the most recent — carried to
        today with Vancouver and BC consumer price indexes. There is no current StatCan table of
        average spending for Vancouver itself, so the baseline is British Columbia with an
        optional uplift for population centres of a million or more.
      </p>
      <p className="mt-1.5 text-[0.6875rem] leading-relaxed text-muted">
        Only one profile cut applies at a time. Income, household type, tenure and age overlap
        heavily, so multiplying them together would count the same effect several times over.
        Each comparison above is a figure StatCan actually publishes.
      </p>
    </div>
  )
}

function Group<T extends string>({
  title,
  options,
  value,
  onPick,
}: {
  title: string
  options: { k: T; label: string; hint?: string }[]
  value: T | null
  onPick: (k: T | null) => void
}) {
  return (
    <div className="mb-4">
      <p className="mb-1.5 text-[0.6875rem] font-semibold uppercase tracking-wide text-muted">
        {title}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => (
          <button
            key={o.k}
            onClick={() => onPick(value === o.k ? null : o.k)}
            className={cn(
              'rounded-full border px-2.5 py-1.5 text-xs font-medium',
              value === o.k ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted',
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

function ProfileSheet({
  open,
  onClose,
  profile,
  onChange,
}: {
  open: boolean
  onClose: () => void
  profile: BenchmarkProfile
  onChange: (p: BenchmarkProfile) => void
}) {
  const set = (patch: Partial<BenchmarkProfile>) => onChange({ ...profile, ...patch })
  return (
    <Sheet open={open} onClose={onClose} title="Your profile" className="h-[85vh]">
      <Group
        title="Household income (before tax)"
        options={QUINTILES}
        value={profile.quintile}
        onPick={(quintile) => set({ quintile })}
      />
      <Group
        title="Household"
        options={TYPES}
        value={profile.householdType}
        onPick={(householdType) => set({ householdType })}
      />
      <Group
        title="Home"
        options={TENURES}
        value={profile.tenure}
        onPick={(tenure) => set({ tenure })}
      />
      <Group title="Age" options={AGES} value={profile.age} onPick={(age) => set({ age })} />

      <div className="mb-4">
        <p className="mb-1.5 text-[0.6875rem] font-semibold uppercase tracking-wide text-muted">
          Where you live
        </p>
        <Segmented
          options={[
            { value: 'metro', label: 'Metro Vancouver' },
            { value: 'bc', label: 'Elsewhere in BC' },
          ]}
          value={profile.metroUplift ? 'metro' : 'bc'}
          onChange={(v) => set({ metroUplift: v === 'metro' })}
        />
        <p className="mt-1.5 text-[0.6875rem] leading-relaxed text-muted">
          Adds the gap between big-city and all-Canada spending. BC's own average already leans
          urban, so this nudges rather than transforms.
        </p>
      </div>

      <div className="mb-2">
        <p className="mb-1.5 text-[0.6875rem] font-semibold uppercase tracking-wide text-muted">
          How your money feels
        </p>
        <div className="flex flex-wrap gap-1.5">
          {COMFORT.map((c) => (
            <button
              key={c.k}
              onClick={() => set({ comfort: c.k })}
              className={cn(
                'rounded-full border px-2.5 py-1.5 text-xs font-medium',
                profile.comfort === c.k
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border text-muted',
              )}
            >
              {c.label}
            </button>
          ))}
        </div>
        <p className="mt-1.5 text-[0.6875rem] leading-relaxed text-muted">
          This changes nothing in the arithmetic — Statistics Canada has no variable for it. It is
          here because spending above average only matters next to how your money actually feels.
        </p>
      </div>
    </Sheet>
  )
}
