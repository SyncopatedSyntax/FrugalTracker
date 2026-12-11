import { useState } from 'react'
import Sheet from '@/components/Sheet'
import { PlusIcon, XIcon } from '@/components/icons'
import { updateSettings } from '@/db/repo'
import { useTags } from '@/hooks'
import { formatMoneyWhole } from '@/lib/currency'
import { cn } from '@/lib/cn'
import { monthList, type BillRow } from './savings'

interface Props {
  open: boolean
  onClose: () => void
  rows: BillRow[]
  billTags: string[]
  base: string
}

const STATUS: Record<BillRow['status'], { text: string; cls: string }> = {
  paid: { text: 'Paid', cls: 'bg-income/15 text-income' },
  due: { text: 'Coming up', cls: 'bg-surface2 text-muted' },
  missing: { text: 'Not logged', cls: 'bg-amber-500/15 text-amber-600 dark:text-amber-400' },
}

/** Every yearly bill paid over the last year, found from the bill tags, with
 * whether it's been paid yet this year — plus the tags that define a bill. */
export default function YearlyBillsSheet({ open, onClose, rows, billTags, base }: Props) {
  const tags = useTags()
  const [adding, setAdding] = useState(false)
  const total = rows.reduce((s, r) => s + r.total, 0)
  const unused = tags.map((t) => t.name.toLowerCase()).filter((n) => !billTags.includes(n))

  const setTags = (next: string[]) => updateSettings({ yearlyBillTags: next })

  return (
    <Sheet open={open} onClose={onClose} title="Yearly bills">
      <div className="flex flex-col gap-3 pb-2">
        <p className="text-xs leading-relaxed text-muted">
          Expenses tagged with one of the tags below over the last 12 months. They're spread across the year
          instead of counting against the month they land in.
        </p>

        {rows.length === 0 ? (
          <p className="rounded-xl bg-surface2 px-4 py-6 text-center text-sm text-muted">
            No expenses with these tags in the last 12 months.
          </p>
        ) : (
          <div className="flex flex-col divide-y divide-border rounded-2xl bg-surface2">
            {rows.map((r) => (
              <div key={r.key} className="flex items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{r.label}</p>
                  <p className="text-xs text-muted">{monthList(r.months)}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-sm font-semibold tabular-nums">{formatMoneyWhole(r.total, base)}</span>
                  <span className={cn('rounded-full px-2 py-0.5 text-[0.6875rem] font-semibold', STATUS[r.status].cls)}>
                    {STATUS[r.status].text}
                  </span>
                </div>
              </div>
            ))}
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-sm font-semibold">Total a year</span>
              <span className="text-sm font-semibold tabular-nums">
                {formatMoneyWhole(total, base)} · {formatMoneyWhole(total / 12, base)} a month
              </span>
            </div>
          </div>
        )}

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Bill tags</p>
          <div className="flex flex-wrap gap-2">
            {billTags.map((t) => (
              <span key={t} className="flex items-center gap-1 rounded-full bg-surface2 py-1 pl-3 pr-1 text-sm">
                #{t}
                <button
                  onClick={() => setTags(billTags.filter((x) => x !== t))}
                  className="grid h-6 w-6 place-items-center rounded-full text-muted hover:bg-border"
                  aria-label={`Stop counting #${t} as a yearly bill`}
                >
                  <XIcon size={14} />
                </button>
              </span>
            ))}
            {!adding && unused.length > 0 && (
              <button
                onClick={() => setAdding(true)}
                className="flex items-center gap-1 rounded-full border border-dashed border-border px-3 py-1 text-sm text-muted"
              >
                <PlusIcon size={14} /> Add tag
              </button>
            )}
          </div>
          {adding && (
            <div className="mt-2 flex flex-wrap gap-2">
              {unused.map((n) => (
                <button
                  key={n}
                  onClick={() => {
                    setTags([...billTags, n])
                    setAdding(false)
                  }}
                  className="rounded-full bg-primary/10 px-3 py-1 text-sm text-primary"
                >
                  #{n}
                </button>
              ))}
              <button onClick={() => setAdding(false)} className="px-2 py-1 text-sm text-muted">
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </Sheet>
  )
}
