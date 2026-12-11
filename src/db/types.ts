import type { BackupFile } from '@/lib/backup'
import type { AppTheme } from '@/lib/palette'

export type TxType = 'expense' | 'income'

export interface Category {
  id: string
  name: string
  /** Emoji used as the category glyph. */
  icon: string
  /** Hex color, e.g. "#ef4444". */
  color: string
  type: TxType
  sortOrder: number
  /** Bumped on each use so most-used categories surface first. */
  usageCount: number
  /** 0 = active, 1 = archived (numeric so Dexie can index it). */
  isArchived: 0 | 1
}

export interface Transaction {
  id: string
  type: TxType
  /** Positive magnitude, expressed in `currency`. */
  amount: number
  /** ISO 4217 code, e.g. "USD". */
  currency: string
  categoryId: string
  note: string
  tags: string[]
  /** Local calendar date, "YYYY-MM-DD". */
  date: string
  createdAt: number
  updatedAt: number
  /** `amount` converted to the base currency, locked in at save/edit time so
   * later exchange-rate changes never rewrite historical totals. Kept in
   * `currency`'s own base-relative units — rescaled in place if the base
   * currency itself changes (see `changeBaseCurrency`). Equals `amount` when
   * `currency` is already the base. */
  baseAmount: number
  /** The rate applied to produce `baseAmount`: 1 unit of `currency` = baseRate
   * units of the base currency, at lock-in time. 1 when currency is base. */
  baseRate: number
}

export interface Tag {
  id: string
  name: string
  usageCount: number
  /** Timestamp of the most recent time this tag was added to a transaction. */
  lastUsedAt: number
}

export interface Budget {
  id: string
  /** null = overall budget across all categories. */
  categoryId: string | null
  period: 'monthly'
  /** Limit expressed in base currency. */
  amount: number
  currency: string
}

export type ThemePref = 'light' | 'dark' | 'system'

/** Inline = operators + AC/%/= live on the amount pad; full = a calc button
 * opens a standalone calculator screen (with parentheses). */
export type CalculatorMode = 'inline' | 'full'

/** Which edge the amount keypad hugs for one-handed use on big phones. */
export type KeypadReach = 'center' | 'left' | 'right'

export interface Settings {
  id: 'app'
  baseCurrency: string
  theme: ThemePref
  /** 0 = Sunday, 1 = Monday. */
  firstDayOfWeek: 0 | 1
  /** Whether the Quick-Add keypad decimal step is enabled (reserved). */
  seededDefaults: 0 | 1
  /** Net-worth starting balance, in base currency, as of `openingBalanceDate`. */
  openingBalance: number
  /** ISO date the opening balance applies from; '' = use earliest transaction. */
  openingBalanceDate: string
  /** How math folds into the amount step. */
  calculatorMode: CalculatorMode
  /** One-handed keypad alignment for large screens. */
  keypadReach: KeypadReach
  /** Emoji the user has added to the category icon picker, beyond the
   * built-in starting set — grows over time, included in backups. */
  customEmojis: string[]
  /** App-wide color theme — both the app's own surface/accent colors and the
   * category color palette offered when picking a category color. Doesn't
   * retroactively recolor already-assigned categories. */
  appTheme: AppTheme
  /** Opacity (0-100) of the round category-icon chip background used on
   * Activity, Categories, Budgets, the Edit screen, and the Insights
   * breakdown rows — see `lib/palette.ts`'s `alphaHex()`. */
  categoryIconAlpha: number
  /** Insights > Savings: target savings rate as a fraction of logged income
   * (0.2 = 20%), or null until the user sets one. */
  savingsTarget: number | null
  /** Insights > Savings: judge a month by everyday spending, with a twelfth
   * of the last year's yearly bills set aside, instead of by the month's raw
   * spending (which swings with tax and insurance months). */
  spreadYearlyBills: boolean
  /** Lowercased tag names that mark an expense as a yearly bill. */
  yearlyBillTags: string[]
  /** Smallest single non-bill expense, in base currency, that counts as a
   * big one-off buy on the Savings tab. */
  oneOffMin: number
}

export interface Rate {
  /** ISO 4217 code (primary key). */
  currency: string
  /** Value of 1 unit of `currency` expressed in the base currency. */
  rate: number
  updatedAt: number
}

/** Snapshot of the user's real data, held only while Demo Mode is active (see
 * `db/demoMode.ts`) — a single row, in its own table so it's never touched by
 * the demo-data swap or included in JSON backups. */
export interface DemoSnapshot {
  id: 'realData'
  data: BackupFile
  savedAt: number
}

/** GitHub-repo backup connection & credentials (see `lib/githubBackup.ts`) —
 * a single row, kept in its own table so the token is never included in
 * `buildBackup()`/`restoreBackup()`'s JSON, which would otherwise leak it
 * into the very repo it grants write access to. */
export interface GithubBackupConfig {
  id: 'default'
  token: string
  owner: string
  repo: string
  branch: string
  path: string
  autoBackupEnabled: boolean
  autoBackupIntervalHours: number
  lastBackupAt?: string
  lastBackupStatus?: 'success' | 'error'
  lastBackupError?: string
}

export type RecurrenceFrequency = 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'yearly'

/** A template that materializes into a real `Transaction` on/after each due
 * date — see `lib/recurrence.ts` (frequency math) and `db/repo.ts`'s
 * `generateDueRecurringTransactions()`. Not itself part of the transaction
 * log; nothing exists in `db.transactions` until a due date is reached. */
export interface RecurringTransaction {
  id: string
  type: TxType
  amount: number
  currency: string
  categoryId: string
  note: string
  tags: string[]
  frequency: RecurrenceFrequency
  /** Local calendar date, "YYYY-MM-DD" — anchors the day-of-week/day-of-month
   * used for every future occurrence. */
  startDate: string
  /** Local calendar date; null = runs forever. */
  endDate: string | null
  /** Local calendar date this rule is next due to generate a transaction —
   * advances after each generation. Starts equal to `startDate`. */
  nextDueDate: string
  createdAt: number
  updatedAt: number
}
