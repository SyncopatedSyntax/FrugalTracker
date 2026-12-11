import { useEffect, useState } from 'react'
import Sheet from '@/components/Sheet'
import { updateSettings } from '@/db/repo'
import type { Settings } from '@/db/types'
import { cn } from '@/lib/cn'
import { formatMoneyWhole } from '@/lib/currency'

const PRESETS = [15, 20, 25, 30]

interface Props {
  open: boolean
  onClose: () => void
  settings: Settings
  /** Average monthly take-home over the last year, for the preview line. */
  avgIncome: number
  /** Monthly share of the last year's yearly bills. */
  setAside: number
}

/** Pick a savings target (preset or exact %), whether yearly bills are
 * spread across the months, and where "big one-off buy" starts. */
export default function SavingsTargetSheet({ open, onClose, settings, avgIncome, setAside }: Props) {
  const base = settings.baseCurrency
  const [pct, setPct] = useState(20)
  const [other, setOther] = useState('')
  const [useOther, setUseOther] = useState(false)
  const [spread, setSpread] = useState(true)
  const [oneOff, setOneOff] = useState('500')

  // Load the saved values each time the sheet opens, so a cancelled edit
  // doesn't linger into the next visit.
  useEffect(() => {
    if (!open) return
    const saved = settings.savingsTarget != null ? Math.round(settings.savingsTarget * 1000) / 10 : 20
    const isPreset = PRESETS.includes(saved)
    setPct(isPreset ? saved : 20)
    setUseOther(!isPreset)
    setOther(isPreset ? '' : String(saved))
    setSpread(settings.spreadYearlyBills)
    setOneOff(String(settings.oneOffMin))
  }, [open, settings.savingsTarget, settings.spreadYearlyBills, settings.oneOffMin])

  const otherNum = Number(other.replace(',', '.'))
  const otherValid = other.trim() !== '' && Number.isFinite(otherNum) && otherNum > 0 && otherNum < 100
  const chosen = useOther ? (otherValid ? otherNum : null) : pct
  const oneOffNum = Number(oneOff)
  const oneOffValid = Number.isFinite(oneOffNum) && oneOffNum >= 0
  const canSave = chosen != null && oneOffValid

  const cap = chosen != null ? avgIncome * (1 - chosen / 100) : 0
  const everyday = cap - setAside

  const save = async () => {
    if (!canSave || chosen == null) return
    await updateSettings({
      savingsTarget: Math.round(chosen * 10) / 1000,
      spreadYearlyBills: spread,
      oneOffMin: Math.round(oneOffNum),
    })
    onClose()
  }

  const clear = async () => {
    await updateSettings({ savingsTarget: null })
    onClose()
  }

  return (
    <Sheet open={open} onClose={onClose} title="Savings target">
      <div className="flex flex-col gap-4 pb-2">
        <div className="grid grid-cols-5 gap-2">
          {PRESETS.map((p) => (
            <button
              key={p}
              onClick={() => {
                setPct(p)
                setUseOther(false)
              }}
              className={cn(
                'h-12 rounded-xl border-2 text-base font-bold tabular-nums',
                !useOther && pct === p ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-surface',
              )}
            >
              {p}%
            </button>
          ))}
          <button
            onClick={() => setUseOther(true)}
            className={cn(
              'h-12 rounded-xl border-2 text-sm font-bold',
              useOther ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-surface',
            )}
          >
            Other
          </button>
        </div>

        {useOther && (
          <label className="flex items-center gap-2 rounded-xl bg-surface2 px-3.5 py-2.5">
            <span className="flex-1 text-sm font-medium">Your target</span>
            <input
              type="number"
              inputMode="decimal"
              min={0.1}
              max={99}
              step={0.5}
              autoFocus
              value={other}
              onChange={(e) => setOther(e.target.value)}
              placeholder="e.g. 22.5"
              className="w-24 rounded-lg border border-border bg-surface px-2 py-1.5 text-right text-base tabular-nums"
              aria-label="Target savings rate in percent"
            />
            <span className="text-sm font-semibold">%</span>
          </label>
        )}

        {chosen != null && avgIncome > 0 && (
          <div className="rounded-2xl bg-surface2 px-4 py-3">
            <p className="text-xs text-muted">At {chosen}%, keep average spending under</p>
            <p className="text-2xl font-bold tabular-nums">{formatMoneyWhole(cap, base)} a month</p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              {spread && setAside > 0
                ? `That's ${formatMoneyWhole(Math.max(0, everyday), base)} for everyday spending plus ${formatMoneyWhole(setAside, base)} set aside for yearly bills. `
                : ''}
              Based on {formatMoneyWhole(avgIncome, base)} average take-home pay over the last year.
            </p>
          </div>
        )}

        <label className="flex items-start gap-3 rounded-xl bg-surface2 px-3.5 py-3">
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium">Spread yearly bills</span>
            <span className="block text-xs leading-relaxed text-muted">
              Tax and insurance count as a monthly set-aside instead of hitting one month.
            </span>
          </span>
          <input
            type="checkbox"
            checked={spread}
            onChange={(e) => setSpread(e.target.checked)}
            className="mt-0.5 h-5 w-5 flex-shrink-0 accent-[rgb(var(--c-primary))]"
            aria-label="Spread yearly bills"
          />
        </label>

        <label className="flex items-center gap-3 rounded-xl bg-surface2 px-3.5 py-3">
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium">Big one-off buys start at</span>
            <span className="block text-xs text-muted">Single purchases this size or more</span>
          </span>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            step={50}
            value={oneOff}
            onChange={(e) => setOneOff(e.target.value)}
            className="w-24 rounded-lg border border-border bg-surface px-2 py-1.5 text-right text-base tabular-nums"
            aria-label={`Big one-off threshold in ${base}`}
          />
        </label>

        <button
          onClick={save}
          disabled={!canSave}
          className="h-12 rounded-2xl bg-primary text-base font-semibold text-primary-fg disabled:opacity-40"
        >
          Save target
        </button>
        {settings.savingsTarget != null && (
          <button onClick={clear} className="h-10 text-sm font-medium text-muted">
            Remove target
          </button>
        )}
      </div>
    </Sheet>
  )
}
