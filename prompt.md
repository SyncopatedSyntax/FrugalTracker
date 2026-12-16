# FrugalTracker — Session Prompt Log

A chronological record of your prompts in this build session, each followed by a summary of what was delivered. All work lives on branch `claude/expense-tracker-pwa-319tcf`.

---

## 1. Initial app request

> I want to build an expense tracker that is similar to the Spendee app, for tracking personal daily expenses, it doesn't need to connect to any banks, solely based on manually adding expenses. It should be developed as a standalone mobile PWA, which allows it to run offline in a similar way to my Fretworks app. The expense tracker should focus on the speed of inputting an entry, it is important t allow user to input quickly using one hand. There should be quick categories of spending user can define and expand, also should allow tagging and searching expenses, by type and by tag, or keyword description. There should also be tabs for monthly, yearly, and all time view of spending, by timeline, and by categories, to allow user to get insights about what do they spend on. It also should have an import function to import data exported from Spendee app. I can provide some screenshots of the Spendee app if you don't know or can't find information about, and I can also provide import file's format. You can ask me any questions until you fully understand what I want from the app.

**Result:** Clarified tech stack (React + Vite + TypeScript, Dexie/IndexedDB, Tailwind, `vite-plugin-pwa`), scope (expenses + income, multi-currency, budgets), storage (local-only with JSON/CSV export), and deployment (Vercel) via follow-up questions, then built the full app from scratch: Quick-Add (one-handed numeric keypad + most-used category grid), Transactions list with search/filter, Insights (monthly/yearly/all-time), category & tag management, budgets, multi-currency with an editable rate table, Spendee CSV import with column mapping, JSON/CSV backup, and PWA packaging (manifest, icons, offline service worker). Verified end-to-end in Chromium, committed, and pushed. Deployment to Vercel was left to you to run (the in-session Vercel connector required an approval that didn't go through).

---

## 2. Adapting the importer to a real Spendee export

> This is the Spendee app's export, make sure it can adapt to this but keep it flexible for user to import and map if they have exports from other apps
> *(attached: `transactions_export_20260705_wallet.csv`, 641 rows)*

**Result:** Found and fixed two importer bugs against the real file: (1) multi-word Spendee labels like `"RC Cars"` were being split into two tags by a whitespace-based parser — switched to comma/semicolon splitting; (2) legitimate same-day duplicate transactions (e.g. two separate $30 lunches) were being silently dropped by within-file de-duplication — de-dup now only guards against re-importing rows already in the database. Verified the fix by importing the full real file: **641/641 rows imported, 0 lost**, 9 categories auto-created, correct signs/currency/types, zero console errors. The column-mapping UI stayed generic so other apps' CSV exports still work.

---

## 3. Version display, force-update, currency auto-detect

> Sure, and also add an update button in the setting and also show what is the current version so even though the app is designed to work offline, the user can tap to force update.

**Result:** Added a version + build-date card in **More**, with an **Update** button that force-checks the service worker for a newer deployed version and reloads. Also made the Spendee importer auto-detect when every row shares one non-base currency and offer to set it as the base currency (checked by default) — confirmed it correctly flips the base to CAD for the real export. Bumped to **v0.2.0**, committed, pushed.

---

## 4. Making sure "Update" can't break offline

> But will that mean the app is not fully offline? I do not want to run into a situation which the app is waiting for the network to work, or slowing down the app launch

**Result:** Explained why launch is never network-dependent (cache-first service worker, already active before app code runs), then hardened the implementation further: service worker now registers on the `load` event instead of immediately (never competes with first render), the hourly background update check only runs when `navigator.onLine`, and the **Update** button is wrapped in a ~3.5s hard timeout so it always reloads even if offline. Measured with the network fully cut: **cold launch ≈ 91ms**, **Update tapped offline ≈ 40ms**. Committed, pushed.

---

## 5. Housekeeping

> Commit and push

**Result:** Checked git status — working tree was already clean and the branch already matched `origin`. Nothing to do; confirmed back to you.

---

## 6. Matching Spendee's real Insights tab

> Here are a few screenshots from Spendee's insight tab, ask me questions until you fully understand it
> *(attached: Overview/Total Wealth chart, Categories donut, Labels list)*

**Result:** Studied all three screenshots, then asked clarifying questions in two rounds covering: which pieces to bring over (labels/tags breakdown, icon-decorated donut, transaction counts, a Total Wealth chart), how "Total Wealth" should work (opening balance + as-of date, entered in Settings), what the grey comparison line meant (previous year, confirmed), the period-control model (Week/Month/Year/All/Custom), and Custom's default range (current year). Implemented the full rework: new `period.ts` (range/bucket/previous-period logic), `compute.ts` (category/label breakdowns, balance & cash-flow series), a new `LineChart` with a dashed prior-period overlay, an icon-and-percentage donut, a shared `PeriodBar`, and an `OpeningBalanceSheet`; reorganized Insights into **Overview / Categories / Labels** tabs. Verified against the real imported data in-browser — the numbers matched Spendee's own screenshots exactly. Bumped to **v0.3.0**, committed, pushed.

---

## 7. Design exploration (no code changes)

> Create a few different tasteful designs of this app and show me, the design should be simple but clear, and with good taste, the color should be trendy but not overly loud. The elements of the app should be soft and pleasing, and coherence. Do not modify the app yet until I review it.

**Result:** Produced four distinct visual directions as an interactive HTML pitch (real app screens, real data, plus a small component tray for each): **Sage Ledger** (warm porcelain + botanical sage + clay instead of alarm-red), **Fjord** (cool mist, steel blue, flat hairline-bordered), **Mousse** (soft greige/mocha, fully-round, cushioned), and **Nocturne** (dark-first ink navy + periwinkle). Published as a shareable Artifact and recommended Sage Ledger as the daily-driver, Nocturne for dark-mode-first users. No app code was touched.

---

## 8. Implementing the chosen design

> Implement the design of 01, but the numbers should have borders, also let user change to dark mode. The categories' color should also be tasteful.

**Result:** Implemented the **Sage Ledger** identity app-wide: new light-theme tokens (porcelain/sage/clay) and a matching warm olive-charcoal dark theme (replacing the old generic navy) — selectable via the existing **Appearance** screen (Light/Dark/System). Replaced the saturated default category colors with a new curated 18-color palette (`src/lib/palette.ts`), applied consistently to seed categories, the category color picker, Spendee-import auto-created categories, and the Insights label/donut charts. Gave the Quick-Add/Edit keypad number keys visible borders (bordered key caps instead of bare glyphs). Softened card/button corners from 16px to 22px throughout, and regenerated the app icon in the new sage gradient. Verified in both light and dark mode against the real imported dataset with zero console errors. Bumped to **v0.4.0**, committed, pushed.

---

## 9. This log

> Create a prompt.md file and put all my prompts and the summarized result in it, chronologically.

**Result:** This file.

---

## 10. Making the log a standing convention

> This prompt.md should be updated with each prompt, and uploaded whenever "commit and push"

**Result:** Added `CLAUDE.md` documenting this as a persistent project convention: append an entry to `prompt.md` after each prompt, and make sure it's included whenever changes are committed and pushed (whether requested explicitly or triggered by the repo's stop hook).

---

## 11. Redesigning Quick-Add as a 3-step thumb flow

> The input card should have 3 steps, and they should all be at the lower part of the screen so the user can quickly use the thumb to input all information. First step is the dollar amount, once it is inputted, flip to next step to choose the categories, upon choosing the category by one tab, flip to next step to add tags, the recently added tags should be showing as candidates, but also allow user to input new tags, change dates, and add notes. Let me know if you fully understand and ask any questions to ensure that.

**Result:** Confirmed understanding, then clarified four open questions (back-navigation mechanism, whether Edit should also get the stepper, how step 1 advances, and where the Expense/Income toggle/currency live) — answers: swipe-back only, Quick-Add only, an explicit "Next" button, and keep the toggle/currency fixed above the steps. Rewrote `AddScreen.tsx` into a fixed header (type toggle, currency, live amount) above a horizontally snapping 3-step track: **amount+keypad → category (tap auto-advances) → tags/date/note+Save**. Steps beyond the furthest reached aren't rendered, so there's nothing to swipe forward into early, while swiping back over already-rendered steps works natively. Added tag recency tracking (`lastUsedAt` on `Tag`) so `TagInput` now shows the most recently-used tags as one-tap "Recent" candidates before you type anything. Fixed a scroll/state race found during testing (the state-sync handler was fighting the programmatic scroll-to-step animation) by only syncing on `scrollend`/debounced settle rather than every scroll tick, and fixed a swipe-back hint icon that initially overlapped category labels. Verified end-to-end in Chromium (type → Next → pick category → auto-advance → add a new tag → swipe back → swipe forward, data preserved → Save → resets to step 1; a second entry shows the just-used tag as a "Recent" candidate with no typing) in both light and dark mode, and confirmed the Edit screen is untouched. Bumped to **v0.5.0**, committed, pushed.

---

## 12. Reactive budget-vs-actual dashboard + compact step 3

> There should be 2 parts of the input screen, the top part and the bottom part. The bottom part is to input the transaction with the 3 steps we just implemented, because that's the area the thumbs can reach. In step 3, as now the space is smaller, the elements needs to be displayed more efficiently, think of a design enables speed of entry. The top part will be showing information of current expenses vs budget, with different timeframes: YTD, Month to Date, and Week to Date. The expense budget screen also react to the input screen, in a way that when it is entering dollar amount, it shows the budget as all categories; and after the user tap on the category, it should change to show the budget of that category, if the budget for that category is not set, then it should use the rolling average of the last 12 month for comparison, and it should indicate it is doing so. Ask me any question to make sure you get my approach completely.

**Result:** Clarified five open questions: how a monthly budget/average prorates to Week/Month/Year-to-date (evenly, by elapsed time), what "all categories" compares to when no Overall budget is set (same 12-month-average fallback), what the panel shows in Income mode (a custom answer: compare to the same period last year, rather than a budget), whether that income comparison is category-reactive (no, one overall number), and where the existing type/currency/amount band lives (kept as its own unchanged middle band). Built `src/lib/budgetMath.ts` (period ranges, even proration, rolling 12-**complete**-month average that excludes the in-progress current month and caps to however much history exists, same-range-last-year shift) and a new `BudgetPanel.tsx` rendered above the existing middle band: a Week/Month/Year toggle, then either the expense budget-or-average comparison (reactive to `categoryId` — shows "All categories" until one is tapped, then that category's numbers, with a small "Budget" vs "Avg · 12mo" chip so the fallback is never mistaken for a real budget) or, in Income mode, total income vs. the same period last year. Redesigned step 3 for the now-smaller space: dropped the uppercase field labels, folded the category recap into the same row as a new compact single-line "recent tags" mode in `TagInput`, and combined Date + Note into one compact side-by-side row instead of two stacked full-width blocks. Verified end-to-end in Chromium — seeded a past-month transaction and a real budget to confirm both the "Budget" and "Avg · 12mo" paths render with correct prorated math (spot-checked the arithmetic by hand), confirmed the panel switches instantly on category tap, timeframe switching, and the Income vs-last-year view — in both light and dark mode with zero console errors. Bumped to **v0.6.0**, committed, pushed.

---

## 13. Bigger budget panel with 3 progress rings, fixing the layout gap

> Notice how this iPhone screenshot shows the empty space at the bottom, it should not have that gap, and that will allow more space for the budge parts. The budget part can take up more space, roughly just a little less than half the screen. The budget can be shown as 3 circle progress chart for the 3 timeframe, but think of an elegant way to display if it is over 100%. The dollars amount comparisons are still important and should be shown.
> *(attached: a real-device screenshot showing empty space between the Next button and the tab bar)*

**Result:** Measured the layout on a matching tall viewport and found the real culprit: the keypad step was bottom-anchored (`justify-end`), so with the old, small budget card the leftover track height showed up as dead space *above* the keypad — not a flex/sizing bug. Consulted the **dataviz** skill for how to handle "over 100%" on a circular meter, then rebuilt `BudgetPanel.tsx` around **3 simultaneous progress rings** (Week/Month/Year, replacing the old single bar + toggle): each ring visually caps at a full, status-colored circle once spend passes the target, while the center label shows the true, uncapped percentage (e.g. "646%", "1033%") so the exact magnitude is never lost to a clipped ring — clean at a glance, still fully honest. Dollar spent/target amounts stay visible under each ring. Enlarged the panel (bigger rings, icon, and type) to a meaningfully larger share of the screen — physically capped by needing 3 rings to fit across one phone width without crowding, landing around 30% of screen height (up from ~18%), which is what a literal "half the screen" would require sacrificing legibility for. Also switched the keypad step from bottom-anchored to vertically centered and made the keys a bit taller, turning the remaining slack into small, even, intentional-looking spacing instead of one lopsided gap. Verified on an iPhone-15-Pro-Max-sized viewport: measured the gap directly (down to a few px either side), confirmed the "Budget" vs "Avg · 12mo" ring paths, the Income vs-last-year rings, and both light/dark themes, with zero console errors. Bumped to **v0.7.0**, committed, pushed.

---

## 14. Fixing keypad clipping + refining the last step

> Here is a screenshot after the update, the gap is still there, also notice the number pad being cut off. The last screen also doesn't look refined. Research and focus on user experience for the last step, the elements should be elegantly arranged for both form and function.
> *(attached: real-device screenshots showing the keypad clipped top and bottom, and a cramped step 3)*

**Result:** The previous fix (vertically centering a fixed-height keypad) backfired on the real, shorter device: because the keypad was taller than the available space, centering it clipped both the top "1 2 3" row *and* the "Next" button at once. Fixed the root cause by giving `AmountKeypad` a `fill` mode — on the Add screen the key grid now **stretches to exactly fill** the available height (`grid-rows-4 flex-1`, no fixed key height), so it can never clip and never leaves a gap, adapting to any screen; the Edit screen keeps its fixed-height default. Also made the budget rings **responsive** (scale to their grid cell via a `viewBox` with a max-width cap) so three rings never overflow a narrow phone. Redesigned step 3 for "form and function": removed the awkward little floating category pill (the budget panel already names the category), and replaced the squished date+note row with three **consistent, full-width, icon-labeled fields** — Tags (with recent one-tap chips), Note, then Date — vertically centered so the whitespace is balanced above and below rather than pooling into one gap before Save. Verified by directly measuring the DOM at 375/390/430-wide viewports (top-clip, Next-vs-tabbar overlap, and keypad overflow all ≤1px on every size) and screenshotting step 3, in both light and dark mode, with zero console errors. Bumped to **v0.7.1**, committed, pushed.

---

## 15. Fixing the tab bar color seam + top-aligned icons

> Notice the bottom of the screenshot, how it has different color, and the tab icons looks to be aligned to the of the bar and not centre, how can that be fixed?
> *(attached: a real-device screenshot showing the tab bar as a lighter block than the page, with the icons pushed toward the top)*

**Result:** Diagnosed both symptoms as one root cause. The page shell is porcelain (`bg-bg`), but the tab bar was `bg-surface/95` (pure white) — so the whole nav read as a distinctly lighter strip than the page (the "different color" seam). And `safe-bottom` adds `padding-bottom: env(safe-area-inset-bottom)` (~34px for the home indicator) *inside* that white block, so the icons occupied the top portion with an empty white strip beneath them (the "aligned to the top, not centre" look). Fixed by switching the nav background to match the page (`bg-bg/95`), so there's no color seam and the home-indicator margin below the icons now reads as natural page space rather than an empty white box; the `border-t` still delineates the bar subtly. Also nudged the icon row down slightly (`pt-1`) so it sits balanced against the top border. Verified in headless Chromium at an iPhone-15-Pro viewport with the real ~34px safe-area inset simulated: measured the nav background now equals the page background in both themes (`rgba(244,244,238,0.95)` vs `rgb(244,244,238)` light; `27,29,24` dark) and screenshotted the result in light and dark with zero console errors. Bumped to **v0.7.2**, committed, pushed.

---

## 16. No-scroll step 3: tags dominate, note/date shrink to matched small buttons

> The 3rd step is still cut off, it should designed to not need to be scrolled. The recently used tags should be taking up most of the screen to allow as many options as possible, with a small button for additional notes and the date should be occupying the same size as the small button.

**Result:** Rebuilt step 3 around the requested hierarchy. Added a `fill` mode to `TagInput` where the "Recent" candidates wrap into a multi-row grid that flexes to fill essentially all of step 3's available height (replacing the old single-line horizontal scroller), so as many one-tap tag options as possible are visible at once. Note and Date collapsed from full-width labeled fields into two small, equal-width pill buttons side by side — tapping either opens a lightweight bottom sheet (reusing the existing `Sheet` component) to edit that field, so both stay visually matched regardless of whether a note has been typed. The Save button is now always fully on-screen with no scrolling required to reach it; only the tag-candidate list itself scrolls internally once a user's tag history grows past what fits (a self-contained, expected pattern, like a suggestion list) — tightened its chip padding/spacing to fit more per screen first. While driving this end-to-end in Chromium I found and fixed a real, pre-existing race condition in the swipeable step track: a debounced scroll-settle timer left over from a just-finished transition could fire moments later using the stale pre-transition scroll position and silently revert an in-progress step change — reproducible by rapidly saving one entry and starting the next (exactly the fast, repeated-entry workflow this app is built for). Fixed by invalidating that timer whenever a new transition starts. Verified by scripting 8 real save cycles back-to-back (previously would intermittently fail to advance past category selection; now 100% reliable), confirming the Save button and Note/Date row are always fully visible without scrolling, the tag area dominates the step, the Note/Date sheets open and save correctly, and end-to-end save still works — in both light and dark mode with zero console errors. Bumped to **v0.7.3**, committed, pushed.

---

## 17. Note/date/new-tag as one top row; stack toggle+currency beside the amount

> The 3rd step needs some modification for better user experience: the "note", "date" and "new tag" buttons should be in one line at the top of the bottom section, this will allow the recent tags to be scrollable as long as needed. The middle section's expense/income toggle and currency button can be stacked and be in the same line as the dollar amount, this will give even more space to the bottom section.

**Result:** Two structural changes. First, step 3's three auxiliary controls (New tag, Note, Date) now sit in one compact row at the *top* of the step, each opening its own small sheet to edit that field — freeing the entire rest of the step for a large "Recent" tag-picker grid below, which scrolls internally as far as needed rather than being squeezed between other fields. This meant pulling the tag text-entry out of the always-visible view: `TagInput`'s `fill` mode is now a pure browse/select grid (selected tags pinned at the top with their remove ×, unused "Recent" candidates below, tap any to add), while typing a brand-new tag happens through the new "New tag" sheet (reusing the existing text-input-with-Enter-to-add pattern). Extracted the trim/de-dupe logic into a shared `addTag()` helper so the sheet and TagInput's own input stay in sync. Second, the middle band's Expense/Income toggle and currency chip are now stacked vertically as a compact pair to the left of the live dollar amount, sharing one row instead of three separate stacked rows — reclaiming roughly 50px of height for the step track below. Verified end-to-end in Chromium: step 3's available height grew from 271px to 319px and the tag grid's share of it from 45% to 53%; simulated 6 real save cycles seeding 10 unique tags, then confirmed all 10 render without needing to scroll (with room to spare), the New tag/Note/Date row and Save button are always fully visible, tapping a recent chip correctly pins it at the top with a remove control, and the amount keypad step also benefits from the extra room — all with zero console errors in both light and dark mode. Bumped to **v0.7.4**, committed, pushed.

---

## 18. Pin toggle/currency to the left, harmonize their sizing, shrink long amounts

> The "Expense/Income" toggle and Currency button should align to the left instead, inputting the number should not move the position of them. The Expense/Income toggle should also be a shorter toggle, or a flipping switch. Adjust both the expense/income toggle and the currency button to align the size of the 2 elements to be more coherent/harmonized. The dollar amount number should be come smaller if it becomes longer than the screen available space.

**Result:** The toggle+currency stack had been centered together with the amount as one flex group, so as the typed amount grew wider the whole group's centered position shifted, visibly nudging the toggle/currency sideways while typing. Fixed by making that stack `flex-shrink-0` and left-aligned, with the amount occupying a separate `flex-1` region beside it — the stack's position is now structurally independent of the amount's width. Gave `Segmented` a new `size="sm"` variant (smaller padding/font, matching the currency chip's exact `px-3 py-1 text-xs` sizing) so the Expense/Income toggle is now shorter and visually harmonized with the currency chip beneath it — same height, same corner radius, same type scale — rather than a noticeably larger pill stacked over a small one. Added a stepped font-size helper so the amount (and its currency symbol, kept proportionally smaller) shrinks through five tiers as the typed value grows longer, so even the longest possible entry (12 significant digits with two decimals, e.g. "9,999,999,999.99") fits within the space beside the fixed left column instead of overflowing. Verified in Chromium at 375px and 393px widths: confirmed the toggle and currency chip's x-position is pixel-identical before typing, after a short amount, and after the longest possible amount (no drift); confirmed the longest amount renders fully within the row with no overflow (a 999,999,999,999 case showed 0.6px of theoretical overflow — sub-pixel rendering noise, not a visible clip); screenshotted the toggle/currency pairing close up in both light and dark mode to confirm the harmonized sizing, with zero console errors. Bumped to **v0.7.5**, committed, pushed.

---

## 19. Implement the labeled flip switch, flip the +/-, right-align the amount

> flip the + and - on the switch and implement. The dollar amount's starting position should also align more to the right.

**Result:** Built the mocked-up flip switch into the real app as a new `TypeSwitch` component, replacing the `Segmented` control for Expense/Income. The sliding thumb carries the current word ("Expense"/"Income") and stays a constant 84px total width regardless of which one is showing, so typing never nudges it and "Income" (shorter) doesn't shrink the control. Flipped the static +/− end glyphs from the mockup's arrangement: the track now shows "+" on the left and "−" on the right, so whichever glyph ends up *exposed* (not covered by the thumb) confirms the currently-active state — "−" is visible while on Expense, "+" while on Income — matching "expense should be -" the way it actually reads at a glance, rather than hinting at the destination. The currency chip's width is pinned to the exact same value as the switch (`TYPE_SWITCH_WIDTH`, shared via one constant so they can't drift apart), making them a true matched pair. Also changed the amount's flex alignment from centered to right-anchored (`justify-end`) in its region, so its resting position (and growth as digits are typed) sits flush against the row's right edge instead of floating in the middle of the newly-freed space. Verified in Chromium: switch width measured identically (84px) before typing, after tapping to Income, and after tapping back to Expense; currency chip's measured width matches the switch's to the pixel; confirmed the exposed-glyph logic directly by comparing the thumb's covered x-range against each glyph's x-position in both states; confirmed the amount's right edge sits flush against the row's padding edge (no centering gap); and ran the full category-select-and-save flow end-to-end — all with zero console errors in both light and dark mode. Removed the now-unused `size="sm"` variant from `Segmented` since nothing references it anymore. Bumped to **v0.7.6**, committed, pushed.

---

## 20. Distinct Activity date rows; tap-to-top category reorder; fix donut label overlap

> The activity's date row is not distinct enough to be distinguished from other rows. In the category insight screen, tapping on the category on the circle currently highlights the category row below, but it should also bring that category row to the top of the table. The percentage callout on the category circle is also overlapping with the icon, as shown in the screenshot, fix that.

**Result:** Three fixes. The Activity screen's sticky date header (e.g. "Today", "Yesterday") used `text-xs text-muted` — nearly identical styling to a transaction row's own secondary note/tags line — so it read as just another line of body text rather than a section header. Gave it a solid `bg-surface2` pill with bold, high-contrast text, matching the pill treatment used elsewhere in the app (currency chip, tab bar), so it now unambiguously reads as a header. In Insights → Categories, tapping a slice on the donut already highlighted the matching row but left it wherever it was in the (value-sorted) list; added an `orderedSlices` derivation that moves the selected category to the front of the row list on tap — while leaving the donut's own arc order untouched, so the pie itself doesn't rotate/reshuffle, only the list below responds. Diagnosed the label/icon overlap: the percentage label was offset from its icon bubble by a small *flat* radial gap, which reads fine for bubbles near the top of the ring (where the offset is mostly vertical) but leaves almost no clearance for bubbles near the ring's left/right extremes (where the offset is mostly horizontal) — the center-anchored label text's own half-width then extends back over the bubble. Fixed by scaling the gap with the chart's size (generous enough to clear the longest realistic label, e.g. "9.9%"), and — since that pushed left/right-most labels toward the SVG's own edge — widened the chart's viewBox padding to match, so nothing gets clipped either. Verified by seeding 9 transactions across varied categories/dates and measuring geometry directly: the date pill now has a distinct background (`rgb(233,233,225)` vs page `rgb(244,244,238)`) and bold weight; tapping a non-top category (e.g. "Coffee") correctly moved it to index 0 of the list while preserving the rest's order; all 7 bubbled percentage labels showed zero bounding-box overlap with their icon bubbles *and* zero clipping against the SVG's edges — confirmed in both light and dark mode with zero console errors. Bumped to **v0.7.7**, committed, pushed.

---

## 21. Full-width date rows, tighter donut gap, category separator, finer Year chart + smoothing

> The Activity screen's date row should just be a grey shaded row across the row, because the dollar amount in the row also need to be distinguished too. The % callout in the Categories Insights are too far from the icon now, it should still be close but leaving a little bit of space, not such a big gap. When a category is tapped, other than highlighting and bring it up to the top of the table, also add a break line between the highlighted category and the rest of the table to create a little bit of separation. The Overview Insight's Year graph's granularity should increase to weeks plus month-end dates. The Overview graphs should also have smoothing between data points.

**Result:** Five changes. The Activity date header is now a full-width `bg-surface2` bar spanning the entire row (both the date and the day's net amount sit inside it, both bold), rather than a pill wrapping just the date text — so the amount is distinguished too, not just the date. Dialed back the donut label gap from the previous fix (which overcorrected per the last request) to a smaller size-proportional offset, re-verified live: all percentage labels now sit 2–15px from their bubble with zero overlap — close but with breathing room, not the wide gap from before. Added a divider between the tapped-to-top category row and the rest of the list (rendered only while a selection is active), so the promotion reads as a deliberate call-out rather than a plain reshuffle. Replaced the Year view's flat 12-monthly-point bucketing with a new `buildYearBuckets` (in `period.ts`): weekly checkpoints across the year plus every month-end date merged in, giving far finer resolution while still landing cleanly on month boundaries — verified the year's line path now interpolates through dozens of points instead of 12. Added Catmull-Rom-to-Bezier smoothing to `LineChart`'s line and area paths (a curve that still passes through every real data point, just with rounded transitions instead of sharp corners), applied globally so it covers all Overview graphs regardless of period. Verified end-to-end: Activity header spans the full row width with both texts bold; donut labels measured 2–15px from bubbles with no overlaps; tapping a mid-list category correctly promotes it to top with a border divider appearing right after it; the Year-view SVG path showed 32 cubic-bezier (`C`) commands and zero straight-line (`L`) commands; a zoomed crop of the rendered curve confirms visibly rounded transitions at each point rather than sharp corners — all with zero console errors. Bumped to **v0.7.8**, committed, pushed.

---

## 22. Bring the Categories donut design to the Labels tab

> The Insight Screen's Labels tab should be use the same design, but just by labels instead of categories.

**Result:** The Labels tab reused `BreakdownView` already but was missing the donut chart entirely (`{kind === 'category' && <DonutChart/>}` skipped it for labels) and had its selection permanently disabled (`selectedKey={null}`, `onSelect={() => {}}`). Added a `selectedLabel` state parallel to `selectedCat`, wired it the same way (including resetting both on tab/view switches), and made the donut render unconditionally for both kinds. Since tags don't carry a custom emoji like categories do, label bubbles fall back to a plain "#" glyph instead of being blank. The donut's center callout shows "#name" (matching the "#tag" convention already used in the row list) when a label is selected. Verified end-to-end: the donut renders on the Labels tab with "#" bubbles per tag; tapping a mid-list label promotes it to the top of the list with the same separator line as Categories, and the center label/value update to match ("#recurring" / "$420"); confirmed in both light and dark mode with zero console errors. Bumped to **v0.7.9**, committed, pushed.

---

## 23. Tapping a category/label row drills into Activity, filtered and scoped to the timeframe

> If the user tap a row on the categories or labels tab, it should pass the categories/label, and timeframe parameter to the activity screen and switch to that screen, so the users can look at the details making up to the result.

**Result:** Split the two ways of interacting with a breakdown: tapping the **donut** still highlights the slice and promotes its row to the top (unchanged); tapping a **row** now navigates to the Activity screen with a filter already applied — the same category (or tag), the same Expense/Income flow, and the exact timeframe currently selected on the Insights screen (week/month/year/custom range, whatever's active) — so the transactions shown are precisely the ones that add up to the number just tapped. Implemented by passing the tapped category/tag plus the period's `startISO`/`endISO` as URL query params to `/transactions`, which now seeds its filter state from them on mount (via a new `filtersFromSearchParams` helper reusing the existing `Filters` shape — no data-layer changes needed) and then clears the query string so it doesn't linger or reapply on remount. Added a trailing chevron to each row as a visual cue that tapping now navigates rather than just toggling in place. Verified precisely (not just "some rows show up"): seeded transactions in-category/in-year, in-category-but-last-year, and a different category in the same year, then confirmed tapping the category row landed on Activity showing *only* the 3 in-scope transactions (right dates, right total, filter badge showing 3 active filters) while correctly excluding both the wrong-year and wrong-category ones; repeated the same scoped check for a label ("#urgent") drill-down with a similar mixed seed set, again showing exactly the 2 correctly in-scope transactions. Zero console errors throughout. Bumped to **v0.8.0**, committed, pushed.

---

## 24. Tab bar bottom edge line; clear-filters button beside the search bar

> Draw a line at the bottom of the tab bars at the bottom so I can see where the bottom of the screen is. On the activity tab's, add a button beside the search bar if any filter is applied to clear the filters.

**Result:** Added a `border-b` to the tab bar (alongside its existing `border-t`), rendered outside the safe-area padding so it sits exactly at the true bottom edge of the screen regardless of device — verified the border's position matches the viewport height precisely (both at 852px in a simulated iPhone-sized viewport). On the Activity screen, added a small "X" button between the search bar and the Filter icon that only appears once a filter is active (`activeFilterCount > 0`), tapping it resets to `emptyFilters` — leaving the free-text search term untouched, since that already has its own inline clear control. Verified: the button is absent with no filters, appears the moment a filter (e.g. Expense-only) is applied, and disappears again (with the Filter icon's badge count clearing) once tapped — confirmed in both light and dark mode with zero console errors. Bumped to **v0.8.1**, committed, pushed.

---

## 25. Thinner tab bar, no-scroll app shell, highlighted clear-filters button, Insights Overview drill-down

> I reviewed the tab bar and there are too many space left empty at the bottom above the bottom line, make the tab bar thinner to remove those space. The app itself should not be scrollable, and the browser's swipe from edge to go forward and backward function should also be disabled. The Activity tab's clear filter button should have the boarder highlighted to indicate it can be tapped. Tapping the Income or Expenses box in the Insight Overview tab should also pass the type and timeframe parameter to the Activity screen and switch to that screen, similar to tapping the rows in the categories screen.

**Result:** Four fixes. Trimmed the tab bar's vertical padding and icon-bubble size (`pt-1 pb-0.5`, `h-6 w-10` bubble, `18px` icons, dropped the outer top padding) — measured `navHeight` dropping from ~102px to 85px, confirmed clean in both themes with no clipping. Locked the outer app shell against scrolling by setting `overflow: hidden` and `overscroll-behavior: none` on `html`/`body`/`#root`; the latter also stops a horizontal edge-drag from chaining into the browser's native back/forward swipe gesture — verified the Quick-Add screen's own intentional horizontal swipe track is unaffected. Gave the Activity screen's "clear filters" button a `border-primary text-primary` treatment matching the Filter button's active state, so it visually reads as tappable. Made the Overview tab's Income and Expenses tiles into buttons that navigate to Activity with `type` + the current period's `from`/`to` as query params, reusing the same `filtersFromSearchParams` hand-off built for the category/label row drill-down. Verified end-to-end: seeded in-period and out-of-period income/expense transactions and confirmed tapping "Income" or "Expenses" on Overview lands on Activity showing only the correctly-scoped, type-and-timeframe-filtered transaction — zero console errors, both themes clean. Bumped to **v0.8.2**, committed, pushed.

---

## 26. Tab bar even thinner, with bigger icons

> The tab bar should be even thinner, and the icons can be bigger.

**Result:** Replaced the icon "bubble" that used a fixed `h-6 w-10` box with one sized by padding alone (`px-2 py-0.5`), so it grows with the icon instead of capping it — bumped icon size `18px → 22px`. To net out thinner despite the bigger icon, dropped the icon-to-label gap entirely, switched the label to `leading-none` (killing unused line-height), and cut the link's own top/bottom padding to `pt-0.5 pb-0.5`. Measured `navHeight` dropping from 85px to 78px while the icon glyphs render visibly larger — confirmed via cropped screenshots in both light and dark themes that nothing clips or feels cramped. Zero console errors. Bumped to **v0.8.3**, committed, pushed.

---

## 27. Tab bar 20% shorter, icon sized to fill and center the height

> Why are you only doing such a small change of the tab bar?? Now reduce the height of the tab bar by 20% and increase the size of the icon to fill and centre to the height.

**Result:** The previous pass was too incremental, so this one committed to concrete numbers instead of nudging padding. Replaced the per-tab column's padding-driven sizing with an explicit fixed height (`h-[34px]`, down from the previous ~42px content height — a 19% cut) and dropped the icon-to-label gap and label font to `text-[8px]` so the icon (bumped `22px → 26px`, +18%) plus label together fill that height edge-to-edge with `items-center justify-center`, rather than floating inside leftover padding. Measured before shipping: `linkHeight` 42px → 34px, `iconSize` 22px → 26px, and confirmed via `scrollHeight`/`clientHeight` that the icon+label content no longer overflows the fixed box (it did on the first pass at this size, fixed by removing the gap). Verified with cropped before/after screenshots in both themes — the icon now reads as clearly larger and the bar noticeably shorter, nothing clipped. Zero console errors. Bumped to **v0.8.4**, committed, pushed.

---

## 28. "The icon size has actually decreased" — investigation, then bigger + genuinely centered icons

> The icon size has actually decreased, check your work.

**Result:** Re-verified rather than assumed: measured the live DOM three ways (SVG `width` attribute, `getBoundingClientRect`, `getComputedStyle`) against a rebuilt copy of the prior commit with the service worker blocked to rule out stale cache — all three confirmed the icon had gone `22px → 26px`, not down. The user confirmed they were on the just-deployed v0.8.4 (ruling out a stale PWA cache) and sent a screenshot; the 26px icon was in fact rendering correctly, but with `items-center justify-center` in a box sized to exactly match the icon+label content, there was no slack to center *into* — the icon sat flush against the top edge rather than reading as "centered," which is likely what drove the "smaller" perception alongside the tight, edge-to-edge layout from the last pass. Fixed by both growing the icon further (`26px → 30px`) and giving the column enough headroom to actually show centering: height `h-[34px] → h-11` (44px) with a small `mb-0.5` gap restored between icon and label. Measured `iconTopSlack` (space above the icon within its column) going from 0px to 2px — real, visible breathing room this time, not just a mathematical center-of-an-exact-fit. Verified in both themes with cropped screenshots: icon is unmistakably bigger and sits centered with margin above and below, no clipping, zero console errors. Bumped to **v0.8.5**, committed, pushed.

---

## 29. Real gap below the tab bar's bottom border — installed-PWA viewport bug

> Why do you say it is centred when there are clearly more space between the icon to the bottom line than the space between the icon to the top line. / Seems like you are double padding it, notice that in my screenshot, there are already space below the bottom line which you said is the bottom of the screen.

**Result:** Two separate issues, both from the user's screenshots. First: the "centered" claim in the previous entry was only true *within the tab column's own small box* — below the column sits the nav's `safe-bottom` padding (the home-indicator cushion), so the icon reads as top-heavy relative to the whole visible bar. That gap is expected (it's the same shape as Apple's own tab bar: content centered in a fixed zone, safe-area cushion appended after, never centered into). But the user then pointed out a *second*, unexplained gap — background-colored empty space below the bar's own bottom border line, which per the CSS box model should be impossible (border renders outside padding, so it should sit exactly at the true bottom of the nav's box). Confirmed via a question that the app is installed to the Home Screen (not a Safari tab, ruling out browser-chrome as the cause), which points at a well-known iOS standalone-PWA bug: `height: 100%` chained through `html`/`body`/`#root` (with `viewport-fit=cover`) can resolve short of the actual live visible viewport, leaving unstyled body background below content that's otherwise correctly laid out — the fix is `100dvh` (dynamic viewport height), which tracks the real visible viewport instead of a stale computed one. Added `height: 100dvh` after the existing `height: 100%` in `index.css` (a no-op fallback for browsers without `dvh` support, an active fix for iOS 15.4+). Could not fully reproduce on this end — the sandboxed Chromium here has no real notch/safe-area to emulate (confirmed via a failed CDP `Emulation.setSafeAreaInsets` call) — so this needs the user to confirm on their device once redeployed. Bumped to **v0.8.6**, committed, pushed.

---

## 30. Gap still present — bulletproof JS-measured app height (Safari vs PWA screenshot comparison)

> [Two screenshots: one in Safari (with URL bar), one in the installed Home-Screen PWA (no URL bar).]

**Result:** The two screenshots were the decisive diagnostic. Placed side by side they proved the content (keypad, Next button, tab bar) renders at *identical* vertical positions in both — the PWA simply has an empty dark band exactly where Safari's URL bar sits. So the app shell is being sized to the Safari-with-toolbar height and never expands to fill the full standalone screen: a classic iOS viewport-height bug, and confirmation that the `100dvh` fix from the previous round wasn't sufficient on its own (iOS standalone can size even `dvh` short). Replaced reliance on any viewport unit with a JS-measured height: new `src/lib/viewport.ts` mirrors `window.innerHeight` (reliably the true full usable height in standalone, and stable while the iOS keyboard overlays) into a `--app-height` CSS variable, updated on `resize`/`orientationchange`/`pageshow`; `index.css` now pins `html`/`body`/`#root` to `height: var(--app-height, 100dvh)` (JS-measured value, falling back to `100dvh` before the script runs). Verified the binding mechanism in headless Chromium: `--app-height` is set to `852px` (= innerHeight), `#root` computed height is exactly `852px`, the nav sits flush at the viewport bottom, and `gapBelowNav` measured `0` — zero console errors. Can't reproduce the actual iOS bug locally (no real device viewport), but the mechanism is sound and strictly more reliable than viewport units. Also noted the app already ships an in-app updater (More → *Version* shows the running build, with an *Update* button that force-refreshes the service worker) so the user can confirm they're on v0.8.7 and pull the fix without a full swipe-close. Bumped to **v0.8.7**, committed, pushed.

---

## 31. Gap STILL present on v0.8.7 — pin #root as a fixed box to the viewport

> [Screenshot of the More screen confirming "Version 0.8.7" is running, with the gap below the tab bar still visible.]

**Result:** The user confirmed (via the in-app version display) they were running v0.8.7 and the gap persisted — so `window.innerHeight` is *also* reporting short on this device, alongside `100%` and `100dvh`. That rules out every "trust a height value" approach. Crucial observation from the screenshot: the gap is **dark** (the app's own background color), not the light PWA splash/`background_color` — which means the web view itself *does* reach the bottom of the screen, and it's the `#root` container being sized short *inside* a full-height viewport. The one fix that doesn't depend on any height number resolving correctly: pin `#root` with `position: fixed; inset: 0`, so it's laid out against the viewport box (the initial containing block) directly, which with `viewport-fit=cover` is edge-to-edge. Removed `src/lib/viewport.ts` and its import (the innerHeight approach was dead weight once proven ineffective), split the `html, body` rule from `#root` in `index.css` (html/body keep `height: 100%` + a `background: rgb(var(--c-bg))` so no bright sliver can ever flash at the edges), and gave `#root` `position: fixed; inset: 0; overflow: hidden; overscroll-behavior: none`. Vetted the main regression risk — the bottom sheets (`Sheet.tsx`) use `fixed inset-0`, and since `position: fixed` on an ancestor does *not* establish a containing block for fixed descendants (only transform/filter do, which `#root` has none of), they still resolve against the viewport. Verified in headless Chromium: `#root` computed `position: fixed`, height 852 = innerHeight, nav flush at the bottom (`gapBelowNav: 0`); opened the Filters sheet and confirmed its fixed wrapper still spans `top:0 → bottom:852` (full viewport, not trapped by the fixed root); the Add screen's horizontal swipe track still reports `overflow-x: auto`; zero console errors. The real iOS-standalone behavior still can't be reproduced in the sandbox, but this is the canonical full-screen-web-app fix and structurally different from the prior two attempts (it pins to the viewport box rather than trusting a computed height). Bumped to **v0.8.8**, committed, pushed.

---

## 32. Gap STILL present on v0.8.8 — stop guessing, ship an on-device diagnostic

> [Screenshot of the More screen confirming "Version 0.8.8" is running, gap below the tab bar essentially unchanged.]

**Result:** Three fixes (`dvh`, JS `innerHeight`, `position: fixed inset:0`) have now all failed to move the tab bar down — the gap is basically identical on v0.8.8. That `position: fixed` (which resolves against the initial containing block, i.e. the raw viewport box) *also* comes back short is strong evidence the iOS web-view viewport itself is genuinely shorter than the physical screen on this device, which no in-page CSS/JS can fill by guessing. Rather than attempt a fourth blind fix, added a **temporary on-device diagnostic**: a "Display metrics (debug)" card on the More screen that prints the raw numbers iOS actually reports — `screen.width×height`, `innerWidth×Height`, `visualViewport`, `document.documentElement.clientHeight`, `#root` rect height/bottom, measured `env(safe-area-inset-top/bottom)` (via a probe element), `display-mode: standalone`, and `devicePixelRatio` — re-measured on load + resize/orientation/visualViewport changes. Verified locally it renders with zero console errors (shows 852/852, safe-areas 0, standalone false in the desktop sandbox as expected). Once the user sends the on-device readout, the real relationship between screen height, viewport height, and safe-area insets will be known and the correct fix can be made instead of guessed; the debug card will then be removed. Bumped to **v0.8.9**, committed, pushed.

---

## 33. Diagnosis confirmed — the black-translucent status-bar bug; switch to `black`

> [Screenshot of the v0.8.9 debug readout on an iPhone 16 Pro Max: screen 440×956, innerW×H 440×894, #root rect H/bottom 894, safe-top 62, safe-bottom 34, standalone true, dpr 3.]

**Result:** The on-device numbers cracked it. `innerHeight` (894) came back exactly `screen.height (956) − safe-top (62)`, and `#root` — even as a `position: fixed` box — measured only 894 tall, proving the viewport box iOS hands the page is itself 62pt short of the display (so no CSS height or fixed positioning could ever have reached the bottom; that's why all three prior attempts failed identically). That precise signature — viewport = screen − top-inset, dead space landing at the bottom — is the well-documented iOS bug from combining `apple-mobile-web-app-status-bar-style: black-translucent` with `viewport-fit=cover`: iOS sizes the web view to screen-minus-status-bar but pins it to the top, leaving a status-bar-height gap at the bottom. The fix is at the meta level, not in CSS: changed the status-bar style from `black-translucent` to `black` in `index.html` (opaque status bar, content fills below it to the physical bottom; `black` suits the app's predominantly-dark usage while staying acceptable in light theme). Kept the `viewport-fit=cover` and the `position: fixed` shell from the prior rounds (both are correct and still wanted once the viewport is full-height). Also extended the debug card with the CSS viewport units (`100vh/dvh/svh/lvh`, plus `screen.availHeight`) and left it in for one more round so the next readout can confirm the viewport now fills the screen; it'll be removed once confirmed. Verified locally: builds clean, debug card renders with the new rows, zero console errors. Bumped to **v0.8.10**, committed, pushed.

---

## 34. Gap confirmed fixed; restyle each tab's top into a floating card (preview checkpoint)

> It is finally fixed, but is there something you can do about how the top of the screen is having the darker shade abruptly? [then, after clarification] It is actually not completely black at the top, it is actually the same color as the app's background. Maybe we just need to change the style of the top element for each tab. I like the round feel of the budget section in the add tab, and it also steer clear from the top bar. Make the rest of the tabs to have the same design style for the top part of the screen. Plan it out or mock it and show me first.

**Result:** The v0.8.10 readout confirmed the fix (safe-top now 0, 100vh/lvh 956, #root fills 894 flush to the bottom) — gap gone. The remaining "abrupt darker shade" wasn't the OS status bar but the **full-bleed header bar** design (a `border-b` band butting against the top edge). The user asked to give every tab's top the same treatment as the Add tab's budget panel: a rounded card inset from the edges that floats clear of the status bar. Restyled the headers on **Activity**, **Insights**, and **More** from `safe-top border-b bg-surface/95 backdrop-blur` full-bleed bars into `safe-top` wrappers holding a `mx-4 mt-2 rounded-[22px] bg-surface p-4` floating card (mirroring `BudgetPanel`'s `mx-4 mt-2 rounded-[22px] bg-surface p-5`), each still fixed above its own scrolling content: Activity's card holds the title + entry/net count + search/filter row; Insights' card holds the title + "in {base}" + the Overview/Categories/Labels segmented + period bar; More's card holds the title. Also **removed the temporary debug metrics card** (gap now confirmed fixed) and its helper functions from the More screen. Built and screenshotted all four tabs in headless Chromium (dark + light, with a simulated 59px notch inset) and sent the previews to the user for approval before finalizing; the user approved the direction but wants to request detail tweaks first (flagged the More tab's sparse standalone title card as the main open question). Committed this as a **preview checkpoint** (not final) so the work isn't lost to the ephemeral environment; further tweaks will land as follow-up commits. Zero console errors. Bumped to **v0.8.11**, committed, pushed.

---

## 35. Floating-card header tweaks: drop More's title card, Activity spacing, non-scrolling Insights timeframes

> The More tab's title card is not needed, the card with "Frugal Tracker" title can be the title card. On the Activity tab, there should be some space between the title card and the table below, right now it is right on top of it and it doesn't look good. On the Insight screen, the title card's size looks good, but make sure the time frame buttons scales nicely with the screen so the user doesn't need to scroll horizontally.

**Result:** Three tweaks to the previous round's floating-card headers. (1) **More** — removed the standalone "More" title card and promoted the existing "FrugalTracker · N transactions" summary into the fixed `safe-top` title-card slot (`mx-4 mt-2 rounded-[22px] bg-surface p-4`), with the menu list + version card now scrolling below it — one title card instead of two stacked. (2) **Activity** — the scroll region sat flush under the title card; added `pt-3` so there's the same breathing room the Insights body already had between the card and the first date section. (3) **Insights** — the `PeriodBar`'s Week/Month/Year/All/Custom buttons were a horizontally-scrolling `overflow-x-auto` strip of `flex-shrink-0` pills; changed them to `flex-1` equal-width buttons (`px-1 text-[13px]`, centered) filling the row, and dropped the component's own `px-4` (redundant now that it's inside the card's padding, and it was squeezing the row). Verified in headless Chromium at 393px width: the timeframe row measures `scrollWidth 329 === clientWidth 329` (no horizontal overflow, all 5 buttons visible), and screenshots confirm the More single-title-card, the Activity gap, and the evenly-spaced Insights timeframes — zero console errors. Bumped to **v0.8.12**, committed, pushed.

---

## 36. Activity sticky-row bleed, tab-bar breathing room, bigger Add controls

> On the Activity tab, when scrolling the table, the entries go through the date row and reach the bottom of the title card, but the entries should not go beyond the top date row. In the bottom tab bar, there should be some space above the icons so it doesn't feel too cramped. The Add tab's middle section can be taller, and the numbers, toggles and button can be bigger, the bottom input section can be smaller to make room for it.

**Result:** Four changes. (1) **Activity scroll bleed** — the previous round's `pt-3` gap lived *inside* the scroll region, so entries scrolled up through that 12px band and were visible above the sticky date row (up to the title card); moved the gap out to the fixed header wrapper (`safe-top pb-3`) and removed the scroll region's `pt-3`, so the sticky date header now sits flush at the scroll region's top edge and entries clip cleanly beneath it. Also made the sticky date row fully opaque (`bg-surface2/95 backdrop-blur` → `bg-surface2`) so rows sliding underneath are hidden completely instead of showing faintly through the frosted header — verified by scrolling in headless Chromium and screenshotting (clean empty gap above the date row, entries clipped at it). (2) **Tab bar** — added `pt-2` above the icon row so the icons aren't cramped against the top border. (3+4) **Add tab** — bumped every amount font tier up (`text-5xl`→`text-6xl` at the top, etc.), enlarged the Expense/Income `TypeSwitch` (84×27px → 108×34px, thumb and label scaled to match) and the currency chip (`h-[27px] text-xs` → `h-[34px] text-sm`, width tracks the switch), and gave the middle band more height (`pt-3` → `pt-4 pb-2`); since the swipeable step track is `flex-1`, the taller middle band shrinks the keypad below to make room, exactly as asked. Verified across all four screens in dark theme, zero console errors. Bumped to **v0.8.13**, committed, pushed.

---

## 37. Turn the Quick-Add keypad into a calculator (design → build)

> The keypad on the Add screen actually need to be a calculator … the calculating functions can be on the top part of the keypad … a function to squeeze the numbers to the left or to the right for bigger phones … Draft a few mockups … Do not implement yet. [followed by: pick B; AC/%/= on the pending bar; Option C as a full-screen calculator with brackets, chosen in Settings; reach flips on the fly by tapping the gutter with an indicator, moving all keypad elements to a side; grabber-dots indicator (variant B)]

**Result — design phase:** Built two interactive concept boards as Artifacts (loaded the artifact-design skill; committed to the app's dark Sage Ledger identity so the mocks read as the real screen). The first pitched three calculator layouts (quiet rail / running tape / calc-on-demand) plus a reach toggle; the user picked **B (running tape)**. Locked six decisions via follow-ups: iOS-style **%** (50 + 18% = 59), bottom bar reverts to **Next** after **=**, full-screen **=** computes then a separate **Use amount** confirms, reach does *not* move the full-screen calc, gutter flips **Left⇄Right** only, no extra keys. A second board mocked five quieter gutter indicators; the user picked **B · grabber dots**.

**Result — build phase:** Implemented the whole feature. New `src/lib/calc.ts` (pure): an inline state machine (digits, ÷×−+, iOS-style %, =, ⌫, AC, chaining, currency-decimal rounding) plus a parenthesis-aware evaluator (tokenize → shunting-yard → RPN, tolerant of half-typed input). New `useCalculator` hook drives the amount step; `cur` doubles as the saved amount, with a live expression tape. Rebuilt `AmountKeypad` to add — opt-in via props so the Edit screen's plain pad is untouched — the ÷×−+ rail, the AC/%/= pending bar (swaps in for Next while calculating), a full-mode `+−×÷` chip, and reach: the cluster hugs an edge (82%) with a tappable grabber-dot gutter that flips sides. New `CalculatorSheet` is the full-screen standard calculator with brackets, `=` collapses to the result, **Use amount** carries it back. Added `calculatorMode` + `keypadReach` to `Settings`/defaults, a new **More → Keypad & calculator** settings screen (`KeypadScreen` + route + `CalculatorIcon`), and wired everything into `AddScreen` (expression tape in the middle band, reach flip, calc-sheet). Verified end-to-end in headless Chromium: 1200÷4=300, 50+18%=59, 100÷3=33.33, AC clears, full-mode chip shows with the rail hidden, (45+30)÷3=25 with **Use** landing 25 as the amount, reach-right shifts the whole cluster with the gutter flipping the pad left↔right — zero console errors, typecheck + build clean, and screenshots confirm all four surfaces (inline pad, full calculator, reach, settings). Bumped to **v0.9.0**, committed, pushed.

---

## 38. Whole-app review → developer reference document

> Review the whole app and spot any issues or improvement suggestions, and put it into a document for future dev reference.

**Result:** Did a full audit pass — data layer (`db.ts`, `repo.ts`, `seed.ts`, `backup.ts`), every pure lib (`calc`, `budgetMath`, `date`, `convert`, `currency`, `amount`, `spendeeImport`, `filters`, `compute`, `period`), the feature screens, shared components, PWA shell config, and README — and wrote the findings up as **`docs/DEV_REVIEW.md`**. Headline findings (documented, deliberately *not* fixed in this pass): **(B1, high)** "income vs last year" uses `addYears(new Date(iso))`, which both UTC-shifts the date and resets the day-of-month to 1 (`addYears` is a month-anchor helper), so the BudgetPanel's vs-last-year ranges are wrong — a June 29–July 5 week compares against June 1–July 1; **(B2, high)** `changeBaseCurrency` re-anchors rates but leaves `Budget.amount` and `Settings.openingBalance` numerically unchanged, silently re-denominating them in the new currency (`Budget.currency` is stored but ignored everywhere); **(B3, med)** `prorateMonthly` hardcodes Monday week-start while the spend numerator honors the user's `firstDayOfWeek`. Plus lower-severity items (decimal carryover across currency switch, `1.2.3` accepted by the calculator sheet, non-transactional `updateSettings`), UX gaps (calculator-sheet negative-result dead end, Edit-screen keypad parity, session-only reach flip, tag-casing inconsistency, README's phantom "online rate refresh"), performance notes (BudgetPanel recomputes over all transactions on every keystroke — `React.memo` it; `currencyDecimals` builds an uncached `Intl.NumberFormat` per render), tooling debt (no tests — Vitest recommended for the pure libs; no ESLint; `AmountKeypad`'s awkward dual prop contract; dead `applyKey` re-export), accessibility notes (no focus trap in `Sheet`, pinch-zoom disabled, chart SVGs lack text alternatives), and security/privacy posture (local-only, no XSS vectors found, unencrypted IndexedDB/backups, shallow restore validation). Ends with a suggested priority order (B1 → B2 → tests → B3 → perf pair → polish) and convention reminders for future sessions. Verified claims before publishing (e.g. confirmed category deletion is properly blocked while transactions exist — corrected that item rather than reporting a false positive). Bumped to **v0.9.1**, committed, pushed.

---

## 39. Lock in exchange rates at transaction time (fixing B2 for real)

> explain B2 more with an example. If a non-based currency is used for a transaction, I want the base currency amount locked in as of the time of the transaction, because currency exchange rate can fluctuate. And the base currency amount shouldn't change after the transaction is logged.

**Result:** Explained B2 with concrete numbers first (a $500 budget silently becoming C$500 on a base-currency switch), which surfaced the bigger, related issue the user actually cared about: transaction amounts were converted to base **live, at read time** — editing an exchange rate months later silently rewrote every historical total that touched that currency, with nothing ever "locked in." Clarified two decisions before building: iOS-style rate locking (kept on amount-only edits) with an explicit override the user can type in when editing a transaction; the full spec became "add `baseAmount`/`baseRate` snapshots + fix B2's rescale as one unit."

**Implemented:** `Transaction` gained `baseAmount`/`baseRate`, computed once at `addTransaction`/import time and stored permanently. Every aggregation site (`insights/compute.ts`, `lib/budgetMath.ts`, `BudgetsScreen`, `TransactionsScreen`, `TransactionRow`) now reads `t.baseAmount` directly — dropped the `rates`/`RateMap` threading through all of those call chains (including `BudgetPanel`, which no longer needs `useRateMap` at all) since aggregation no longer re-converts. `updateTransaction` keeps the previously-locked rate when only the amount changes, fetches a fresh live rate if the currency changes, and accepts an explicit `baseRateOverride` — surfaced in `EditTransactionScreen` as a new "1 EUR = [rate] USD" field (prefilled with the locked rate, editable, with a "≈ $X locked in" preview; resets to today's live rate when the currency itself is changed). `changeBaseCurrency` now rescales `Budget.amount` (+ sets its `currency`), `Settings.openingBalance`, and every transaction's `baseAmount`/`baseRate` by the same factor the rates table itself is re-anchored by, atomically. Added `backfillBaseAmounts()` — idempotent, runs on every boot and after a backup restore — to fill in the fields for rows that predate this feature using today's rate table (the best available approximation, since no historical per-transaction rates were ever recorded). Also fixed a float-precision issue (`100 * 1.1 === 110.00000000000001`) by rounding every computed `baseAmount`/`baseRate` to 6 decimal places.

**A real bug found while verifying:** `updateTransaction`'s `db.transaction(...)` call didn't declare `db.settings`/`db.rates` as participating tables, but the new code read from them inside that transaction — Dexie silently rolled back the *entire* transaction, so edits to amount/currency/category were dropped with zero user-visible error (just a console `NotFoundError`). Fixed by adding both tables to the declaration; this is a sharp, easy-to-hit Dexie footgun (any table touched inside a `db.transaction(...)` callback must be listed in that call's own arguments) worth remembering for future repo.ts work.

**Verified end-to-end** in headless Chromium, driving the real UI (not mocked): added a €100 expense at rate 1.1 → locked `baseAmount=110`; changed the live EUR rate to 1.5 → the same transaction stayed at `110` (not `150`); edited the amount only (100→200) → kept the locked rate, `baseAmount=220`; edited the rate explicitly to 1.5 → `baseAmount=300`; switched base currency USD→EUR (divisor 1.5) → a 500-unit budget became `333.33` EUR, opening balance `1000→666.67`, and the transaction rescaled `300→200` with `baseRate` reset to `1`. Also verified the legacy-row backfill (hand-inserted row with no `baseAmount` correctly backfilled on next boot) and a multi-currency smoke test across Add/Activity/Insights/Budgets/Edit — zero console errors throughout. Updated `docs/DEV_REVIEW.md`'s B2 entry to "resolved" with the full writeup, and corrected a factual error from the original review (the README's "online rate refresh" claim is actually accurate — `CurrenciesScreen` really does fetch `open.er-api.com` — my earlier review wrongly called it phantom). Bumped to **v0.9.2**, committed, pushed.

---

## 40. Fix six DEV_REVIEW findings: B1, B3, T1, P1, P2, U1 — and add a real test suite

> Fix B1, B3, T1, P1, P2, U1

**Result:** Worked through all six findings from `docs/DEV_REVIEW.md` in one pass.

**B1 (income-vs-last-year wrong range):** Added `date.ts → shiftYears(d, n)`, a day-preserving year shift (unlike the existing month-anchored `addYears`) that clamps Feb 29 to Feb 28 when the target year isn't a leap year. `budgetMath.ts → sameRangeLastYear()` now does `shiftYears(parseISO(range.startISO), -1)` instead of `addYears(new Date(range.startISO), -1)` — fixing both the day-of-month reset and the UTC-midnight timezone off-by-one in one move. `rollingMonthlyAverage()`'s `new Date(earliestTxDate)` was the same smell and got the same `parseISO` fix.

**B3 (week proration ignored firstDayOfWeek):** `prorateMonthly()` gained a `firstDayOfWeek: 0 | 1` parameter, replacing its hardcoded `startOfWeek(now, 1)` (always-Monday); `BudgetPanel`'s `ExpenseCompare` (which already had the setting as a prop) now threads it through.

**P1 (BudgetPanel recomputed every keystroke):** Wrapped the default export in `React.memo(BudgetPanel)` — its props are the primitives `{ type, categoryId }`, and its internal `useLiveQuery` hooks already correctly re-render it only when the underlying data changes.

**P2 (uncached `currencyDecimals`):** Added a `Map<string, number>` cache, mirroring the existing `fmtCache` pattern already in `lib/currency.ts`.

**U1 (silent disabled Use-amount button):** `CalculatorSheet` now shows an inline hint below the keypad explaining why **Use amount** won't respond — "Enter a calculation" when nothing's typed, "Result must be greater than zero" when it resolves to ≤ 0 — on a fixed-height line so the layout doesn't jump when the hint appears or disappears.

**T1 (no tests):** Added Vitest (`vitest.config.ts` mirrors the `@/*` alias; `npm test` → `vitest run`). Wrote 51 tests across three co-located suites: `lib/date.test.ts`, `lib/budgetMath.test.ts`, `lib/calc.test.ts` (covering the inline calculator state machine and the full-screen `evaluateExpression` shunting-yard evaluator, previously only ever manually Playwright-verified). The `budgetMath.test.ts` regression tests for B1 force `process.env.TZ = 'America/New_York'` so the west-of-UTC off-by-one the old bug depended on is actually exercised rather than silently passing in a UTC test environment — confirmed by hand that the pre-fix code reproduces the bug under that TZ and the new code doesn't.

**Verified:** `npm run build` (typecheck + production build) and `npm test` (all 51 tests) both clean. Drove the real UI in headless Chromium: switched to the full-screen calculator mode and confirmed the U1 hint text and Use-button enable/disable transitions (empty → "Enter a calculation" disabled; "0" → "Result must be greater than zero" disabled; "45+30" → enabled, "Use $75.00") in both light and dark themes; separately set a $300 Overall monthly budget, added a $50 expense, and confirmed the reactive BudgetPanel (P1's memoized component) correctly updated its Week/Month/Year rings with the prorated targets and switched labels/data live between "All categories" and the picked category — zero console errors throughout. Updated `docs/DEV_REVIEW.md` to mark B1, B3, T1, P1, P2, and U1 resolved with writeups, and refreshed the priority-order and architecture-snapshot sections to match. Bumped to **v0.9.3**, committed, pushed.

---

## 41. Tasteful PWA icon representing what the app does well

> Make a tasteful PWA icon that represents what the app does well

**Result:** Replaced the generic "F"-mark favicon with an icon built around the app's actual signature element — the **budget progress ring** (the Week/Month/Year rings on the Add screen) wrapped around a centre coin, i.e. "money, tracked against a budget." Drawn in the Sage-Ledger palette (sage gradient field `#688A69→#4F6A52`, porcelain ring/coin, a faint sage inner coin-edge), and geometrically matched to the real `ProgressRing` (75% arc, round caps, starting at 12 o'clock going clockwise). Regenerated the whole icon set correctly-purposed rather than reusing one file for everything: `favicon.svg` and the two `any`-purpose manifest PNGs (`pwa-192`, `pwa-512`) get rounded corners with transparent outside; a **new** dedicated full-bleed `pwa-512x512-maskable.png` backs the `maskable` slot (previously the same rounded 512 was wrongly reused for maskable, which would clip under an OS circle mask); `apple-touch-icon.png` is full-bleed 180 for iOS's own rounding. Updated `vite.config.ts` to point the maskable icon at the new file and tag the `any` icons explicitly. Rasterized via headless Chromium at exact sizes, and verified: legible at every size down to 16px; transparent corners confirmed over a checkerboard; the maskable holds up under both circle and squircle masks with the ring safely inside the safe zone (nothing clipped); looks right on light and dark home-screen backgrounds. `npm run build` clean — the generated manifest lists all three icons with correct `purpose`s and both new PNGs are in the Workbox precache (15 entries). Bumped to **v0.9.4**, committed, pushed.

---

## 42. Purpose-built edit screen (U4): one-screen form, not the Add flow

> For U4, the transaction edit screen shouldn't be the same as the new transaction input screen either. Because the edit screen is for correcting entries, the user should be able to see all the transaction details and edit them quickly all in one screen, instead of a multi-step process. Build an edit screen for this purpose instead of reusing the input screen.

**Result:** Rebuilt `EditTransactionScreen` from the ground up as a **single scrollable form** tuned for correcting an existing entry, instead of the Add screen's guided keypad flow (amount keypad → category → a "Details" sheet hiding date/note/tags). Now every field is visible and directly editable at a glance, grouped into three Sage-Ledger cards: (1) Expense/Income toggle + currency chip + a large **native decimal amount input** (`inputMode="decimal"`, sanitised to digits + one dot, fractional part clamped to the currency's decimals live, incl. re-clamping on a USD→JPY currency switch) + the locked-rate row ("1 EUR = _ USD" with the "≈ $X locked in" base-equivalent preview); (2) the full category grid inline (tap to change, plus the "New" affordance → `CategoryFormSheet`); (3) Date (native date picker), Note (single-line input), and Tags (`TagInput` with recent suggestions) as labelled rows. A **Save changes** button is pinned to the bottom (accent-coloured by type, disabled until amount > 0 and a category is set); delete stays in the header with its confirm sheet. Dropped the keypad, the swipe track, and the details sheet entirely — no calculator/reach here, by design (that's the entry ergonomic, not the correction one). Preserved all the locked-rate / `baseRateOverride` save logic and the type-flip category-invalidation guard from before, so the base-currency-lock feature is untouched.

**Verified** end-to-end in headless Chromium driving the real UI: added a $42.50 Groceries expense, opened it from the Activity list (`/tx/:id/edit`) → the form seeded correctly (amount 42.5, note, category selected); edited amount → 99.99, note → "corrected shop", category → Transport inline, saved, and reopening confirmed all three persisted. Also checked dark mode (all three cards + Save render cleanly) and a USD→EUR switch (the locked-rate row appears with "≈ $75.00 locked in"). `npm run build` (typecheck + prod) and `npm test` (51 tests) both clean; zero console errors throughout. Marked U4 resolved in `docs/DEV_REVIEW.md`. Bumped to **v0.9.5**, committed, pushed.

---

## 43. Collapse Category/Tags to tap-to-edit rows; fix the Date box; move Note last

> On the edit screen, the category should show current category only upon opening, and then once user tap on edit category, then you pop up the selections. Same change for the tags, essentially the screen should be clean and concise, but shows all editable information at once. The Date box currently looks not aligned and is out of the border. The Note section should be last because it can be longer and have multiple line of display.

**Result:** Refined the v0.9.5 single-screen edit form per feedback. Category and Tags no longer show their full picker (grid / suggestion cloud) inline all the time — each collapsed into a compact **summary row** (icon/avatar + label + current value + chevron) that pops up its picker in a `Sheet` only on tap: tapping Category opens the same `CategoryGrid` as before, and picking a tile both selects it and auto-closes the sheet (matching `CurrencyPickerSheet`'s existing pick-and-close pattern); tapping Tags opens the full `TagInput` (add/remove, recent suggestions) with a "Done" button to close once finished, since tags are multi-add unlike a single category pick. Applied the same row treatment to **Date** — its old inline native `<input type="date">` squeezed into a small pill was the misaligned "out of the border" box the user flagged (the browser's own calendar-icon box doesn't respect a tight custom border-radius container); moving it into a `Sheet` with the same generous padding as the other pickers fixed the alignment outright, and picking a date now auto-closes the sheet too. **Note** moved to the end of the card and switched from a single-line input to a 3-row `<textarea>`, since it's the one field that can run long and wrap — it stays directly editable inline (no sheet) since free text doesn't benefit from a picker. Net effect: the screen still shows every field's current value at a glance (the ask's "shows all editable information at once"), but none of the picker UIs eat permanent vertical space anymore.

**Verified** end-to-end in headless Chromium: seeded a transaction with a note and a tag, opened it for editing, confirmed the collapsed Category/Date/Tags rows render correctly; tapped Category → picked Transport → sheet closed and the row updated; tapped Date → picked 15 Jan → sheet closed and the row updated (calendar icon rendered flush inside the bordered pill, no overflow, in both light and dark); tapped Tags → added a second tag → Done closed the sheet → row shows both tags; confirmed the Note textarea is the last element and multi-line; saved and it persisted. `npm run build` and `npm test` (51 tests) both clean, zero console errors. Bumped to **v0.9.6**, committed, pushed.

---

## 44. Four more edit-screen fixes: full tag list, a truly-fixed date box, fold the header into the amount card, always-on currency/rate

> The Edit Transaction's tags screen should show all tags instead of only recently used. The Date screen's date box is still not aligned well, and is still longer than the border. The Edit Transaction screen's back and delete button should just be inside the amount card so the awkward bar on top is not needed. The currency and exchange rate should also always displayed and editable in the edit screen.

**Result:** Four more targeted fixes to the edit screen.

**All tags, not just recent:** `TagInput`'s default (non-`fill`) mode capped its suggestion list to 8 without a search term (and 6 while searching) — fine for the Add screen's fleeting glance, but wrong for a dedicated "Tags" sheet whose whole point is browsing the full set. Added a `showAll` prop that drops both caps and relabels the header "All tags" instead of "Recent" when not searching; wired it on at the Edit screen's Tags sheet only (Add screen's own `fill`-mode usage is untouched).

**Date box, actually fixed this time:** The previous fix (moving the native `<input type="date">` into a `Sheet` with generous padding) still weren't reliably respecting the custom rounded-pill container across browsers — the browser's own calendar-icon box inside a native date input doesn't consistently honor a tight `border-radius` parent. Stopped fighting it: the visible pill is now **entirely our own markup** (a plain styled `<div>` showing the formatted date + a calendar icon, `pointer-events-none`), with the real `<input type="date">` absolutely positioned on top at `opacity-0`, exactly matching the box's size — so it's invisible but still captures the tap and drives the OS's native picker UI. Since the visible layer is 100% our own CSS, there is nothing left for a browser to mis-render; verified with a bounding-box measurement that the pill sits fully inside the viewport with no overflow.

**No more header bar:** Removed the `border-b backdrop-blur` header entirely. Back and Delete are now a plain icon row inside the amount card's own padding (`-ml-1.5`/`-mr-1.5` to align their icons flush with the card edge despite the button hit-target padding), with a small centered "Edit transaction" label between them for orientation. `safe-top` (the notch-clearance padding) moved from the old header onto a dedicated wrapper `div` around the scrollable content — not combined with the scroll region's own `py-4`, since both would set `padding-top` and silently collide (confirmed via `index.css`: `.safe-top` is declared after `@tailwind utilities`, so it'd win over any `py-*`/`pt-*` utility on the same element and wipe out the intended spacing on non-notch devices). This mirrors the wrapper-gets-`safe-top`, card-gets-its-own-margin pattern already used elsewhere in the app (see round #34).

**Currency & rate always visible:** Dropped the `{!isBase && (...)}` conditional that hid the whole "1 EUR = _ USD" row for base-currency transactions. It's now always rendered; when the entry is already in the base currency the rate is definitionally 1 (nothing to convert), so the input is `disabled` and dimmed (`opacity-60`) rather than hidden — visible and honest about there being nothing to edit, without a dead-looking-but-secretly-ignored input. The "≈ $X locked in" preview now explicitly uses `1` when `isBase` rather than trusting `rateText`, so it can't drift from what's actually saved.

**Verified** end-to-end in headless Chromium at a narrow 375px viewport: confirmed exactly one Back and one Delete button, both inside the amount card, no separate header; confirmed the rate row renders (disabled) for a USD transaction and becomes enabled after switching to EUR; measured the date sheet's visible pill box and confirmed it's fully within the viewport with no overflow, in both light and dark; created 10 tags across seed transactions and confirmed the Tags sheet's "All tags" section lists all 9 unused ones (previously capped at 8). `npm run build` and `npm test` (51 tests) both clean, zero console errors. Bumped to **v0.9.7**, committed, pushed.

---

## 45. Custom emoji category icons + audit backup/restore coverage

> User should be able to add their own emoji category icons, provide some basic very commonly used budgeting icons as the starting options, but allow user to expand the icon selection by using their own emoji. The backup and restore function should also cover these user's customizations of the app, including but not limited to emoji icons, tags, categories, currencies etc.

**Result:** Two parts — a new feature, and an audit of existing ones.

**Custom emoji icons:** `CategoryFormSheet`'s existing 50-emoji grid (food, transport, bills, health, etc. — already a reasonable "commonly used budgeting icons" starting set, left as-is) now sits above a new **"Add your own emoji…"** input + Add button. Typing or pasting any emoji and confirming sets it as the category's icon and — the actual ask — permanently adds it to a new **"Your custom icons"** section that appears in the picker from then on, for every future category (new or edited), growing the picker over time rather than being a one-off. Custom emoji live in a new `Settings.customEmojis: string[]` field rather than a separate table: it's a small flat list with no query/index needs, and — importantly — `Settings` is a single object already read/written as a whole, so it slots into the existing "new fields need no migration" pattern (`useSettings()` already merges stored settings over `DEFAULT_SETTINGS`, same as `calculatorMode`/`keypadReach` before it) with zero schema version bump. Added `lib/emoji.ts → firstGrapheme()` to take exactly one visual character from whatever's typed/pasted — using `Intl.Segmenter` (added `ES2022.Intl` to `tsconfig.json`'s `lib`) so multi-codepoint sequences (ZWJ family emoji, flags, skin-tone modifiers) survive as one grapheme instead of being chopped mid-sequence by a naive `[0]`/spread-first-codepoint approach; covered with 7 unit tests (`emoji.test.ts`) including a ZWJ family, a flag, and a skin-tone modifier.

**Backup/restore audit:** Traced `lib/backup.ts`'s `buildBackup()`/`restoreBackup()` against every piece of user-customizable state in the Dexie schema (`FrugalDB`'s six tables: `transactions`, `categories`, `tags`, `budgets`, `settings`, `rates`) — all six were already read/written wholesale, so categories (name/icon/color), tags, budgets, exchange rates, and the full `Settings` object (base currency, theme, etc.) were already covered before this round. The only gap was that `customEmojis` didn't exist yet; since it was added as a `Settings` field rather than a new table, it's automatically included with no `backup.ts` changes needed. No pre-existing coverage gaps found — the "currencies" the user asked about are the custom exchange rates in `db.rates`, which were already backed up.

**Verified** end-to-end in headless Chromium: created a category, added a custom 🦄 emoji, confirmed it appears selected and under "Your custom icons"; reopened "New category" and confirmed 🦄 persisted and was reusable for a second category; added a tag; exported a full JSON backup and inspected its contents directly (`settings.customEmojis: ["🦄"]`, both categories with `icon: "🦄"`, the tag) — all present. Then, in a **completely fresh browser context** (isolated IndexedDB, simulating a new device), restored that same backup file and confirmed: the custom category exists, 🦄 shows in "Your custom icons" in the picker (proving `Settings.customEmojis` round-tripped), and the tag suggestion reappears. Also checked dark mode. `npm run build` and `npm test` (58 tests, +7 new) both clean, zero console errors. Bumped to **v0.9.8**, committed, pushed.

---

## 46. Color theme setting (Botanical Bold / Coral Contrast / Ocean Punch), with palette previews

> Implement all selections except Ink & Citrus, should be just pick a theme setting in the setting page, but when user is picking a theme provide the color pallets for reference, including the background context.

**Result:** In an earlier design-only round (not logged here since it made no code changes), I'd published a mockup Artifact proposing five color themes — the current Sage Ledger plus four higher-contrast candidates (Botanical Bold, Coral Contrast, Ink & Citrus, Ocean Punch) — proofed on the Insights and category-picker screens. This round implements three of the four candidates for real (skipping Ink & Citrus, per the ask) as a single **Color theme** setting.

**Architecture:** A theme bundles two things — the app's own semantic tokens (bg/surface/border/content/muted/primary/expense/income) and the category color palette offered when picking a category's color — as one selection, not two separate settings, per the ask. `index.css`'s tokens moved from bare `:root`/`.dark` to `[data-app-theme="…"]` / `[data-app-theme="…"].dark` blocks (plain attribute selectors, not `:root`-qualified, so the same rules also scope a preview swatch nested anywhere in the page — not just the real `<html>` root); `:root`/`.dark` alone still resolve to Sage Ledger's values as a fallback, so the app is never unstyled before the attribute is set. `lib/palette.ts` now exports `APP_THEMES` (id/name/blurb) and `CATEGORY_PALETTES` (a 12-color palette per new theme; Sage keeps its original 18), plus `categoryPalette(theme)`/`paletteColor(theme, i)` replacing the old flat `CATEGORY_PALETTE` constant. `Settings` gained `appTheme: AppTheme` (defaults `'sage'`); `lib/theme.ts` gained `applyAppTheme()` mirroring the existing light/dark `applyTheme()` — sets the `data-app-theme` attribute and persists to `localStorage` — and `index.html`'s pre-paint script now also reads that key before first paint, so switching themes never flashes the wrong one on reload, exactly like the existing dark-mode flash guard.

**Everywhere a color was pulled from the old flat palette got threaded to the current theme instead:** `CategoryFormSheet`'s color grid and its new-category default color (now the theme's last palette entry, rather than a hardcoded hex); `insights/compute.ts`'s `labelBreakdown` (tags have no stored color, so they're colored by rank in the *current* theme's palette — takes a `palette` param now instead of a module-level constant); `spendeeImport.ts`'s CSV-import category coloring (reads `settings.appTheme` from the same `db.settings.get('app')` call it already made). Deliberately **not** changed: already-assigned category colors — switching themes only changes the *options* offered going forward, never repaints existing categories, so a user's own color choices are never silently overwritten.

**The settings UI** (More → Appearance, below the existing Light/Dark/System picker): a "Color theme" section listing all four options, each row showing a small self-contained preview swatch — a `data-app-theme="…"` div (with `.dark` applied to match whatever light/dark mode is actually active, via a new `useIsDark()` hook) nesting the theme's own bg → surface → primary/expense/income dots, so you see the theme's real background context, not just isolated color chips — plus the full category-palette dots below the name/blurb. This needed zero duplicated color data: the preview is real DOM wearing the real CSS, so it can never drift from what the theme actually looks like.

**Verified** end-to-end in headless Chromium, light and dark: the Appearance screen's four previews render correctly self-themed regardless of the app's own active theme; switching to Coral Contrast re-themed the whole app live (segmented pills, tab bar, buttons) while the category grid kept every existing category's original color, and a freshly-created category's color picker offered Coral's palette with the theme's last swatch pre-selected; switched to Ocean Punch in dark mode and confirmed the Insights **Labels** donut recolored to Ocean's palette (tags aren't stored, so they follow the live theme) while the **Categories** donut kept stored per-category colors unchanged; confirmed Botanical Bold re-themed Add/Budgets correctly; reloaded mid-theme and confirmed `data-app-theme` was already correct at the very first paint (no flash). `npm run build` and `npm test` (64 tests, +6 new for `palette.ts`) both clean, zero console errors. Bumped to **v0.9.9**, committed, pushed.

---

## 47. On-demand "recolor categories" action on the theme picker

> Also add the option to re-color the categories automatically on-demand, on the theme picking screen.

**Result:** The previous round deliberately left existing category colors untouched when switching themes — this adds the explicit, opt-in escape hatch to actually apply a theme's palette to existing categories, on demand rather than automatically. New `db/repo.ts → recolorCategories(theme)`: fetches every category ordered by `sortOrder` and reassigns each one's `color` by cycling through `categoryPalette(theme)` at that position — the same ordering `spendeeImport.ts` already uses when auto-coloring newly-created categories, so recolored categories land on the same colors a fresh install would have gotten.

On the Appearance screen, below the four theme cards: a dashed-border button reading "Recolor categories to match ⟨active theme name⟩" (label updates live as you switch themes), opening a confirm `Sheet` — "Recolor all categories?" with an explicit warning that it overwrites hand-picked colors too — before calling `recolorCategories(settings.appTheme)` and showing a "Categories recolored to ⟨name⟩" toast, matching the confirm-then-toast pattern already used for delete/restore actions elsewhere in the app.

**Verified** end-to-end in headless Chromium: switched to Coral Contrast and confirmed the button's label updated to reference it; read the categories table directly out of IndexedDB before and after tapping through the confirm sheet — every category's stored hex changed from its original hand-picked color to a Coral Contrast palette entry (cycling correctly past the 12-color palette length); confirmed the toast appeared and the real category grid on the Add screen immediately reflected the new colors. `npm run build` and `npm test` (64 tests) both clean, zero console errors. Bumped to **v0.9.10**, committed, pushed.

---

## 48. Diverging income/expense bar chart with per-bucket net line for Insights → Cash flow

> The cash flow part of insight should use this kind of graph instead, but also add in the net cash flow line (not accumulative). *(with a reference screenshot of another finance app's paired diverging monthly bar chart, future months grayed out, symmetric zero-centered y-axis)*

**Result:** Replaced the Cash flow tab's old cumulative-line chart with a new hand-rolled `CashflowBarChart.tsx` matching the reference: each bucket gets a green income bar rising from zero and a coral expense bar falling from zero in the same x-slot, over a symmetric zero-centered y-domain, plus a straight (deliberately non-smoothed) **net line** — income minus expense **within that bucket only**, not a running total — overlaid through the bar tops. Buckets that haven't started yet (per the existing `lastStartedIndex` helper) render as small neutral gray placeholder pills instead of misleading zero-height bars. Reuses the same pointer-drag selection/caption pattern as the wealth `LineChart`.

New `compute.ts → cashflowByBucket()` replaces the old cumulative `cashflowSeries()`, returning parallel per-bucket `income`/`expense`/`net` arrays. New `period.ts → barBuckets()` gives the bar chart its own, coarser bucket resolution for the Year view specifically (12 monthly bars instead of ~52 illegible weekly ones), reusing the pre-existing `buildBuckets('month', …)` helper; every other granularity keeps the same buckets the wealth chart already uses. Extracted the responsive-width logic both charts need into a shared `useChartWidth()` hook.

Restructuring this surfaced a **latent bug**: the old code derived the "Total Wealth" mini-stat from whichever series the active tab happened to compute, so selecting "Cash flow" silently swapped in the period's cumulative net-flow-so-far as if it were net worth. Split into two independent memos so "Total Wealth" is always real net worth regardless of which tab is showing. Also deliberately dropped the previous-period dashed-comparison overlay for cash flow specifically (kept for the wealth line) — the reference has no such overlay, and a second set of overlapping diverging bars would be visually noisy.

Added `compute.test.ts` (4 tests: non-cumulative per-bucket math, same-bucket summing, boundary-date inclusion, empty-bucket zeros) and `period.test.ts` (3 tests for `barBuckets`'s year-coarsening and pass-through behavior).

**Verified** end-to-end in headless Chromium, light and dark: seeded a year of monthly income/expense data (Jan–Jun "real", Jul partial, Aug–Dec future) and confirmed the bars, the net line's correct dip below zero in Feb (expense > income that month), the partial-July bar, and the gray future placeholders for Aug–Dec, plus correct gridlines/legend; separately verified Week and Month granularities against a week of seeded daily data with matching Income/Expenses/Cash-flow/Total-Wealth stats; verified the tap-to-select interaction on the Year view correctly moves the caption/selection-guide/dot-markers to the tapped bucket (e.g. tapping near the left of the chart selected "Mar" and showed its exact seeded Income/Expense/Net). `npm run build` and `npx vitest run` (71 tests, +7 new) both clean, zero console errors. Bumped to **v0.9.11**, committed, pushed.

---

## 49. Nice-number gridlines, an off-plot axis-label gutter, and a per-theme `--c-net` color for the cash-flow chart

> Look into how should each chart's gridlines be determined for it to provide useful information of the period. Also the axis label's number should not be inside the plotting area, it should be outside for it to be legible. The color of the dot and line used for the net cash flow should use a color that's clearly distinguishable from the Income and Expense color, but still tasteful, assess that for each color theme. Let me see mocks before implementing.

**Result:** Both `LineChart` (wealth trend) and `CashflowBarChart` had the same two problems: gridlines sat at the data's own raw min/max/midpoint ("$3,765") instead of round numbers, and the y-axis label text started at the same x as the plotted line/bars, so it visually sat on top of the data instead of beside it. Also, both charts colored the net-flow line with `--c-primary` — which turned out to be the *same hue as Income* in Sage Ledger and Botanical Bold (0.2°–24° apart), and only weakly separated in Coral Contrast/Ocean Punch (26°–33°).

Iterated on a mocked-up Artifact through three rounds of feedback (bar width, then net-line contrast twice) before touching real code, converging on: bars widened from ~50% to ~80% of each time-slot's width (bold columns, thin gaps); the net line/dots given a background "halo" (the path drawn twice — a thick casing in the card's own surface color first, then the real line on top, so it keeps a clean edge over either bar color) plus a thicker stroke and bigger dots, which does most of the contrast work; and a dedicated `--c-net` token per theme (denim blue / indigo / indigo-violet / purple for Sage / Botanical / Coral / Ocean, ~60–100°+ from Income and Expense) styled at the *same muted weight* as the rest of each palette rather than a shouted accent, since the halo already carries the separation.

**Implementation:** new `niceTicks.ts → niceStep()` (the standard round-to-1/2/2.5/5/10-×10ⁿ tick algorithm); both charts now compute ticks off `niceStep` instead of raw data extremes — `LineChart` targets ~4 ticks across its actual range, `CashflowBarChart` picks one step and mirrors it above/below zero so `$0` always gets its own line. Both reserve a left-hand gutter (`padL` 40/44px) before drawing anything, with labels right-aligned just inside it. Fixed a real overlap bug this surfaced: `CashflowBarChart` positioned bars on a *point* scale (first/last bar centered exactly on the plot edge), so once bars got wide enough half of the first bar hung out over the y-axis label. Switched it to a proper *band* scale (`x = padL + (i + 0.5) * slot`, each bar centered in its own slot with room either side) — this also required reworking the pointer-drag hit-test (`Math.floor(rel / slot)` instead of the old point-scale rounding) and fixing a stale x-axis label anchoring special case, both now simpler than before.

**Verified** end-to-end in headless Chromium: confirmed gridlines land on round numbers with labels sitting cleanly in the gutter (no overlap with the wealth curve, month bars, or year bars, including July's daily-bucket month view where bars pack tightly); switched to Coral Contrast in dark mode and confirmed the net line recolors to its theme's indigo/violet with the halo still legible against the green/rose bars; re-verified the tap-to-select interaction against the new band-scale math by tapping near the left of the year chart and getting exactly "Jan" with its correct seeded Income/Expense/Net. `npm run build` and `npx vitest run` (71 tests) both clean, zero console errors. Bumped to **v0.9.12**, committed, pushed.

---

## 50. Toggleable "Demo mode" with a built-in ~2-year sample dataset

> I want to create a demo data set that can show case all the features and functions of the app well for new users. It should be a built in data set that user can easily toggle on or off in the settings. And when it is toggled on, it swaps to the demo data set, and whatever changes will be applied to the demo data set, however, it doesn't need to persist after the user toggle it off. And if the user already have some data before toggling the demo data set on, toggling it off should let the user go back to their own data nicely, without any issues. Let me know how it should be done, and do not implement until I say okay. Ask me questions to make sure you understand my need.
>
> *(Follow-up after a proposed plan: "The transaction history should be at least 25 month so the year over year can be demo'ed." Then: "yes" to implement.)*

**Result:** Researched the data layer first (Dexie singleton imported directly in 18+ files, every read going through `useLiveQuery` so any bulk table swap re-renders the whole UI for free, the existing `buildBackup()`/`restoreBackup()` JSON-export pair as a ready-made snapshot/restore primitive) before proposing a design, then confirmed four open questions via `AskUserQuestion` (all four went with the recommended option): always regenerate the demo data fresh on toggle-on rather than remembering prior demo edits; keep the user's appearance settings (theme, color theme, keypad style) untouched, only swapping "financial" data; show a persistent banner with a one-tap "Exit demo" reachable from anywhere; and confirm before switching in, not before switching out.

**Architecture:** one new Dexie table, `snapshot` (schema bumped to v2), holding exactly one row — the user's real data, captured via `buildBackup()` the moment Demo Mode turns on. A `ft-demo-mode` flag lives in `localStorage` (same pattern as the existing theme flash-avoidance keys), not in a Dexie table, so it survives the very table-clearing it triggers; a small pub-sub (`db/demoMode.ts`) lets `useDemoMode()` react to it without a live query. Turning on: clear categories/tags/budgets/rates/transactions and bulk-load a freshly generated demo dataset, all inside one Dexie transaction so no screen ever sees a half-cleared flash. Turning off: `restoreBackup()` the snapshot (the same code path the JSON-restore feature already uses) and delete the snapshot row.

**New `lib/demoData.ts → buildDemoDataset()`:** a deterministic (fixed-seed PRNG, so it looks like the same clean showcase every time) generator covering 26 months ending today — 13 expense + 5 income categories, ~690 transactions (recurring salary/rent/utilities/subscriptions plus randomized groceries/dining/coffee/transport/entertainment/shopping/etc.), 6 categories with a monthly budget plus one Overall budget, several categories left deliberately unbudgeted (to show `BudgetPanel`'s rolling-average fallback), tags (`side-hustle`, `date-night`, `holidays`, `vacation`) for the Labels breakdown, 4 travel transactions alternating between the base currency and a second currency with a locked exchange rate, and a preset opening balance dated to day one of the range so "Total Wealth" isn't zero. Sanity-checked the transaction volume with a throwaway counting script before committing to the frequency constants (~27/month, a realistic range).

**UI:** a new More → Demo mode screen (explanation card + a checkbox that opens a confirm sheet before switching in, no confirm needed going back out), and a `DemoBanner` rendered from the three shared screen shells (`Layout`, `SubScreen`, `EditTransactionScreen`) so it shows on every screen, not just the toggle's own.

**Verified** end-to-end in headless Chromium: seeded two "real" transactions with a distinguishing tag, confirmed the exact before/during/after table counts (categories 22→18→22, budgets 0→7→0, rates 1→2→1, tags 0→4→0, opening balance 0→4200→0) and that appearance settings (`theme`/`appTheme`/`keypadReach`/`calculatorMode`) never changed across the whole round trip; confirmed the real tagged transactions vanish while the demo is active and come back byte-for-byte (same note text, same $3,000/$42.50 amounts) after exiting; confirmed the banner renders correctly on Insights, Add (where the BudgetPanel showed a real mix of over-budget/under-budget rings from the generated data), Categories, and Budgets, in both light and dark mode; stepped the Year view back through 2025 (full year-over-year comparison against 2024) and 2024 (correctly shows a flat/empty 2023 comparison and disables further back-navigation) to confirm the 26-month span actually delivers on the "year over year" ask. Added `demoData.test.ts` (9 tests: determinism, date-span, referential integrity, budget/tag/category bookkeeping, multi-currency locking). `npm run build` and `npx vitest run` (80 tests, +9 new) both clean, zero console errors. Bumped to **v0.9.13**, committed, pushed.

---

## 51. Fix P3 — range-scope Insights/BudgetPanel instead of loading every transaction

> Explain the performance notes p3
>
> *(Then, after the explanation:)* Fix P3

**Result:** `docs/DEV_REVIEW.md`'s P3 flagged `useAllTransactions()` — a full `db.transactions.toArray()` + in-memory sort — being called by Insights, BudgetPanel, and Activity alike, re-running (and re-sorting everything) on any write anywhere in the table, with no index narrowing it to what each screen actually needed. Worked out the exact minimum date range each consumer requires before touching any code, since both screens combine several different sub-computations with different range needs:

**`InsightsScreen`:** now fetches `useTransactionsInRange(fetchStart, period.endISO)` instead of everything, where `fetchStart` is the earliest of the viewed period's own start, the opening-balance date (if set), and the account's true earliest transaction. Proved this is output-identical to the old full-table fetch rather than just "probably fine": `periodTxs` (totals/breakdowns/cash-flow bars) only ever needed `[period.startISO, period.endISO]`; the wealth chart's cumulative `balanceSeries` already discards anything before `openingDateISO` *internally*, regardless of what array it's handed, so widening the fetch to include that date (instead of truncating exactly at the period boundary) reproduces the exact same running balance in every case, including the previous-period comparison. "All time" view still fetches full history — correctly, since that's inherent to what it's asking for, not an inefficiency to fix. The account's true earliest date is now a single indexed lookup (new `useEarliestTransactionDate()` → `db.transactions.orderBy('date').first()`) instead of reducing over every row just to find a minimum.

**`BudgetPanel`:** now fetches `useTransactionsInRange('<Jan 1 of last year>', today)`. Every ring it computes — this or last year's week/month/year to date, plus the trailing-12-month rolling average — is provably bounded within that window (the rolling average's window is always ≥ Jan 1 of last year; "same range last year" for the year ring is the one case that reaches back the furthest, and lands exactly on that boundary).

**Activity (`TransactionsScreen`):** kept fetching full history via `useAllTransactions()` — free-text search and date-range filters genuinely need it, and truncating the *data* would silently make search incomplete. Instead capped what actually *mounts*: renders only 60 rows at a time behind a "Load more" button, resetting whenever the search/filter result set changes. The real scaling risk here was DOM cost, not the Dexie read, so this is the safer fix for this specific screen rather than a bigger rewrite.

**Verified:** re-ran the Demo Mode dataset from #50 (deterministic, ~700 transactions over 26 months) through the identical Year → 2025 → 2024 → All-time navigation used to verify that feature, and confirmed every figure (Total Wealth, Cash flow, Income, Expenses) came back **byte-identical** to the pre-refactor screenshots — strong evidence the range math is exactly right, not just plausible. Confirmed BudgetPanel's rings still render sensibly; confirmed Activity's search still finds every `#vacation`-tagged transaction across the full 26-month history despite only 60 rows being mounted at a time, and "Load more" reveals further rows correctly. `npm run build` and `npx vitest run` (80 tests) both clean, zero console errors. Updated `docs/DEV_REVIEW.md` to mark P3 resolved. Bumped to **v0.9.14**, committed, pushed.

---

## 52. GitHub-backed backup & restore

> Is there a way I can backup the transactions and settings to the GitHub repo?
>
> *(Clarified via follow-up questions: use an **existing private repo** the user already owns, explained step-by-step; trigger **manual, plus automatic on a schedule or app open**; scope is **full JSON backup and an additional transactions-only CSV**; and **yes, add Restore from GitHub too**.)*

**Result:** FrugalTracker is otherwise fully local-only (IndexedDB via Dexie, no backend), so this is only the second deliberate network exception after `CurrenciesScreen`'s "Update online" rate fetch. Auth is a **fine-grained GitHub Personal Access Token**, scoped to one repo with Contents: Read-and-write, pasted into a new in-app settings screen — there's no server to hold it anywhere else.

**Critical design point:** the token must never leak into the app's own JSON backups. `GithubBackupConfig` (token, owner/repo, branch, folder path, auto-backup toggle + interval, last-backup status) lives in its **own new Dexie table** (`githubConfig`, schema bumped to v3), deliberately excluded from `buildBackup()`/`restoreBackup()`'s table list — mirroring the `snapshot` table's exclusion from Demo Mode (#50).

**New `src/lib/githubBackup.ts`:** thin wrappers around the GitHub Contents API — `testConnection()` (validates the token/repo via `GET /repos/{owner}/{repo}`), `getFileSha()`/`getFileContent()`/`putFile()` (base64 read/write, sha-aware so overwrites work), `backupNow()` (commits both `backups/frugaltracker-backup.json` and `backups/frugaltracker-transactions.csv` as two separate commits — the simple Contents API has no atomic multi-file commit — then records success/error + timestamp on the config row), `fetchGithubBackup()` (fetches + validates via the existing `isValidBackup()`, returns the parsed backup for the caller to confirm before applying), and `maybeAutoBackup()` (an elapsed-time check called once on app mount — true OS background scheduling isn't reliably available to a PWA, especially iOS Safari, so "automatic" means "check if overdue on open" rather than a real background job). Fixed filenames are overwritten on every backup, so git's own commit history on those two paths *is* the backup history.

Extracted `buildTransactionsCSV()` out of `lib/backup.ts`'s `exportCSV()` so the local CSV download and the new GitHub CSV commit share one implementation.

**New `GitHubBackupScreen.tsx`** (`/more/github-backup`, linked from the existing Backup & export screen): a connect form (token/owner/repo, collapsible branch/folder advanced fields) when not connected; once connected, a status card (owner/repo, last backup time and success/error), "Back up now", an auto-backup toggle with a frequency picker, "Restore from GitHub" (fetches and shows the same confirm-`Sheet` pattern as the existing local-restore flow, including the transaction count), and "Disconnect" (clears the local token only — never touches the remote repo).

**Verified:** `npm run build` and `npx vitest run` (105 tests, +25 new) both clean. Added `githubBackup.test.ts` (mocked `fetch`, plus `fake-indexeddb` as a new dev dependency so `backupNow`/`fetchGithubBackup`/`maybeAutoBackup`'s real Dexie reads/writes could be tested rather than just the pure request-building) covering `testConnection` ok/error/offline, `getFileSha`'s 404-vs-real-error handling, `putFile`'s base64 body and sha-omission-when-new-file, `backupNow`'s two-commit success and error-recording paths, `fetchGithubBackup`'s shape validation, and `maybeAutoBackup`'s disabled/not-connected/overdue/not-yet-due branches; added `backup.test.ts` for the extracted `buildTransactionsCSV()` and `isValidBackup()`. Drove the full UI end-to-end in headless Chromium with `api.github.com` requests intercepted and mocked: connect → back up now (confirmed exactly two PUTs, one per filename) → enable auto-backup (frequency selector appears) → restore from GitHub (confirm sheet shows the fetched transaction count, applies correctly) → disconnect, then a separate dark-theme pass — zero genuine console errors (the mocked "file doesn't exist yet" 404s during sha-lookup are expected control flow, not bugs). The live round-trip against a real token/repo is left as a manual smoke test for the user, since testing with a real credential isn't something to do during development. Bumped to **v0.9.15**, committed, pushed.

---

## 53. Don't back up demo data to GitHub

> When the user is in demo mode, make sure the app doesn't back up the demo data to GitHub

**Result:** Demo Mode (#50) swaps the demo dataset directly into the same tables the real data lives in, so `backupNow()`/`maybeAutoBackup()` had no way to tell the two apart — a scheduled or manual backup firing while demo data was active would have overwritten the user's real GitHub backup with sample data. Guarded at the `lib/githubBackup.ts` level (not just the UI) using the existing `isDemoModeOn()` flag from `db/demoMode.ts`: `backupNow()` now throws immediately (`'Cannot back up while Demo Mode is active'`) before touching the network, and `maybeAutoBackup()` returns early and silently (no error recorded on the config row, since skipping isn't a failure). Also guarded `fetchGithubBackup()` the same way (`'Cannot restore while Demo Mode is active'`) — restoring into the demo tables would just be discarded the instant Demo Mode exits, since `exitDemoMode()` unconditionally overwrites whatever's in the tables with the pre-demo snapshot, so letting that happen would silently swallow a restore the user thought had applied.

`GitHubBackupScreen.tsx` now reads `useDemoMode()` and disables both "Back up now" and "Restore from GitHub" while active, with an inline note ("Paused while Demo Mode is active — exit demo mode to back up or restore your real data.") — the existing `DemoBanner` already flags every screen as sample data, so this only needed to add the action-specific block, not a full-screen takeover.

**Verified:** added a `Demo Mode guards` block to `githubBackup.test.ts` (3 new tests, stubbing a minimal in-memory `localStorage` since the node test environment doesn't have one) confirming `backupNow`/`fetchGithubBackup` throw without ever calling `fetch`, and `maybeAutoBackup` skips silently without touching `lastBackupStatus`. `npm run build` and `npx vitest run` (108 tests, +3) both clean. Drove it end-to-end in headless Chromium: connected to a mocked repo, entered Demo Mode, confirmed the paused note appears and both buttons are disabled — then force-clicked them anyway and confirmed the mocked GitHub API saw zero additional requests — then exited Demo Mode and confirmed both actions re-enable. Zero console errors. Bumped to **v0.9.16**, committed, pushed.

---

## 54. Fluid scaling so the app doesn't feel oversized on a smaller phone than the design reference

> The first smaller screenshot is taken from an iPhone 15 pro, and the second bigger screenshot is taken from iPhone 16 pro max. The app should use the iPhone 16 pro max's ratio as reference, and scale the app to appear as close as possible on the iPhone 15 pro. Currently the app doesn't look right on the iPhone 15 pro.

**Result:** Before changing anything, checked whether this was an actual layout bug: read through `AddScreen.tsx`/`BudgetPanel.tsx` (already fully flexbox/grid-based, no fixed heights) and loaded the identical demo dataset at both devices' exact logical viewport sizes (393×852pt vs. 440×956pt) in headless Chromium — the two rendered proportionally identically, no overflow or clipping. The user's two original photos turned out to be different account states (one brand-new/empty, one with real budget data), not a same-data comparison. Asked a clarifying question with the finding attached; the answer was that elements genuinely feel too big/cramped on the smaller phone relative to the bigger reference device, a density preference rather than a broken-layout bug.

Rather than a large, risky "transform: scale() the whole app to a fixed reference canvas" rebuild (would fight `env(safe-area-inset-*)`, and would look wrong — letterboxed or cropped — on any device with a different aspect ratio than these exact two phones), used the fact that nearly every size in the app (padding, gaps, text, the signature `rounded-[22px]` card radius) is already a standard rem-based Tailwind utility. Added one rule to `src/index.css`: `html { font-size: clamp(14px, 3.6364vw, 16px) }` — calibrated so the root font-size is exactly 16px (today's unchanged default) at 440px viewport width (the 16 Pro Max reference) and scales down linearly with viewport width below that, floored at 14px so very narrow phones (~iPhone SE width) stay legible rather than shrinking all the way linearly. Every rem-based size in the app rides along with it automatically — nothing capped at 16px or above (the reference device, tablets, desktop) changes at all.

The few sizes expressed as fixed-pixel arbitrary Tailwind values (`rounded-[22px]`, `text-[11px]`/`[13px]`/`[9px]`/`[10px]`) wouldn't have scaled with the new root font-size, so converted all ~95 occurrences across 19 files to their rem equivalents (`rounded-[1.375rem]`, `text-[0.6875rem]`, etc.) via a scoped `sed` replace, verified none remained. Deliberately left small fixed-size controls alone — the type-switch toggle's `108px`/`22px` thumb travel, one-off icon nudge offsets, the ring's `116px` max-width cap — these are self-contained, fixed-size components (like how a native iOS toggle doesn't resize with screen width either), not part of the "feels cramped" problem.

**Verified:** `npm run build` and `npx vitest run` (108 tests) both clean — this is pure CSS, no logic changed. Re-ran the same same-data Playwright comparison from the investigation: confirmed the 16 Pro Max (reference) screenshot is pixel-for-pixel unchanged from before the change, while the 15 Pro screenshot now shows visibly tighter padding, smaller text, and a tighter card radius, with the grid-filled elements (the budget rings) picking up the freed-up space rather than shrinking themselves — no overflow, no clipping. Separately checked the More screen in dark mode at the 15 Pro's width — clean, zero console errors. Bumped to **v0.9.17**, committed, pushed.

---

## 55. Always show USD as "$", never "US$"

> If the base currency is USD, the symbol should simply be "$" instead of "US$" in the whole app

**Result:** All money formatting goes through `formatMoney()`/`formatMoneyCompact()` in `src/lib/currency.ts`, which build an `Intl.NumberFormat(undefined, { style: 'currency', currency, ... })` — the `undefined` locale means it follows the device's own locale, not a fixed one. Reproduced the actual bug: outside en-US (en-GB, en-CA, en-001, generic `fr`/`de`, etc.), Intl's own CLDR data renders USD as `"US$"`/`"$US"` rather than a bare `"$"`, since plain `$` is ambiguous with other dollar currencies in most of the world — this app's own hardcoded `CURRENCIES` table already had `USD: '$'` correctly (so `currencySymbol()` was never wrong), but the Intl-driven `formatMoney`/`formatMoneyCompact` path (used by Insights, Transactions, BudgetPanel, the Edit screen, the calculator sheet, and Import) was following the device locale's disambiguated symbol instead.

Fixed by adding `currencyDisplay: 'narrowSymbol'` to the formatter — but **only when `currency === 'USD'`**, not globally: tested that applying `narrowSymbol` to every currency would also collapse CAD/AUD/HKD/NZD/TWD/MXN down to a bare `"$"` everywhere, destroying the disambiguation this multi-currency app's own symbol table (`C$`, `A$`, `HK$`, etc.) intentionally provides for users tracking more than one dollar-denominated currency. Scoping the override to USD only fixes exactly what was asked without touching any other currency's formatting.

**Verified:** new `currency.test.ts` — `formatMoney`/`formatMoneyCompact` render USD as `"$"` (never `"US$"`) while CAD/AUD keep their `CA$`/`A$` prefixes; since this environment's default Intl locale is already en-US (where the bug doesn't reproduce via plain output assertions), also locked in the cross-locale guarantee directly against `Intl.NumberFormat` with `currencyDisplay: 'narrowSymbol'` across `en-GB`/`en-CA`/`en-AU`/`en-001`/`fr`/`de`, plus a sentinel test proving the underlying bug is real (en-GB without the fix does render `"US$"`). `npm run build` and `npx vitest run` (118 tests, +10) both clean. Drove it end-to-end in headless Chromium with the browser's own locale set to `en-GB` (demo data, USD base currency): confirmed no `"US$"` appears anywhere on Insights, Activity, Add, or Budgets, only `"$"`. Bumped to **v0.9.18**, committed, pushed.

---

## 56. Ocean Punch + dark as the default theme, brighter category colors, and a scrolling More-tab header

> Make Ocean Punch theme and dark theme the default theme for the app and categories colors. When scrolling the more tab the top card should also be scrolled instead of fixed. The color of the categories should be less darkened.

**Result:** Three changes:

**Default theme:** `DEFAULT_SETTINGS` in `db/seed.ts` now seeds `theme: 'dark'` and `appTheme: 'ocean'` (previously `'system'`/`'sage'`) — this is the single source of truth `useSettings()` merges against, so it covers both a genuinely fresh install and any settings object missing these fields. Also updated the one other hardcoded `'sage'` fallback (`lib/spendeeImport.ts`'s `categoryPalette(settings?.appTheme ?? 'sage')`) to `'ocean'` for consistency; everywhere else already reads the live `settings.appTheme` (`CategoryFormSheet`, `InsightsScreen`, `demoData.ts`), so no other changes were needed there.

**Category colors less darkened:** the Ocean Punch palette (`lib/palette.ts`'s `CATEGORY_PALETTES.ocean`) was built from Tailwind's 600–700-weight shades (HSL lightness mostly 26–40%), which read as dark/muddy — especially now that dark mode is also the default background. Recomputed all 12 swatches with deliberately chosen, hue-preserving HSL targets (lightness raised to roughly 42–64% depending on hue, saturation trimmed slightly where needed) rather than a single uniform lighten-by-X filter — a uniform lift would have pushed "brown" so close to "orange" (they start only 3° apart in hue, differentiated today mainly by brown being much darker) that the two would become hard to tell apart. Since the seeded default categories in `db/seed.ts` had their colors hardcoded as literal sage-palette hex values (not derived from `categoryPalette()`), regardless of `appTheme`, also re-picked all 22 default categories' colors from the new Ocean Punch swatches — matched thoughtfully by feel where it made sense (Coffee → brown, Bills → gold, Travel → cyan, Health → emerald, Salary → emerald, Investments → teal, etc.) rather than blindly cycling through the array, so fresh installs get a palette that feels as intentionally assigned as the old Sage Ledger defaults did.

**More-tab scroll:** `MoreScreen.tsx` had the "FrugalTracker · N transactions" summary card in its own `safe-top` wrapper *outside* the `overflow-y-auto` list container, so it stayed pinned while everything below it scrolled. Merged them into one scrollable region (the `safe-top` class moved onto the scrollable container itself, the card became its first child) so the whole screen — card included — scrolls together, matching how every other list-style screen in the app behaves.

**Verified:** `npm run build` and `npx vitest run` (118 tests) both clean — no test hardcoded the old defaults or asserted the old palette values. Drove a fresh install (empty IndexedDB) end-to-end in headless Chromium: confirmed `document.documentElement` gets `.dark` and `data-app-theme="ocean"` with no settings ever touched by the user; confirmed the 8 sampled seeded category swatch colors match the new Ocean Punch hex values exactly; confirmed visually (screenshots) that categories read as bright, distinct, and legible against the dark background rather than muddy. Confirmed the More screen's top card scrolls out of view alongside the nav list on a shorter viewport that forces overflow (its top position moved from a fixed 14px down to off-screen after scrolling), and that on a taller viewport where the content already fits, there's simply nothing to scroll — correct either way. Zero console errors. Bumped to **v0.9.19**, committed, pushed.

---

## 57. Revert the category-color re-tuning; the real fix was the Activity tab's icon opacity

> I'm not sure what you changed in the color, but what I mean was in the activity tab, the categories icon has a round background, and that round background's color is too muted and darken, it should be similar to the insight tab categories donut chart's color, but slightly darken and muted. Revert the last change and apply what I wanted to do in this prompt

**Result:** #56's category-color work (retuning the Ocean Punch palette's HSL lightness, re-picking the seeded default categories' colors) wasn't the actual ask and only added confusion, so reverted both `lib/palette.ts`'s `CATEGORY_PALETTES.ocean` array and `db/seed.ts`'s `DEFAULT_EXPENSE_CATEGORIES`/`DEFAULT_INCOME_CATEGORIES` colors back to exactly their pre-#56 values (verified via `git diff` against the prior commit — byte-identical). Left #56's other two changes alone since neither was about color: `DEFAULT_SETTINGS`'s `theme: 'dark'`/`appTheme: 'ocean'`, and the More-tab scroll fix.

The actual complaint: `TransactionRow.tsx` (the Activity tab's list rows) renders each category's icon inside a round chip using `backgroundColor: category.color + '22'` — a mere 13% alpha tint of the category color over the row's (now dark) background, so almost none of the actual hue reads through. `DonutChart.tsx` (Insights → Categories), by contrast, renders category colors at full, undiluted opacity (`fill={s.color}` for both the ring slices and the icon bubbles around it) — hence the stark difference the user was pointing at. Changed the Activity row's alpha from `'22'` (~13%) to `'CC'` (~80%), landing much closer to the donut's full-saturation look while still reading as a touch darker/muted rather than the flat raw hex, matching "similar... but slightly darken and muted" directly.

Scoped this to `TransactionRow.tsx` only, as asked — the same `color + '22'` low-opacity chip pattern is reused in ~8 other places (`CategoryGrid`, `CategoryFormSheet`, `CategoriesScreen` ×2, `BudgetsScreen`, `BudgetPanel`, `EditTransactionScreen`, and the Insights breakdown list rows directly below this same donut chart), which now look inconsistently muted next to the Activity tab and the donut itself — left untouched since only Activity was named, but worth a follow-up if the same brightening is wanted elsewhere.

**Verified:** `npm run build` and `npx vitest run` (118 tests) both clean. Confirmed via `git diff` against the pre-#56 commit that `palette.ts` is byte-identical and `seed.ts` only still differs on the two `DEFAULT_SETTINGS` fields. Drove it end-to-end in headless Chromium with demo data: computed background color on an Activity row's icon span (`rgba(249, 115, 22, 0.8)`, i.e. the category's `#F97316` at the new 80% alpha) and visually compared screenshots of the Activity list against the Insights Categories donut — the icons now read as vivid and clearly colored, closely matching the donut's slice/bubble colors instead of nearly blending into the background. Zero console errors. Bumped to **v0.9.20**, committed, pushed.

---

## 58. Dial the icon-chip alpha to 50%, apply everywhere it was flagged

> The alpha can be 50%. Also apply on category grid on Add, the category picker, the Categories list, Budgets, the Edit-transaction screen, and the Insights breakdown list rows.

**Result:** Changed the alpha suffix from `'CC'` (~80%, #57's value) to `'80'` (50%) and applied it across all 7 spots: `TransactionRow.tsx` (Activity, already fixed, alpha dialed down), `CategoryGrid.tsx` (the category grid on Add step 2), `CategoryFormSheet.tsx` (the icon preview in the new/edit-category sheet), `CategoriesScreen.tsx` (both the active and archived list rows), `BudgetsScreen.tsx`, `EditTransactionScreen.tsx`, and `InsightsScreen.tsx`'s category/label breakdown rows (also simplified a no-op `kind === 'category' ? s.color + '22' : s.color + '22'` ternary down to a single expression while touching that line). Left `BudgetPanel.tsx`'s Add-screen dashboard alone, same as last time — it wasn't in either list of named screens.

**Verified:** `npm run build` and `npx vitest run` (118 tests) both clean. Drove each of the 7 screens end-to-end in headless Chromium with demo data (screenshots + computed-style checks): Activity and the Edit-transaction screen both read `rgba(249, 115, 22, 0.5)` for a `#F97316` category (confirming the exact 50% alpha), and the Categories list, category edit sheet, Budgets, Insights breakdown rows, and the Add screen's category grid all show the same vivid-but-slightly-muted icon chips consistently. Zero console errors. Bumped to **v0.9.21**, committed, pushed.

---

## 59. Make the icon-chip alpha a real, user-adjustable setting (default 25%)

> Build a quick and small artifact for me to try and see what's a good alpha to set as
>
> *(An interactive HTML artifact was built and published — a slider previewing the icon-chip color against mocked Activity/Categories/Budgets/Insights rows. First pass used the wrong colors (leftover Sage Ledger hex, not the real Ocean Punch palette) — caught and corrected before landing on an answer.)*
>
> Default to category.color + '40', but add such adjustment option in the appearance setting

**Result:** `'40'` hex (25% opacity) is now the shipped default rather than a value hardcoded across 7 files — turned it into a real setting so the user (and anyone else) can retune it without needing another round of code changes. Added `Settings.categoryIconAlpha: number` (0-100, default `25`) and a new `alphaHex(pct)` helper in `lib/palette.ts` that converts the percentage into the 2-digit hex suffix (`alphaHex(25) → '40'`), replacing the hardcoded `'80'` in all 7 spots from #58: `TransactionRow` (via a `chipAlpha` prop threaded from `TransactionsScreen`, matching the existing `base` prop pattern for repeated rows), `EditTransactionScreen`, `CategoryGrid`, `CategoryFormSheet`, `CategoriesScreen`, `BudgetsScreen`, and `InsightsScreen`'s `BreakdownView` (also prop-threaded, since that's a separate sub-component from the one holding `settings`). `BudgetPanel.tsx` still deliberately excluded — never named in any of the three related asks.

**New Appearance setting:** a "Category icon boldness" section on `AppearanceScreen.tsx`, below the color-theme picker — a live preview row (5 icon chips cycling through the active theme's palette) above a slider (0-100%, live percentage readout), backed by local state for instant drag feedback plus `updateSettings({ categoryIconAlpha })` on every change so it's both snappy and persisted immediately.

**Verified:** added `alphaHex` tests to `palette.test.ts` (default round-trips to `'40'`, 0/100 hit the hex extremes, out-of-range input clamps, always 2 hex digits) — `npm run build` and `npx vitest run` (122 tests, +4) both clean. Drove it end-to-end in headless Chromium with demo data: confirmed a fresh install's Activity chip computes to `rgba(249, 115, 22, 0.25)` (exactly 25%/`'40'`), confirmed the Appearance slider starts at 25 with live preview chips, dragged it to 80 and confirmed the preview updates instantly and Activity reflects `rgba(..., 0.8)` after navigating back — the setting genuinely persists and drives every wired screen. Zero console errors. Bumped to **v0.9.22**, committed, pushed.

---

## 60. Recurring transactions

> Add reoccurring transaction feature, let user set up reoccurring transactions on the setting screen. The reoccurring transactions shouldn't be part of the transaction log until the date of the reoccurrence. Ask me lots of questions before building.

**Result:** Asked two rounds of clarifying questions before writing any code (frequencies, end condition, missed-occurrence backfill behavior, notification style, edit scope, an upcoming-preview, screen location, and pause support), then built to the answers: common frequency presets only (daily/weekly/every-2-weeks/monthly/yearly, no custom interval); an optional end date (no occurrence-count option); backfill every missed occurrence rather than skipping or capping to the latest; a plain toast when transactions auto-generate; editing a rule only ever affects future occurrences; a new dedicated "Recurring" screen under More (not folded into Budgets); and no pause support — delete/recreate instead.

**Data model:** new `RecurringTransaction` type + `db.recurringTransactions` table (schema v4) — a template (type, amount, currency, category, note, tags, frequency, start date, optional end date, and a `nextDueDate` that advances after each generation) that is genuinely absent from `db.transactions` until its due date; nothing is filtered or hidden, it simply doesn't exist yet.

**Generation (`db/recurring.ts`):** `generateDueRecurringTransactions()` reuses the existing `addTransaction()` repo function directly for each due occurrence, so generated entries get identical category/tag bookkeeping to a manual save and use whatever exchange rate is live at generation time — the same behavior a manually-backdated entry already gets today, not a new inconsistency. Backfills every missed occurrence per the user's answer, with a 500-iteration safety cap per rule against a pathological case (e.g. a daily rule left unopened for years). Monthly/yearly math reuses/extends `lib/date.ts` (added `shiftMonths`, mirroring the existing `shiftYears`) so Jan 31 correctly clamps to Feb 28/29 instead of overflowing into March. Runs once on app open alongside the existing `maybeAutoBackup()` call in `App.tsx`, and again immediately after creating/editing a rule so a backdated start date doesn't require closing and reopening the app to take effect. Shows a toast ("Added N recurring transactions") via a `Toast` now hoisted to the `Layout` level so it displays regardless of which tab the app opens on.

**Demo Mode & backup, treated as real financial data (matching the precedent from #57/#58's GitHub-backup guards):** recurring rules are included in `buildBackup()`/`restoreBackup()` (with a graceful fallback for older backups that predate the field), and `enterDemoMode()`/`exitDemoMode()` now snapshot-and-swap `recurringTransactions` exactly like transactions/categories/budgets/rates — real rules are set aside for the duration and restored on exit, with `db/recurring.ts` also throwing defensively if add/update/delete/generate are ever called while Demo Mode is active, so a rule can never leak into the demo dataset or get silently discarded on exit. `DataScreen`'s "Delete all data" now clears the table too, so a wipe can't leave a rule that resurrects transactions afterward.

**New `RecurringScreen.tsx`** (`/more/recurring`, new row in More): a list of rules (soonest next occurrence first) each showing category icon/name, amount, frequency, and "Next <date>" (or "Ended"); a `+` sheet for type/category/amount/currency/frequency/start-end dates/note/tags, reusing `Segmented`, `CurrencyPickerSheet`, and `TagInput`; disabled with an explanatory note while Demo Mode is active, matching `GitHubBackupScreen`'s established pattern.

**Verified:** new `lib/recurrence.test.ts` (6 tests: daily/weekly/biweekly stepping, monthly day-of-month clamping across both a non-leap and leap February, yearly Feb 29 clamping) and `db/recurring.test.ts` (9 tests: future start dates generate nothing yet, a today start date generates immediately, backfilling multiple missed daily occurrences, `nextDueDate` advancing correctly, end-date cutoff, editing never touching already-generated transactions, delete leaving generated transactions alone, and the Demo Mode guard on both `generateDueRecurringTransactions` and the CRUD functions) plus 2 new `backup.test.ts` cases (round-trips recurring rules through build/restore; a legacy backup missing the field restores without throwing). `npm run build` and `npx vitest run` (139 tests, +17) both clean. Drove it end-to-end in headless Chromium: fresh install's empty state, created a today-start monthly rule and confirmed exactly one transaction landed in Activity immediately, edited the rule's amount and confirmed the already-generated transaction kept its original amount, then entered Demo Mode and confirmed the rule disappeared with the Add button disabled and a paused note, and confirmed the real rule came back unchanged after exiting. Zero console errors. Bumped to **v0.9.23**, committed, pushed.

---

## 61. Fix the recurring form's cramped start/end date row; bump to v1.0.0

> The start and end dates seems ti be stacking on top of each other, check the design and make sure it fits without the need of scrolling horizontally. It should be able to fit in both larger and smaller screen. Also bump up the versioning to a major version.

**Result:** `RecurringScreen.tsx`'s form had "Starts" and "Ends" as two native `<input type="date">` elements squeezed side by side at `flex-1` (~50% width each). Native date pickers carry their own intrinsic minimum width (day/month/year segments plus a calendar-icon control) that flexbox won't shrink below by default, and the "Ends" label additionally carried an inline checkbox + "Set date" caption that "Starts" didn't — the mismatched header content and the date widgets' own minimum width were fighting the 50/50 split, which is what was reading as fields stacking/overlapping.

Replaced the side-by-side pair with a single-column layout that can't ever be squeezed: a full-width "Starts" date field, a separate full-width toggle row ("End on a date" + a checkbox), and — only when that toggle is on — a full-width "Ends" date field below it, rendered conditionally instead of as a permanently-visible disabled input. No two date pickers ever have to share a row, so there's nothing left to overflow at any width.

**Verified:** `npm run build` and `npx vitest run` (139 tests) both clean — pure layout change, no logic touched. Checked the form in headless Chromium at four widths (320px — narrower than any real phone, 393px, 440px, and 512px — the app's own max column width), with the end-date toggle turned on so both date fields render at once: zero horizontal overflow on the sheet or the page body at every width, confirmed visually via screenshots at the extremes (320px and 512px) that both fields sit full-width and legible with no clipping. Bumped to **v1.0.0** (major version, per request) and committed, pushed.

---

## 62. The date boxes still overflowed on a real device — harden `Sheet` itself

> the start and the end date box are still too long it caused the app to scroll horizontally

**Result:** #61's layout fix (stacking the date fields instead of squeezing them side by side) checked out clean in headless Chromium at every width tested, so this had to be a rendering difference headless Chromium can't reproduce — most likely native `<input type="date">` in real mobile Safari/WebKit rendering its internal day/month/year/calendar-icon control wider than the box it's given, which is a well-known cross-browser inconsistency independent of the CSS `width: 100%` set on the element.

Rather than guess further at Safari-specific internals I can't directly test here, hardened the actual containment: added `overflow-x-hidden` to `Sheet.tsx`'s outer dialog panel and its scrollable content area — a defensive floor so *no* child, in this form or any other sheet in the app, can ever push the sheet (and by extension the page) into horizontal scroll, regardless of which browser's native control is responsible. Also tightened the two date inputs themselves (`min-w-0 max-w-full`, slightly less horizontal padding) to reduce how likely the internal control is to need clipping in the first place.

Checked that this doesn't clip anything that needs the room: no sheet in the app relies on intentional horizontal scrolling (confirmed via a repo-wide search for `overflow-x-auto`, both hits are full-screen views, not sheets), and the category-color-picker sheet's emoji grid (the most visually dense sheet content in the app) still renders in full at 320px.

**Verified:** `npm run build` and `npx vitest run` (139 tests) both clean. Re-checked in headless Chromium at 320px (narrower than any real phone) across three different sheets — the recurring form with both date fields visible, the currency picker, and the category emoji-grid sheet — zero horizontal overflow on the dialog or the page body in all three, confirmed visually via screenshots that nothing is clipped. The real fix can only be confirmed on the reporter's actual device, since headless Chromium doesn't reproduce the underlying Safari behavior — but the containment now guarantees the page itself can't scroll sideways regardless. Bumped to **v1.0.1**, committed, pushed.

---

## 63. Stop fighting the native date input — use the app's own proven pill pattern

> It doesn't scroll anymore but the dates boxes are still wider than the screen

**Result:** #62's `overflow-x-hidden` stopped the page from scrolling, but confirmed the actual native `<input type="date">` really does render wider than its box on the reporter's device — it's just being clipped now instead of causing scroll. Two rounds of CSS tweaks on the raw input hadn't resolved it, so rather than keep guessing at Safari internals I can't reproduce or test here, looked for how this codebase already solves this exact class of problem — and found it: `EditTransactionScreen.tsx`'s date field has a code comment describing precisely this ("the native date input's own box... doesn't reliably respect a tight custom border-radius across browsers"), solved by never rendering the native control visibly at all. The visible "pill" is entirely custom markup (a styled `div` immune to any native rendering quirk, showing the formatted date + a calendar icon), with the real `<input type="date">` sitting on top at `opacity-0`, absolutely positioned to exactly match the pill's box, purely to capture the tap and drive the OS's native picker.

Applied that same pattern to `RecurringScreen.tsx`'s Starts and Ends fields, replacing the raw inline inputs entirely (added a local `dateLabel()` helper matching the one already duplicated in `AddScreen.tsx`/`EditTransactionScreen.tsx`, showing "Today" specially). Also had the "End on a date" toggle default the end date to the start date the first time it's switched on, so the Ends pill never shows a blank/invalid state.

**Verified:** `npm run build` and `npx vitest run` (139 tests) both clean — pure markup change, no data logic touched. In headless Chromium at 320px: measured the rendered pill boxes directly (292px, safely inside the 320px viewport) with zero page overflow; confirmed clicking the invisible input still works (no error) and, functionally, that setting a date through it correctly updates the visible pill label (tested via `fill()` on the input — "15 Jan" appeared on the pill) and flows through to creating a rule successfully. Since the pill is now literally the same non-native markup already shipping and unreported-on in the Add/Edit screens, this should resolve the sizing issue by construction rather than by further trial and error. Bumped to **v1.0.2**, committed, pushed.

---

## 64. Document the date-input lesson for future sessions; confirm category-icon-boldness is backed up

> This seems to be a reoccurring issue, write the fix into a document so you will know in the future. Also, check if the category icon boldness setting is part of the backup.

**Result:** Two parts:

**Backup check:** confirmed `Settings.categoryIconAlpha` (the Appearance-screen "Category icon boldness" slider) is already fully covered by backup/restore. `src/lib/backup.ts`'s `buildBackup()`/`restoreBackup()` treat `settings` as a single whole-object dump/restore (`db.settings.get('app')` / `db.settings.put(data.settings)`), not enumerated field-by-field — so any field that lives on the `Settings` interface, `categoryIconAlpha` included, is automatically part of both the local JSON export and the GitHub backup (which shares the same `buildBackup()`/`restoreBackup()` primitives) with no extra wiring needed. Re-read both `src/db/types.ts` and `src/lib/backup.ts` to confirm this directly rather than relying on memory — no gap found.

**Documentation:** added `docs/DEV_REVIEW.md` **B9 · RESOLVED (v1.0.2)** — a full writeup of the three-round date-input saga (#61 layout restack → #62 `overflow-x-hidden` containment → #63 the invisible-overlay pill fix), framed explicitly as the lesson to remember: native `<input type="date">` can render wider than its box on real mobile Safari/WebKit in a way headless Chromium (the only browser automation available in this environment) does not reproduce, so a clean Playwright pass is not sufficient evidence a date input is actually fixed. Also added a matching callout to §1's architecture snapshot (mirroring the existing "`new Date(isoString)` is a smell" callout for B1) instructing that any future date input in this app should start with the invisible-overlay pill pattern from the first commit, pointing at the three existing reference implementations. While in the file, also corrected **U7** (recurring transactions), which was stale — it described the feature as a future gap when it shipped in v0.9.23 — marking it resolved with a short summary of what actually exists.

**Verified:** docs-only change plus a version/prompt.md update; `npm run build` and `npx vitest run` (139 tests) both clean. Bumped to **v1.0.3**, committed, pushed.

---

## 65. Add a debug log to the GitHub backup screen ("load failed")

> GitHub backup shows "load failed", create a debug section on that screen so I can provide you information to help fixing and viewing the progress.

**Result:** "Load failed" is the raw browser-native error `fetch()` throws in Safari/WebKit when a request fails at the network layer (Chrome's equivalent is "Failed to fetch") — and tracing through `lib/githubBackup.ts` found that this exact class of failure had **no logging trail at all**: `getFileSha`/`getFileContent`/`putFile` never wrapped their `fetch()` calls in try/catch, so a network-layer throw propagated straight up to the screen's toast with nothing recorded anywhere. `testConnection` did catch, but collapsed everything to a generic "Could not reach GitHub (offline?)", discarding the actual error.

**Fix:** added a small on-device diagnostic trail. A new `loggedFetch()` wrapper in `githubBackup.ts` records a `{time, step, status, detail}` entry (via `logStep()`) for every request — including ones that throw before any HTTP response exists — capturing the real error name/message, `navigator.onLine`, and the URL; `testConnection`/`getFileSha`/`getFileContent`/`putFile` all route through it, and `backupNow`/`fetchGithubBackup`/`maybeAutoBackup` bracket the overall operation with started/completed/error entries. The log is a capped ring buffer (40 entries) in `localStorage` (`getDebugLog()`/`clearDebugLog()`), independent of IndexedDB so it's never swept into backup/restore/Demo Mode and never contains the token. `testConnection`'s returned error message now also includes the real underlying error instead of a generic guess.

**New UI:** `GitHubBackupScreen.tsx` gets a collapsible "Debug log" card (below the connect/status card, visible whether or not GitHub is connected) showing entries newest-first in a scrollable monospace list (timestamp, OK/ERR, step, detail), plus **Copy debug info** (bundles the log with connection info minus the token, online status, and user agent onto the clipboard as plain text — ready to paste back) and **Clear log**. The log refreshes after every connect/backup/restore attempt.

**Verified:** added 4 new unit tests (`githubBackup.test.ts`, 25 tests total) covering that a network throw is captured with no HTTP response, that the previously-uncaught `getFileSha`/`putFile` paths now log too, `clearDebugLog`, and the 40-entry cap; all existing tests still pass unchanged. `npm run build` and `npx vitest run` (143 tests) both clean. Drove it in headless Chromium: entered a fake token/owner/repo, hit Connect (fails here since this sandbox has no real network egress to api.github.com — the same shape of failure the user is hitting), opened the Debug log section, and confirmed a `testConnection` entry appeared with the exact underlying error (`TypeError: Failed to fetch`), the toast showed the same detail instead of a generic message, and the privacy note rendered correctly. Zero console errors. Bumped to **v1.0.4**, committed, pushed.

---

## 66. "Add tag" typeahead with quick-select/create, and a real recent-tags-order bug fix

> For the input screen's "new tag" button, revise it to a "add tag" button, and once user tap on it, user can type in the tag, and as the user is typing provide the matching tags for user to quickly select, or if the tag is not already used, provide the option to add the tag. Also, the recent tags order should follow the most recently used determined by the transaction history, including imported transactions.

**Result:** Two parts.

**"Add tag" typeahead:** renamed the Quick-Add screen's "New tag" button/sheet to **"Add tag"**, and replaced its bare text input with the app's existing `TagInput` component (in its non-fill, `showAll` mode — the same component already used on the Edit and Recurring screens), so the sheet now shows live filtered matches as you type. Extended `TagInput` itself (shared by all three screens) with an explicit **"+ Add "‹text›""** affordance that appears whenever the typed text doesn't exactly match an existing tag (case-insensitively) — distinct from a mere substring match, so typing "vac" while "vacation" already exists correctly shows *both* the `#vacation` suggestion *and* an "Add "vac"" option, since those are legitimately different tags. This also gives Edit/Recurring screens the same explicit create affordance for free, instead of relying only on a mobile keyboard's Enter key.

**Recent-tags-order bug:** traced the actual bug behind "recent tags order should follow the transaction history" — `Tag.lastUsedAt` (which `useTags()` sorts by) was being set to **wall-clock time** (`Date.now()`) on every tag bump, in both `db/repo.ts`'s `bumpTags()` and `lib/spendeeImport.ts`'s CSV import path, rather than the actual transaction's own calendar date. Two concrete failure modes: (1) manually backdating an entry moved its tags to the top of "recent" as if used today; (2) worse, bulk-importing a CSV of years-old history stamped *every* tag it touched with the import's wall-clock moment, so importing an old Spendee export could instantly shove decades-old tags above ones genuinely used yesterday. Fixed by deriving `lastUsedAt` from each transaction's own `date` field (via `parseISO`), combined with `Math.max()` against whatever's already stored — so a tag's recency now reflects the latest date it was actually used on, across manual entries *and* imports, and never moves backwards when an older-dated transaction reuses it. (`demoData.ts`'s synthetic dataset already modeled this correctly, which is what surfaced the mismatch against real code.)

**Verified:** added `src/db/repo.test.ts` (5 tests: date-derived `lastUsedAt`, never-moves-backwards, advances-on-newer-reuse, `updateTransaction` re-tagging, delete cleanup) and `src/lib/spendeeImport.test.ts` (4 tests: import uses the row's own date not wall-clock time, takes the latest date across multiple rows for one tag, and never moves an existing tag's `lastUsedAt` backwards/does advance it forwards against imported rows). `npm run build` and `npx vitest run` (152 tests, +9) both clean. Drove the Add-tag flow end-to-end in headless Chromium: saved a "vacation"-tagged and a "coffee"-tagged expense via the new sheet, reopened it and typed "vac" — confirmed both the `#vacation` match and the "Add "vac"" create option render together, tapped `#vacation` to select it via one tap, typed a brand-new "brandnewtag" and confirmed the create button appeared and worked, with the resulting chips reflected correctly on both the sheet and the main step's tag row. Zero console errors. Bumped to **v1.0.5**, committed, pushed.

---

## 67. Fix the new "Add tag" sheet: autofocus + a jumping input box

> 2 things about the new add tag button: 1. Upon tapping the add tag button, the keyboard should already appear. Currently the user still need to tap one more time on the text box to input. 2. When the user is starting to type, because the suggested tag is a shorter list, the text box shifted downwards and disappeared from the screen, the user cannot see the input unless scroll down, this is not a good design.

**Result:** Both were real regressions from #66's rebuild of the "Add tag" sheet around `TagInput`.

**Issue 1 (no autofocus):** the old bespoke `<input>` had `autoFocus`; swapping it for `<TagInput>` dropped that. Added an `autoFocus` prop to `TagInput` (default off, so it doesn't change the Edit/Recurring screens' inline usage) and passed it on the Add-tag sheet's instance. Since `Sheet` returns `null` while closed and only mounts its children fresh each time it opens, a plain `autoFocus` attribute re-focuses on every open, and because that mount happens synchronously inside the "Add tag" button's own click handler, mobile browsers treat it as a direct consequence of the user's tap and allow the keyboard to appear immediately — no second tap needed.

**Issue 2 (input jumping off-screen):** root cause — the suggestions list below the input has no reserved height; it hugs its own content. `Sheet` is a bottom-anchored panel (`justify-end`) with no fixed height, so its total height tracks its content's natural height. Typing a query that narrows the match list *shrinks* that content, which shrinks the whole panel — and because the panel is anchored to the screen's bottom edge, a shorter panel means its *top* edge (where the input row lives) moves *down*, exactly the "shifted downwards" the user saw, worst-case pushing the input toward or behind the on-screen keyboard. Fixed with a new `fixedHeight` prop on `TagInput` (again default off, Add-tag-sheet only): the suggestions area gets a constant height (`h-56`, scrolling internally) with a "No matching tags" placeholder when empty, instead of a height that hugs its own content — so the sheet's total size, and the input's position within it, stay constant regardless of how many tags match what's typed.

**Verified:** `npm run build` and `npx vitest run` (152 tests) both clean — presentational-only change, no data logic touched. Drove it in headless Chromium: confirmed `document.activeElement` is the tag input immediately after tapping "Add tag" (no extra tap needed); measured the input's bounding-box position before typing and after typing a query that collapsed the match list down to a single "create" option — position changed by under a pixel (font-metric noise, not a layout shift) versus visibly jumping before the fix; confirmed the input stays fully within the viewport in both states. Screenshots confirm the suggestions box now shows a stable-height "No matching tags" empty state or the create-tag option in the same footprint. Zero console errors. Bumped to **v1.0.6**, committed, pushed.

---

## 68. Multi-line note, and the Add screen's own Date sheet still had a raw overflowing input

> The Add screen's note should allow multiple lines of input, currently it is a single line. The date screen's date field is longer than the screen, similar to the previous start date end date fields.

**Result:** Two independent fixes in `AddScreen.tsx`.

**Note:** the Note sheet used a plain `<input type="text">`, with `onKeyDown` even treating Enter as "close the sheet" rather than a newline — structurally single-line by design. Replaced it with a `<textarea rows={4} className="resize-none ...">`, matching the styling and pattern `EditTransactionScreen.tsx`'s note field already uses (which was already multi-line — this was specifically an Add-screen gap, not a data-model one, since `Transaction.note` has always been a plain string with no line-count restriction).

**Date:** turns out the Add screen's *own* Date sheet was never actually migrated to the invisible-overlay pill pattern from #63/B9 — only `RecurringScreen.tsx` was fixed in that round; `AddScreen.tsx`'s Date sheet still rendered a raw, directly-visible `<input type="date">`, which is exactly the same native-control-renders-wider-than-its-box bug documented in `docs/DEV_REVIEW.md` §2 B9. Applied the identical established fix: a decorative pill (`dateLabel(date)` + calendar icon) with the real `<input type="date">` stacked on top via `absolute inset-0 opacity-0`, reusing the `dateLabel` helper and `CalendarIcon` already present in this file.

**Verified:** `npm run build` and `npx vitest run` (152 tests) both clean — presentational-only, no data logic touched. Drove it in headless Chromium at 320px (narrower than any real phone): typed a 3-line note through the new textarea and confirmed the value round-trips with real newlines intact; opened the Date sheet and confirmed the pill measures 292px (safely inside the 320px viewport) with zero body overflow, and that picking a date through the invisible input still works. Zero console errors. Bumped to **v1.0.7**, committed, pushed.

---

## 69. Product review of analytics/budgeting, then Phase 1 — category detail screen

> Review the current app's function and expense information's completeness and usefulness, as a savvy person keen on spending and budgeting, and saving. Think of what are the gaps in views, graph formats, metrics, function etc. Ask me lots of questions, and give me feedback for future development considerations.

**Result (plan):** did the review in plan mode, asked three rounds of questions, and wrote an approved roadmap to the plan file. Agreed priorities: (1) **category detail screen** with a 12-month trend + MoM/YoY deltas; (2) a period **savings-rate** stat; (3) a **budget-views** package — all-budgets overview, sort/filter, cumulative-YTD pace ("€3,500 budgeted by July vs €3,200 spent → €300 ahead for the year"), and budget history; (4) a **calendar heatmap** Insights view (tap day → that day's transactions). Explicitly rejected: accounts/transfers, payment-method field, splits, receipts, top-expenses list, end-of-month projection, fixed-vs-discretionary split, upcoming-bills view, rollover envelopes, weekly/annual budgets. Tag/label detail parity deferred. Roadmap recorded in `docs/DEV_REVIEW.md` §3 U11.

**Result (Phase 1 shipped):** new `CategoryDetailScreen.tsx` at route `/insights/category/:id`, reached by tapping a category row in the Insights → Categories breakdown (label rows keep their existing drill-into-Activity behavior). Shows: this-month total (flow-colored), a "vs last month" and a "vs same month last year" delta chip, a 12-month trend chart (reusing `LineChart`), and Avg/month · Total 12mo · Entries stats, plus a "View transactions" drill-through to the filtered Activity list. Delta chips are **flow-aware** — for an expense, spending less is green (good) and more is red; for income it's inverted — and render "—" when there's no usable baseline (prior period ≤ 0). Average excludes the in-progress month and only counts from the category's first active month in the window (same idea as `budgetMath`'s `rollingMonthlyAverage`). New pure helpers `monthlySeriesFor(txs, categoryId, months, endAnchor)` and `deltaVs(prev, cur)` in `insights/compute.ts`; the fetch is bounded to the 13-month window via `useTransactionsInRange` (no full-history load).

**Verified:** 5 new unit tests in `compute.test.ts` (trailing-months with explicit zero months, other-category/out-of-window exclusion, 2-digit-year labels across a year boundary, delta math, null-baseline). `npm run build` and `npx vitest run` (157 tests, +5) both clean. Drove it end-to-end in headless Chromium against the Demo Mode dataset (~26 months): tapped into a fixed category (Rent — flat trend, 0% deltas), a variable one (Travel — a real seasonal curve, -100% green delta since this month is empty), and an income category (Other Income — green amount, red -100% YoY since income dropped, "—" for the no-baseline MoM); confirmed the header title matches the tapped row, the drill-through reaches Activity, header-back returns to Insights, and an unknown id shows a graceful "Category not found". Zero console errors. Bumped to **v1.1.0**, committed, pushed. (Phases 2–4 remain in the roadmap for future sessions.)

---

## 70. Analytics roadmap Phase 2 — savings-rate stat

> Proceed

**Result:** added the period **savings rate** to the Insights → Overview view, as agreed in the roadmap (#69). A new pure helper `savingsRate(income, expense)` in `insights/compute.ts` returns `(income − expense) / income`, or `null` when there's no income to measure against (a rate over zero income is undefined, not "0%"). Surfaced as a full-width card below the Income/Expenses mini-stats: a big percentage colored green while positive (saving), red once negative (dipping into savings / spending more than earned), and a muted "—" with "No income this period" when there's nothing to divide by. Reuses the period's already-computed `totalIncome`/`totalExpense`, so it follows whatever timeframe (Week/Month/Year/All/Custom) is selected.

**Verified:** 3 new unit tests in `compute.test.ts` (fraction kept, negative when expenses exceed income, null on zero/negative income). `npm run build` and `npx vitest run` (160 tests, +3) both clean. Drove it in headless Chromium against the Demo Mode dataset: Year view showed **43%** green (income $36,194 / expenses $20,603), and switching to the Week view showed **-79%** red (income $186.95 spent down to $335.06 of expenses) — confirming both the positive and negative paths render and recolor correctly as the period changes. Zero console errors. Bumped to **v1.2.0**, committed, pushed. (Phases 3–4 — budget views, calendar heatmap — remain in the roadmap.)

---

## 71. Analytics roadmap Phase 4 — calendar heatmap

> Go with phase 4 first

**Result:** added a **Calendar** view to Insights (a 4th segmented tab alongside Overview / Categories / Labels) — a month grid where each day cell is shaded by how much was spent that day, for spotting spending habits and no-spend days at a glance. New pure helper `dailyTotals(txs, monthAnchor)` in `insights/compute.ts` produces one cell per calendar day (expense + income + count, ignoring transactions outside the month). New `CalendarHeatmap.tsx`: navigates by month on its own (prev/next, next disabled at the current month) with the month's total-spent under the label; the grid honors the user's `firstDayOfWeek` setting (Sun- or Mon-first weekday header + leading blanks); each day is tinted from `--c-expense` at a floor of 18% opacity up to near-solid for the month's heaviest day, with the day number flipping to white on the darkest cells for contrast, today ringed, future days muted; tapping a day selects it and reveals that day's transactions inline below the grid (reusing `TransactionRow`, tap-through to edit), or a "Nothing recorded on this day" note. Because the calendar self-navigates by month, the screen's Week/Month/Year period selector (`PeriodBar`) is hidden while the Calendar view is active, and the view fetches its own month window via `useTransactionsInRange` (no full-history load).

**Verified:** 3 new unit tests in `compute.test.ts` (one cell per day indexed from 1, per-day expense/income/count split, out-of-month exclusion). `npm run build` and `npx vitest run` (163 tests, +3) both clean. Drove it end-to-end in headless Chromium against the Demo Mode dataset: confirmed the 4-tab header doesn't overflow at 393px **or** 320px, the PeriodBar is hidden in Calendar view, 31 day cells render for July with the Monday-first header correctly placing July 1 under "W", the heaviest day shades brightest, tapping today shows its Groceries entry and tapping a past day (June 16) shows its Dining Out entry, and next-month is disabled at the current month. Re-ran in **light theme** at 320px and confirmed the pink→red ramp reads clearly on the light ground with legible day numbers and no overflow. Zero console errors. Bumped to **v1.3.0**, committed, pushed. (Phase 3 — the budget-views package — is the last remaining roadmap item.)

---

## 72. Analytics roadmap Phase 3 — budget-views package (overview sort/filter + detail with YTD pace & history)

> Yes

**Result:** the final roadmap phase — reworked Budgets from a flat current-month list into a two-level overview + detail, per the approved design.

**All-budgets overview (`BudgetsScreen.tsx`):** the budget list is now sortable — **Used** (% of limit, default, most at-risk first), **Left** (least remaining first), **Over** (biggest overspend first) — with an **"Over only"** filter that shows just the budgets past their limit (with a "nothing over 🎉" empty state), and a "N over" count in the header. Each row keeps its this-month bar (category-colored, amber near limit, red over) but now navigates to a detail screen instead of opening the edit sheet.

**Budget detail (`BudgetDetailScreen.tsx`, `/more/budgets/:id`):** three cards — (1) this month's spend vs limit with the same bar; (2) **cumulative year-to-date pace** — "budgeted so far" (whole months elapsed × the monthly limit) vs cumulative YTD spend, netting to a green "€X under budget for the year" or red "€X over", so a surplus in one month offsets an overspend in another (the meaning the user confirmed); (3) a **12-month history** — one bar per month scaled so a fixed marker line marks the monthly limit, months over the limit drawn red (bar + amount) and clearly crossing the line, under-limit months staying short of it. Editing/deleting moved here via a header pencil → the budget form.

**Refactor:** extracted the add/edit/delete budget form into a shared `BudgetFormSheet.tsx` used by both the overview (create) and the detail screen (edit), so the form lives in one place instead of being duplicated. New pure helpers `budgetHistory()` and `budgetYtdPace()` in `lib/budgetMath.ts`; the detail screen fetches a single bounded window covering both the 12-month history and YTD via `useTransactionsInRange` (no full-history load).

**Verified:** 4 new unit tests in `budgetMath.test.ts` (history trailing-months + overspend flags + overall-vs-category scope; YTD pace budgeted = months×limit, YTD-only spend, and the negative/over path). `npm run build` and `npx vitest run` (167 tests, +4) both clean. Drove it end-to-end in headless Chromium against the Demo Mode dataset (7 seeded budgets): confirmed the sort control reorders correctly (Shopping 74% first under Used; Coffee first under Left), the "Over only" filter empties to the 🎉 state when nothing's over this month, drilling into a budget reaches the detail route, and the detail shows the YTD-pace line and the 12-month history with the limit marker. Re-checked in **light theme at 320px** with a higher-variance budget (Dining Out): confirmed two over-budget months (Apr $348.74, Jun $258.58) render red with bars crossing the limit marker while under months stay blue, the YTD pace reads "$730.75 under budget for the year", and there's no overflow. Edit sheet opens from the detail header. Zero console errors. Bumped to **v1.4.0**, committed, pushed. **All four roadmap phases (#69–72) are now shipped.**

---

## 73. Retry GitHub backup on transient "Load failed" network blips

> Take a look at the backup error in the log: [debug log showing days of successful auto-backups, then a single 2026-07-18T15:19:25 failure — getFileSha OK (HTTP 200) then putFile "TypeError: Load failed" — with a manual retry ~18s later fully succeeding]

**Result:** diagnosed from the log the user pasted. Backups had run cleanly for days; one auto-backup failed with the GET succeeding and the very next PUT throwing `TypeError: Load failed` ~0.6s later (before any HTTP response), and an immediate manual retry succeeded. That's iOS Safari's signature for a `fetch()` cut off at the network layer before a response arrives — on iOS almost always the web view being suspended/backgrounded mid-request (this backup fires on app open, and iOS freezes PWAs the instant you switch away or lock the screen) or a momentary connectivity blip. Not a token/permission/repo problem — the recovery proves it. The real defect on our side: a single transient blip during the *unattended* auto-backup wrote `lastBackupStatus: 'error'`, surfacing a scary "failed" state on the backup screen even though the next run succeeds, because there was no retry.

**Fix:** added a `withRetry()` wrapper in `lib/githubBackup.ts` that retries an operation up to two extra times (400ms, 1200ms backoff) **only** on network-layer `TypeError`s — a real HTTP-status error (403/409/etc., thrown as a plain `Error`) is deliberately not retried, since that's a genuine problem the user should see. `putFile` and `getFileContent` (the backup-write and restore-read paths) now run inside it; `putFile` re-reads the file's sha on each attempt, so a retry after a lost-response PUT uses the current sha rather than a stale one that would 409. Each retry lands its own debug-log line, so the trail still shows the blip → retry → success sequence. `testConnection` is left as-is (user-initiated, they can just tap again). So the exact failure in the log would now self-heal on the first retry instead of marking the backup failed.

**Verified:** 4 new unit tests in `githubBackup.test.ts` (25 → 29 in that file) using fake timers: `putFile` retries a `TypeError` and succeeds; a 403 is not retried (single attempt); `backupNow` rides through a transient blip on the first PUT and records `success`; and exhausting all retries records `error` with the message. `npm run build` and `npx vitest run` (171 tests, +4) both clean — logic-only change, no UI surface, and the new tests drive the retry/backoff through `backupNow` end-to-end. Bumped to **v1.4.1**, committed, pushed.

---

## 74. Make the category detail an inline expandable section instead of a separate screen

> The new category detail screen can be a section expanded when user tap on the category, instead of a whole new screen where user need to navigate back. Ensure that once the user tap the category, it scrolls to where the user can see the whole detail. Ask me questions if needed.

**Result:** asked three quick questions first (all confirmed): expand **in place** (not jump-to-top) with a scroll-into-view; show the **full** detail; and **remove** the old standalone screen. Then reworked it.

Tapping a category row in Insights → Categories now **toggles an inline detail section** that unfolds directly beneath that row (tap again to collapse; opening another category collapses the previous — only one open at a time), instead of navigating to `/insights/category/:id`. The row's chevron rotates 90° to signal the expanded state. On expand, the tapped row scrolls to the top of the list (`scrollIntoView({ block: 'start' })` via a `requestAnimationFrame` after the panel renders) so the whole detail is in view without manual scrolling. The panel shows the same full content as the old screen — this-month total, flow-aware "vs last month" / "vs same month last year" chips, the 12-month trend chart, avg-per-month / total / entry-count, and the "View transactions" drill-through. Extracted that content into a new self-contained `CategoryDetailPanel.tsx` (fetches its own 13-month window by category id); **deleted `CategoryDetailScreen.tsx` and its route**. Label rows are unchanged — they still drill straight into Activity. The old "promote selected row to the top + separator" reorder was dropped in favor of expand-in-place, as chosen.

**Verified:** `npm run build` and `npx vitest run` (171 tests) both clean — presentational refactor, the underlying `compute.ts` helpers (already unit-tested) are unchanged. Drove it end-to-end in headless Chromium against the Demo Mode dataset: tapped a mid-list category (Dining Out) and confirmed it stays on `/insights` (no navigation), the inline panel renders the full detail with the trend chart drawn, and — via measured geometry — the expanded row lands at the very top of the scroll area (`rowOffsetFromScrollTop: 0`) with the whole panel inside the viewport; confirmed a second tap collapses it, only one panel is ever open, and "View transactions" still reaches Activity. Re-checked **light theme at 320px** (Groceries): full detail renders with no horizontal overflow with the panel open. Zero console errors. Bumped to **v1.5.0**, committed, pushed.

---

## 75. Calendar heatmap: Month / Quarter / Year zoom levels

> The calendar view should be able to view multiple months at once, maybe 3 months side by side as a quarter view. The calendar itself can be smaller to accommodate the space needed. Maybe a year view will be interesting too. Ask me questions

**Result:** asked three questions first (all confirmed): include **Month, Quarter, and Year**; in the multi-month views draw **heat squares with no day numbers** (month view keeps its numbers); and use **one shared colour scale across all visible months** so months are directly comparable. Then reworked `CalendarHeatmap.tsx`.

The Calendar view gains a **Month / Quarter / Year** segmented toggle. **Month** is the existing detailed grid (day numbers, weekday header, tap → that day's transactions). **Quarter** shows the 3 months of the current quarter as compact mini-grids side by side (`grid-cols-3`); **Year** shows all 12 months of the year as mini-grids in a 3×4 grid. The mini-grids are heat-only (no day numbers, tiny rounded squares, a short month label above each, leading blanks preserved so weekday columns still align), and every visible day across the whole range is shaded on **one shared scale** (`maxExpense` computed over the entire range, not per-month) — so a heavy month reads darker than a light one. Tapping any day at any zoom still selects it and reveals its transactions below. Navigation steps by the active zoom (±1 month / ±1 quarter / ±1 year), the header reads "July 2026" / "Jul – Sep 2026" / "2026" with the range's total spend, and "next" disables once the visible range reaches the current month. A single `MonthGrid` sub-component renders both the `full` and `mini` variants; the fetch is one bounded `useTransactionsInRange` over the visible range, split per month via the existing `dailyTotals()`.

**Verified:** `npm run build` and `npx vitest run` (171 tests) both clean — presentational change over the already-tested `dailyTotals`. Drove all three zooms end-to-end in headless Chromium against the Demo Mode dataset: Month renders 31 day cells; Quarter renders exactly 3 mini-months labelled Jul/Aug/Sep under a "Jul – Sep 2026" header with no horizontal overflow; Year renders 12 mini-months (365 tappable day cells) under "2026", tapping a day surfaces its transactions, "next" is disabled at the current year and re-enables after stepping back to 2025. Re-checked **quarter and year in light theme at 320px** — the pink→red shared ramp reads clearly and neither overflows. Zero console errors. Bumped to **v1.6.0**, committed, pushed.

---

## 76. Quarter view: 3 full months stacked vertically with day numbers

> The quarter view can be 3 months vertically and with numbers.

**Result:** changed Quarter's layout per feedback — instead of 3 heat-only mini-months side by side, it now renders 3 full-size, day-numbered month grids **stacked vertically** (each with its own weekday header and a "July 2026"-style label, separated by a divider), reusing the exact same `MonthGrid` the single-Month zoom already uses (`variant="full"`) rather than the compact `mini` variant. `MonthGrid` gained an optional `label` prop so each stacked month can identify itself, since there's no longer one global "Jul – Sep" header doing that job visually inside the card. The shared colour scale across the whole quarter is unchanged. Year is untouched — still 12 heat-only mini-months side by side.

**Verified:** `npm run build` and `npx vitest run` (171 tests) both clean. Drove Quarter end-to-end in headless Chromium against the Demo Mode dataset: confirmed "July 2026" / "August 2026" / "September 2026" all render as their own labelled, day-numbered blocks (92 of 92 day cells showing a visible number, versus 0 before), no horizontal overflow, and tapping a day still surfaces its transactions. Re-checked in **light theme at 320px** — reads cleanly, no overflow — and confirmed Year still renders its 12 mini-month heat grid unaffected. Zero console errors. Bumped to **v1.6.1**, committed, pushed.

---

## 77. Dynamic granularity for the "All time" / "Custom" wealth chart

> The insight tab's all time total wealth graph should be more granular. The granularity should also be dynamic depending on how long the total period is. Same applies to custom tab.

**Result:** found the actual coarseness bug in `features/insights/period.ts`. "All time" and "Custom" already picked a bucket resolution based on span (`chooseMode`), but the tiers themselves were too coarse: ≤62 days → daily (fine), but beyond that it jumped straight to **flat calendar-month** buckets, and beyond ~2 years (731 days) it collapsed all the way to **flat calendar-year** buckets — so a 2+ year "All time" history (the common case for any real user) rendered as a wealth line with as few as 3-4 points total, regardless of how much real history existed. Meanwhile the **Year** granularity had already solved exactly this problem for its own fixed ~365-day span, using `buildYearBuckets()`: weekly checkpoints plus every month-end date, giving ~52-56 points instead of 12 flat monthly ones — that resolution just wasn't being reused anywhere else.

**Fix:** re-tiered `chooseMode` to three levels — day (≤62 days, unchanged), **week** (≤731 days, now using the same weekly-checkpoint-plus-month-end-marker resolution the Year view already had, generalized from `buildYearBuckets` → renamed `buildWeeklyBuckets` to work over any arbitrary start/end range, not just a calendar year), and **month** (beyond 731 days — replacing the old flat-year tier, so even a many-year "All time" range still plots real monthly movement instead of collapsing to one point per year). Both "All time" and "Custom" route through the same `chooseMode`/`buildBucketsForMode` dispatch, so the fix and its dynamic scaling apply identically to both, per the request. The cash-flow bar chart needed a matching update: `barBuckets()` now coarsens to monthly bars whenever the resolved mode is `week` (mirroring the Year view's pre-existing "52 weekly checkpoints → 12 monthly bars" rule) — otherwise a medium-length "All time"/"Custom" range would suddenly render 50+ unreadable bars now that the line got denser. Day-mode and month-mode buckets already render fine as bars, so those pass through unchanged.

**Verified:** 7 new unit tests in `period.test.ts` covering both the dynamic tiering (day/week/month buckets scale correctly with span, for both "All time" and "Custom") and the `barBuckets` coarsening (weekly-tier ranges coarsen to monthly bars; day-tier and month-tier ranges pass through unchanged) — all 3 pre-existing `barBuckets` tests still pass unmodified. `npm run build` and `npx vitest run` (178 tests, +7) both clean. Drove it end-to-end in headless Chromium against the Demo Mode dataset (~778 days of real history): confirmed "All time"'s wealth line went from what would have been ~3 flat yearly points to **26 real monthly points** (verified via the rendered SVG path's curve-segment count, correctly scoped past the header/icon SVGs to the chart itself), its cash-flow view stayed a readable 26 monthly bars; set a **Custom** ~380-day range and confirmed the line densified further to **~67 weekly-checkpoint points** while its cash-flow bars coarsened to ~13 monthly bars; confirmed the **Year** view's own line (~35 points, partial-year-to-date) is unaffected. Re-checked "All time" in light theme at 320px — no overflow. Zero console errors. Bumped to **v1.7.0**, committed, pushed.

---

## 78. Full code + functional re-review at v1.7.0; detailed fix plan written to DEV_REVIEW

> Do a complete code review and functional review, let me know what are the bugs fix and improvements needed. Write a detail plan on how to fix them for future references.

**Result:** did a second complete pass over the codebase (everything added since the original v0.9.0 review: category detail panel, savings rate, budget overview/detail, calendar heatmap + zooms, dynamic period granularity, GitHub-backup retry/debug-log, plus the standing data layer/libs/screens) and wrote the findings and a prioritized, step-by-step fix plan into `docs/DEV_REVIEW.md` (updated header; new §2 bug entries; new §3 row; §8 fully replaced with the plan).

**New bugs found (B10–B14 in §2):** **B10 (medium)** — `PeriodBar.tsx`'s Custom from/to are still raw visible `<input type="date">`s side by side, the exact B9 pattern documented as broken on real mobile Safari; every other date input was migrated to the invisible-overlay pill but this one was missed. **B11 (medium)** — editing a budget can create a *duplicate* budget: the form only disables occupied category chips when creating, so editing e.g. Groceries and tapping Coffee (already budgeted) saves a second Coffee budget, and the overview then double-counts that category's spend. **B12 (low)** — `/more/budgets/:id` flashes "Budget not found" on hard reload because `useBudgets()` returns `[]` while Dexie is still loading, indistinguishable from genuinely-empty. **B13 (low, UX)** — since the category detail became an inline expansion, tapping a *donut slice* also triggers the expand-and-scroll effect, yanking the donut off-screen mid-comparison. **B14 (cosmetic)** — a flat trend line (e.g. rent) renders duplicate y-axis labels ("$1.5K" ×3) because a min==max domain pads by ±1 and compact formatting collapses the gridline labels. Also logged **U13**: the category panel's 13-month window always anchors to *today*, mismatching the context when browsing a past period.

**Confirmed still open from earlier reviews:** B5–B8 (decimal edges, calculator double-dot, formatting cosmetics, non-transactional `updateSettings`), U2/U3/U5/U6/U8/U9/U10, T2 (no ESLint), T6 (no error boundary — a runtime error still white-screens the PWA), T7 (README now far behind the shipped feature set), A1–A4, §7 restore-validation shallowness. Confirmed resolved and marked as such: U11 (all four roadmap phases), U12, B9.

**The plan (§8, replacing the outdated priority list):** three tiers with concrete files/approach/verification per item — **P0** B11 (chip-disable condition + a uniqueness guard in `setBudget` with a merge-or-throw and unit test), B10 (pill pattern on PeriodBar, keeping min/max), and restore hardening (version gate on `BackupFile.version` + per-row coercion/validation with dropped-row counts surfaced in the toast); **P1** T6 error boundary + write-failure toasts, B13 (scroll only when the tap originated on a row, via a ref flag), B12 (expose Dexie loading state), B5/B6, B8; **P2** B14, U5 tag display-casing, U13 period anchoring, U8 theme-color meta, T7 README rewrite, T2 ESLint, a committed `e2e/smoke.mjs` Playwright script, A2 focus trap. Closed with a "noted, no action" list (history-bar clipping past ~147% of limit, recurring generation only on app open, plaintext PAT in IndexedDB, iOS keyboard accessory bar).

**Verified:** docs-only change — `npm run build` and `npx vitest run` (178 tests) both clean. Bumped to **v1.7.1**, committed, pushed.

---

## 79. Fix the P0 tier from the review, plus B13 and U13

> Fix P0, and B13, U13

**Result:** shipped all three P0 items plus the two requested extras.

**B11 · duplicate budget on edit (P0):** two-layer fix. `BudgetFormSheet.tsx` now disables a category chip when a *different* budget already owns it (`usedCatKeys.has(key) && key !== ownKey`, where `ownKey` is the edited budget's own category, which stays selectable). And `repo.setBudget` is now transactional and enforces one-budget-per-category at the data layer: if a budget already exists for the target `categoryId` it updates that row in place instead of adding a duplicate, and an edit that repoints budget A onto a category budget B owns folds into B and deletes A. 4 new `repo.test.ts` cases.

**B10 · PeriodBar raw date inputs (P0):** the Insights → Custom range's two from/to fields were still raw visible `<input type="date">`s side by side — the exact B9 pattern that renders wider than its box on real mobile Safari. Added a `DatePill` sub-component using the app's established invisible-overlay pill (decorative div + calendar icon, real input stacked `opacity-0` on top), keeping the `min`/`max` constraints.

**Restore hardening (P0, §7 + U10):** `lib/backup.ts`'s `restoreBackup` now (1) rejects a backup whose `version` exceeds `CURRENT_BACKUP_VERSION` with a clear message, and (2) sanitizes every row before import — per-table `clean*` functions drop rows missing a primary key or required field (bad/missing `date`, non-object, etc.) and coerce the fields the UI iterates/formats (`tags: null → []`, non-numeric amounts → 0, missing timestamps → now; `baseAmount`/`baseRate` left undefined so the existing `backfillBaseAmounts` repairs them). It returns a `RestoreReport` of dropped-row counts per table; `summarizeRestore()` turns that into a "Skipped N transactions, …" suffix now shown in both the local-file and GitHub restore toasts, and both callers wrap the restore in try/catch so the version-gate message surfaces. 3 new `backup.test.ts` cases (future-version rejected; a grab-bag of mangled rows restores what it can and reports the drops; the summary helper).

**B13 · donut-tap scroll-jump:** since the category detail became an inline expansion, `selectedCat` drove both the donut highlight and the expand-scroll effect, so tapping a *donut slice* yanked the donut off-screen. `InsightsScreen.tsx` now sets a `scrollOnExpand` ref only inside `onRowTap` (and only when expanding, not collapsing); the scroll effect checks-and-clears it, so donut taps highlight + expand without scrolling.

**U13 · category panel period anchoring:** `CategoryDetailPanel` took an `anchorISO` (the viewed period's `endISO`, passed from `InsightsScreen`), clamped to today so the current period — whose end can be a future date like Dec 31 of the current year — still lands on the real current month. The header reads "This month" when current, else the anchored month name ("December 2025"); the trend window, MoM/YoY deltas, stats, and drill-through all shift to that anchor.

**Verified:** 11 new unit tests (185 total, all pass); `npm run build` clean. Drove every fix in headless Chromium against the Demo Mode dataset at 320px: **B10** — the Custom date fields are now `opacity-0` overlays with 121px pills, no overflow, and setting a date through the invisible input updates the range ("1 Jun"); **U13** — browsing **Year 2025** → expanding Groceries shows **"December 2025"** with the YoY chip comparing to **Dec 2024** and the trend running Jan 25 → Dec 25 (not anchored to today); **B13** — tapping a donut slice left `scrollTop` at 0 (no jump); **B11** — editing the Shopping budget disabled the 6 other already-budgeted category chips while keeping Shopping's own selectable. Zero console errors. Remaining review items (T6 error boundary — now the highest-value open item, B12, B5/B6, B8, B14, U5, U8, README, ESLint, smoke test, focus trap) stay in `docs/DEV_REVIEW.md` §8. Bumped to **v1.8.0**, committed, pushed.


---

## 80. Do the full T6 — write-failure toasts + error boundary

> In what situation will T6 occur

> Do the full T6, both halves

**Result:** first explained T6's two failure modes, then implemented both. T6 (from the v1.7.0 re-review, §7/§8) was the highest-value open item: user-initiated IndexedDB writes had no try/catch, so a failed write (iOS 7-day eviction / storage caps, private-mode limits, full disk, corrupted DB) silently dropped the entry with no feedback — the worst outcome for a money tracker — and any render/lifecycle crash unmounted the whole PWA to a blank white screen with no recovery.

**Half 1 · write-failure toasts.** New `src/lib/write.ts`: `runWrite(fn, onError)` runs a write, and on rejection logs the error and calls `onError` with a human message, returning `{ ok: false }` so the caller bails (skips its success toast, doesn't navigate away, keeps form state — nothing looks saved when it wasn't); on success returns `{ ok: true, value }`. `describeWriteError` distinguishes the actionable quota/eviction case ("device storage looks full…") from a generic failure. Wired into every user-initiated financial write:
- `AddScreen` save → `runWrite(..., show)` (screen already has a Toast).
- `EditTransactionScreen` save **and** delete → `runWrite(..., show)`; this is a top-level route outside Layout so it had no ambient toast — added a local `useToast()` + `<Toast>`.
- `RecurringScreen` save (threaded a new `onError` prop into `RecurringFormSheet`) **and** delete (in the confirm handler).
- `BudgetFormSheet` save **and** delete → `runWrite(..., setError)`; this shared sheet (used by both the overview and the detail screen) has no ambient toast, so it renders **inline red error text** below the action buttons, reset whenever the sheet opens.

**Half 2 · error boundary.** New `src/components/ErrorBoundary.tsx` (class component: `getDerivedStateFromError` + `componentDidCatch` console trace) wraps `<Routes>` in `App.tsx`. On a render/lifecycle crash it shows a recoverable fallback — 😵, "Something went wrong", a reassurance that on-device data is safe, the error message in a `<pre>`, and a "Reload app" button — instead of a white screen. The two halves are complementary: an error boundary can't catch event-handler/async errors (that's Half 1), and a try/catch can't catch a render crash (that's Half 2).

**Verified:** 7 new unit tests (192 total, all pass) — `write.test.ts` covers `runWrite` success/failure and `describeWriteError` (quota by name, quota by message, generic, non-Error throwables); `ErrorBoundary.test.ts` pins `getDerivedStateFromError`. `npm run build` clean (fixed one TS error: the Recurring save callback's ternary returned `Promise<void> | Promise<string>` — `addRecurringTransaction` returns the new id — so rewrote it to `await` uniformly and return void). Headless-Chromium E2E: injected a malformed transaction (`tags: null`) straight into IndexedDB, loaded Activity, and confirmed the **ErrorBoundary fallback rendered** ("Something went wrong" + "Reload app", body not blank) instead of a white screen; then cleared the DB and confirmed a **normal Add still saves** (typed 5 → Next → picked a category → Add expense → "Expense saved" toast). Bumped to **v1.9.0**; updated `docs/DEV_REVIEW.md` (§7 T6 resolved, §8 item 4 done, header fixed/open lists). Remaining review items (B12, B5/B6, B8, B14, U5, U8, README T7, ESLint T2, committed smoke test, focus-trap A2) stay in §8.


---

## 81. Budget form: spending-history guidance for a realistic limit

> In the New Budget screen, provide some useful information for the user to determine what is a realistic budget based on the transaction history. Think about what is a good approach, and also consider how these analysis can also be used to provide information to users about their current spending habits etc.

**Result:** the budget form (`BudgetFormSheet`, both New and Edit) now shows a **spending snapshot** for whichever scope is selected — Overall or a category — so the limit is set against evidence instead of a guess.

**Approach.** One new pure helper, `spendingSnapshot()` in `lib/budgetMath.ts`, aggregates the trailing **6 complete calendar months** of expense spend for the scope (the in-progress month is excluded — it always reads artificially low — and the window is clamped to the earliest transaction that exists, so a 2-month-old install shows 2 honest months rather than 4 fake zeros). From it: **Typical** (median month — the realistic anchor, robust to one-off spikes; falls back to the average when the median is 0, e.g. a bill paid every other month), **Average** (true burn rate incl. spikes), **High**, and a **trend** (last 3 months vs prior 3). A sibling `friendlyBudget()` rounds suggestions to numbers people actually pick ($437.62 → $440; coarser steps at larger magnitudes).

**In the sheet:**
- A snapshot card with a mini bar per month (in the category's own color; Overall uses the app primary) and a **live dashed line at the typed limit** — as the user types, months that would have busted that budget turn red. Header carries the habit signal: "▲ 18% vs prior 3 mo" (red), "▼" (green), or "steady".
- A Typical / Average / High stats row (exact figures via a new `formatMoneyWhole` — compact "$1.5K" would hide exactly the differences being calibrated, e.g. $1,450 vs $1,530).
- **Tap-to-fill chips** under the amount: "Typical · $1,450" and "Trim 10% · $1,300" (the trim chip hides when rounding makes it identical, e.g. an $8 scope).
- A **realism line** that updates as the amount changes: "Covers 4 of your last 6 months · 9% below typical" (green when it covers all months, red when it covers none) — the is-this-realistic question answered directly.
- No history for the scope → a single quiet line ("No past spending here yet — pick a starting limit and adjust as history builds") instead of an empty chart.

The same `spendingSnapshot` output (typical vs average spread = volatility, the 3-vs-3 trend) is deliberately reusable for a future habits surface on Insights.

**Verified:** 9 new unit tests (201 total, all pass) — `spendingSnapshot` (aggregation + current-month exclusion, window clamping, genuine-zero months kept, median→average fallback, trend math, scope/income filtering, null cases), `friendlyBudget` tiers, `formatMoneyWhole`. `npm run build` clean. Headless-Chromium E2E on demo data: card renders with stats; tapping "Typical · $1,450" fills the input; realism line reads "Covers 6 of your last 6 months · right at your typical month"; a $1 limit flips it to "Covers 0…" with the over-limit bars turning red; switching scope to Gifts & Donations recomputes (typical $1,450 → $8, Trim chip correctly hidden); creating from a suggestion lands the budget in the overview list; zero console errors. Bumped to **v1.10.0**, noted under U11 in `docs/DEV_REVIEW.md`.


---

## 82. Budget form snapshot chart: labeled $ axis + tappable bars

> It is hard to see how much is the dollar amount for each bar in the mini bar chart, add the $ label on Y axis and also let user tap on the bars to see amount.

**Result:** the spending-snapshot mini chart (added in #81) now carries a labeled dollar axis and lets you tap any bar for its exact figure.

- **Y-axis:** a new `niceAxisMax()` helper in `budgetMath.ts` picks a round ceiling off the classic 1/2/5/10 × 10ⁿ ladder (e.g. a true max of $1,450 → axis ceiling $2,000) — always ≥ the tallest bar and the typed limit, so nothing clips, and the three ticks read as clean numbers ("$2,000 / $1,000 / $0") instead of an arbitrary padded max. Matching horizontal gridlines run behind the bars at the same 0%/50%/100% heights. A tiny `axisTick()` formatter avoids two ugly edge cases: `formatMoneyCompact` alone would print "$25.00" for sub-$100 axis values (forces 2 decimals below $100) and get inconsistent against "$2K" at the top — so ticks under $1,000 render as a clean whole number, $1,000+ stays compact.
- **Tap-to-read bars:** each month bar is now a button; tapping it shows that month's exact amount in a reading line above the chart ("Jan · $1,450"), outlines the selected bar, and bolds its month label below. Defaults to the most recent covered month so a number is visible without any tap, and re-anchors to the newest month whenever the scope switches (so it never shows a stale reading from the previous category).

**Verified:** 4 new unit tests for `niceAxisMax` (204 total, all pass) — ladder rounding, the "never clips" invariant across a spread of values, and the zero/negative edge case. `npm run build` + `tsc --noEmit` clean. Headless-Chromium E2E on demo data: default reading line shows the latest month; tapping the first bar and then the last bar both update the reading correctly (round trip); the three $ axis ticks render as clean whole/compact numbers with no stray ".00"; switching to a real sub-$100/month category confirmed the low-value axis path is also decimal-free ("$50 / $25 / $0"). Bumped to **v1.10.1**.


---

## 83. Demo dataset overhaul — realistic moderate-saver profile that showcases every graph

> Look at the demo data set and evaluate if it is representative to a realistic spending and income. Ask me questions and think of the improvements to be made for a good demonstration of the app's features and graphs.

**Result:** evaluated the generator (`src/lib/demoData.ts`) against every graph — with a code-mapping pass confirming each finding — then rewrote it. The old dataset was technically clean but *statistically stationary* and *too rosy*, which quietly under-sold the app: the savings-rate stat only ever showed its green branch, the wealth line was a near-straight ramp with no dips, category MoM/YoY deltas were ~0%/"—" (no trend), the income Labels donut had a single slice (only 1 income tag), the calendar heatmap was washed out by the Rent-on-the-1st outlier, most budgets sat safely under-limit, and **notes were empty on every transaction**. Savings sat at ~46% with salary randomly jittering ±$400/month.

Confirmed the direction with the user (persona = **moderate saver ~25%**; enrichments = all four; **leave the Recurring screen empty** — `demoMode.ts` untouched), then rewrote `buildDemoDataset` keeping the fixed-seed determinism and all existing test invariants:

- **Income events:** fixed salary ($4,800 → **raise** to $5,200 at the one-year mark), a **December year-end bonus** (tagged `bonus`), plus freelance/dividend/refund income — replacing the old ±$400 paycheck jitter. Gives the income line a real step and the income Labels donut four slices.
- **Seasonality:** summer/winter utility swings, summer + one December travel trip, a December gifts/shopping/dining bump, a January gym spike.
- **Big August vacation** (three legs, hotel booked in a foreign currency) sized to push August **net-negative** — so the wealth line dips and the savings-rate stat can go red.
- **Lifestyle creep** (~+8%/yr) on Dining/Groceries/Subscriptions/Coffee so category YoY deltas and the budget-form "trend vs prior 3 mo" show real movement.
- **Notes** on ~60% of transactions (per-category pools) and a **balanced tag set** across both flows (`date-night`, `work-lunch`, `vacation`, `holidays`, `subscription`, `health`, `family`; `side-hustle`, `bonus`, `dividend`, `refund`).
- **Budgets re-tuned** against measured spend for a genuine over/under mix: Entertainment always under, Coffee/Transport/Groceries/Dining hover and flip, Shopping chronically over; overall $4,200.

Also fixed a latent rounding bug surfaced by the new tests: `add()` now derives `baseAmount` from the already-rounded `amount`, so `baseAmount === round2(amount × baseRate)` holds exactly.

**Verified:** measured the actual generated data and tuned budgets/probabilities empirically — overall savings rate lands at **0.280**. 7 new unit tests (211 total, all pass): moderate-saver savings band [0.18–0.32], ≥1 net-negative month, notes on >30% of rows, ≥4 expense + ≥3 income tags, an upward Dining trend (last-6-months > first-6), a budget over/under mix, and the locked-rate foreign legs. `npm run build` clean. Headless-Chromium drove Demo Mode across every screen: Overview (28% savings, textured wealth line with the raise step), Labels (four income slices — previously one), Categories (Dining detail expands with deltas), Calendar (populated Year grid), Budgets (Dining near-limit, Groceries detail with a real red/blue 12-month history + tight YTD pace), Activity (rows showing notes). Zero console errors. Bumped to **v1.11.0**. (Noted but left out of scope: the heatmap's Rent-outlier washout is a component-level color-scale concern — a sqrt/percentile ramp in `CalendarHeatmap.tsx` — not a demo-data fix.)


---

## 84. Calendar heatmap: robust percentile colour scale (readable everyday gradation)

> [heatmap] What do you mean want the heat map really pop? … Make the change

**Result:** the calendar heatmap shaded each day against the single **biggest** spending day in view. With rent (~$1,450 on the 1st) and vacation days ($700–2,800) dwarfing everyday spend (coffee $5, groceries $100), the scale stretched so high that ordinary days all collapsed into the same faint shade — you could see *that* a day had spend, but not tell a light day from a moderately heavy one.

Replaced the absolute-max reference with a **robust percentile ceiling**. New pure helper `heatCeiling(dailyExpenses)` in `compute.ts` returns the ~92nd percentile of non-zero daily expense (falling back to the max when there are too few days for a stable percentile). `CalendarHeatmap` now scales each cell as `min(1, dayExpense / ceiling)`, so the top ~8% of days (rent, travel) saturate while everyday spending spreads across the rest of the ramp. The shared-across-the-visible-range property is preserved (months stay comparable), and the base alpha floor was nudged 0.18 → 0.16 so the faintest days stay legible.

**Verified:** 5 new `heatCeiling` unit tests (216 total, all pass) — empty/all-zero → 0, small-sample fallback to max, the exact 92nd-percentile index on a known 1..100 array, outlier robustness (a lone 5000 among thirties doesn't set the ceiling), and zero-day exclusion. `npm run build` clean. Headless-Chromium on the demo Year grid: rendered cell alphas now span the full ramp (**0.18 → 1.00 across ~61 distinct values**) instead of clustering near the faint end; Month view shows clear light/medium/heavy gradation with white day-numbers on the darkest cells. Bumped to **v1.11.1**. (This is the component-level follow-up flagged as out-of-scope in #83; the underlying complaint was outlier washout, now fixed at the colour-mapping layer rather than in the data.)


---

## 85. Feature-showcase website (Claude Artifact)

> Make a website about this app's features, with screenshots and user guides. Ask me lots of questions to ensure you understand my needs.

**Result:** asked about purpose/audience, visual style, feature coverage, and delivery format before building. Chosen direction: a **bold editorial feature showcase** (not a marketing landing page or plain docs), covering all four feature groups (core add/activity, insights/graphs, budgets, recurring/multi-currency/backup/PWA), delivered as a self-contained Claude Artifact with real in-app screenshots.

Captured 16 screenshots from a running headless-Chromium session against Demo Mode (banner hidden via injected CSS for clean shots; the Recurring screen — deliberately left empty by Demo Mode — was populated with injected sample rules just for that one shot so the feature reads properly), compressed to WebP and inlined as data URIs (single 624&nbsp;KB self-contained HTML file, CSP-safe, no external requests). Built a long dark editorial scroll in the app's own Ocean Punch palette — heavy display type, a mono "ledger" voice for eyebrows/stats, scroll-reveal animations — walking through Capture (3-step add flow), Analyze (Overview/Categories/Labels/Calendar), Budget (spending snapshot + YTD pace), Automate & Own Your Data (recurring, FX lock-in, backup/export), and an "Under the hood" section for the tech stack. Verified at desktop (1280px) and mobile (390px) in headless Chromium: zero horizontal overflow, zero page errors.

Published as a private Artifact (not committed to the repo — a standalone deliverable). No app code changed.

## 86. New app icon — "Ring + Trend"

> Remake the App's icon, give me a lot of options so I can pick one. Try to have the icon reflect the app's purpose, look and feel, and features.

**Result:** a multi-round icon design process, ending in a real replacement of every PWA icon asset.

**Round 1 (20 concepts):** read the app's live default theme — Ocean Punch dark (`src/index.css`'s `[data-app-theme='ocean'].dark`: ink backgrounds `#0A1317`/`#131F26`, primary cyan `#38BDF8`, spending rose `#FB7185`, income teal `#2DD4BF`, year gold `#E6B34C`) — rather than the old icon's pre-Ocean-Punch sage green. Generated 20 distinct concepts as inline SVG (rings, charts, money motifs, a monogram, calendar/quick-add concepts), each rooted in an actual feature (budget rings, the wealth line, the category donut, the calendar heatmap, the savings-rate stat), shown at home-screen size down to 26px on dark+light mock home screens. Published as an Artifact; none landed.

**Round 2 (lowercase "f." + donut):** tried a stylish single-story "f" whose period is a 4-slice category donut, plus a refined donut with the f nested inside. Caught and fixed a real SVG bug along the way: a perfectly horizontal crossbar has a zero-height bounding box, so an `objectBoundingBox` gradient painted on it vanished — merging the f into one compound path fixed every gradient variant. Still rejected ("none of these are good").

**Round 3 (donut × wealth line):** dropped the lettermark idea; combined concept "#06" (category donut) with concept "#03" (rising wealth line) — six takes on marrying "where it goes" with "where it's heading." **"C1" (Ring + Trend — the donut on the outside, the wealth line rising inside the hole) was picked**, with a note that it needed refining/alignment.

**Refinement:** rebuilt C1 parametrically around one shared center point so nothing could drift — a **complete** 4-segment donut (segments sum to 360°) with **even** gaps (was uneven before), the top gap centered at 12 o'clock, and the wealth line built from symmetric offsets so it's centered both horizontally and vertically in the hole, its endpoint dot aligned to point into the largest (cyan) slice. Four finish options (round caps / crisp butt caps / chart-forward thinner ring / cyan tile); **"R1" (round caps) approved.**

**Implementation:** generated the final mark as parametric SVG and rasterized the full PWA icon set via `sharp`, replacing every asset in `public/`: `favicon.svg` (crisp vector), `apple-touch-icon.png` (180px, **full-bleed** — no inset, since iOS applies its own rounded mask and an inset would look like a small icon floating in a border next to every other app), `pwa-192x192.png` / `pwa-512x512.png` (baked-in rounded corners, matching how the mark reads everywhere else), and `pwa-512x512-maskable.png` (512px, art scaled to 82% about center for real margin inside Android's ~66%-radius safe-crop zone on a full-bleed opaque background). Updated `vite.config.ts`'s manifest and `index.html`'s `<meta name="theme-color">` from the old Sage-Ledger `#5E7A5F`/`#F4F4EE` to Ocean Punch ink `#0A1317` for both `theme_color` and `background_color`, so the OS status bar, task-switcher tint, and PWA splash screen all match the new icon's own tile instead of flashing a mismatched color.

**Verified:** `npm run build` clean; confirmed `dist/manifest.webmanifest` carries the new colors and all three icon entries (`any` ×2 + `maskable`); `npx vitest run` (216 tests, unaffected, all pass); headless-Chromium fetch-checked every icon asset (`favicon.svg`, `apple-touch-icon.png`, `pwa-192/512/512-maskable.png`, `manifest.webmanifest`) returns 200 with the correct content-type, confirmed `<meta name="theme-color">` and the manifest's `theme_color`/`background_color` both read `#0A1317`, and screenshotted the running app to confirm nothing else regressed. Zero console errors. Bumped to **v1.12.0**.


---

## 87. Remind users their GitHub PAT is never backed up

> Does the Full Backup back up the github PAT?

> Then the app should remind the user to remember write down the personal access token because it will not be backed up, and also remind the user to re-enter the token after restoring the backup.

**Result:** confirmed directly from the code that no backup format includes the GitHub Personal Access Token — `BackupFile` (`src/lib/backup.ts`) only ever carries `settings`/`categories`/`tags`/`budgets`/`rates`/`transactions`/`recurringTransactions`; the token and repo connection live in a separate `db.githubConfig` table that `buildBackup()`/`restoreBackup()` never touch (by design — see the comment on that table in `db/db.ts`). Added two reminders so that fact doesn't surprise anyone:

1. **Save-it-now note** (`GitHubBackupScreen.tsx`) — a line directly under the Personal Access Token field, visible at the exact moment the user has the token in hand and is about to paste it in: "Save this token somewhere safe, like a password manager. It's kept only on this device and is never included in a backup — JSON, CSV, or this GitHub backup itself — so you'll need to re-enter it if you ever reconnect from a new device."

2. **Reconnect prompt after a local restore** (`DataScreen.tsx`) — since restoring a JSON backup file is the realistic "new device" scenario (a fresh install has no `githubConfig` row yet), `doRestore` now checks `useGithubConfig()` after a successful restore and, only if this device isn't already connected, opens a small follow-up sheet: "Reconnect GitHub backup? Your Personal Access Token is never included in a backup, so GitHub backup isn't connected on this device. If you use it, reconnect and re-enter your token to resume off-device backups." with "Later" (dismiss) and "Set up" (navigates to `/more/github-backup`) actions — matching the app's existing Sheet-based confirmation pattern. Scoped to only fire when relevant: restoring via "Restore from GitHub" on an already-connected device never triggers it, since that flow requires a live connection to fetch the backup in the first place (and `restoreBackup()` doesn't clear `githubConfig` either way).

Caught one real bug while verifying: the reconnect sheet and the "Backup restored" toast fired simultaneously, and since the toast renders at a higher z-index (`z-[60]` vs. the sheet's `z-50`), it visually sat on top of the sheet's text. Fixed by delaying the sheet 1800ms so it only appears once the toast (1600ms default) has cleared.

**Verified:** `npm run build` + `tsc --noEmit` clean; full suite unaffected (216 tests passing — no new unit tests needed, this is UI copy/flow, not new logic). Headless-Chromium E2E: confirmed the save-token note renders on the connect form; simulated a local-file restore (injecting a minimal valid `BackupFile` via a `DataTransfer` into the hidden file input, since no real file exists on disk) and confirmed the restored-toast shows immediately with **no** reconnect sheet yet, then the reconnect sheet appears only after the toast has fully cleared (no overlap); confirmed "Later" dismisses in place and "Set up" navigates to `/more/github-backup`. Zero console errors. Bumped to **v1.12.1**.

## 88. Feature Guide revisions + publish it as a real GitHub Pages site

> In the Feature Guide, instead of the Tag-level breakdown, do the Category breakdown with the donut screenshot and mention it can also be broken down in tag level. The Capture section's 3rd screenshot "tag, date, note" screenshots are not correct, replace it with the correct screenshot. Also have a section about how user can pick themes, move the number pad for bigger phones, customize category icon color opacity etc.

> make it in to a page I can publish on github page

**Result:** two rounds of work on the Feature Guide built in entry #85.

**Content fixes:** swapped the Analyze section's "Labels" card for a "Breakdown" card built around the top-level Categories donut (unexpanded, with per-category totals) and noted in the copy that the same view flips to a tag-level cut. Re-captured the Capture flow's 3rd screenshot — the previous one showed the amount/keypad step because the capture script screenshotted after a fixed timeout instead of waiting for the tag/date/note step to actually render; fixed by waiting for the "Add tag" button to appear before shooting. Added a new "Personalize" section (theme picker + category-icon boldness slider, and the keypad-reach setting that lets the number pad hug the left or right edge on bigger phones), with two new screenshots captured at a tall viewport and clipped to true content height (the settings screens scroll inside a nested `overflow-y-auto` div, so `fullPage` alone under-captured them).

**Publish to GitHub Pages:** wrapped the rebuilt single-file guide (still self-contained: WebP screenshots inlined as base64, no external requests) in a full HTML document — `<!doctype>`/`<head>` with title, meta description, and the app's real "Ring + Trend" favicon inlined as an SVG data URI — and committed it to `docs/index.html`, the standard GitHub Pages source folder. Updated the stale "offline-first · v1.11" topbar tag to v1.12 now that this is a committed, versioned file rather than a one-off Artifact export.

**Verified:** headless Chromium load of `docs/index.html` — correct `<title>`, favicon as inlined data URI, updated version tag, all 17 screenshots load with none broken, zero horizontal overflow at both 1280px and 390px, zero console/page errors. No app code changed (`npm run build`/`vitest` unaffected). Bumped to **v1.12.2**.

To finish publishing: in the repo's GitHub settings, go to **Settings → Pages → Source → Deploy from a branch**, pick this branch and the **`/docs`** folder, save — GitHub will publish it at `https://syncopatedsyntax.github.io/frugaltracker/` (or the equivalent path if merged to `main` first).

## 89. Real app icon in the Feature Guide + credit SyncopatedSyntax

> Change the Feature Guide's icon to the real app icon, and also mention SyncopatedSyntax developed it.

**Result:** the topbar and footer brand marks in `docs/index.html` were a CSS-drawn stand-in (a conic-gradient square with a fake highlight), not the app's actual "Ring + Trend" icon. Replaced both with `<img>` tags pointing at the exact same inlined SVG data URI already used for the page's own `<link rel="icon">`, so the brand mark and browser-tab favicon are now provably the same asset. Added a developer credit in two places: the footer's description line now reads "An offline-first personal expense tracker, built by SyncopatedSyntax," and a `<meta name="author" content="SyncopatedSyntax">` tag was added to `<head>` for anything that reads page metadata.

**Verified:** headless Chromium — both brand-mark images load with no broken images, their `src` is byte-identical to the favicon `href`, the author meta tag and footer credit text are both present, zero horizontal overflow, zero console/page errors. No app code changed. Bumped to **v1.12.3**.

## 90. Fix a white border around the Feature Guide page

> Why does the page have a white boarder? Make sure it doesn't have that

**Result:** `docs/index.html`'s content was originally built as a Claude Artifact *fragment*, and the Artifact tool supplies its own baseline CSS reset (stripping the browser's default `body` margin) when it wraps a fragment for display. Once the fragment was turned into a fully standalone document (entry #88), nothing in the page's own CSS reset that default — so browsers fell back to the UA-stylesheet default of an 8px `body` margin with no background color, which shows as a white ring around the dark page (the actual content, a `.ft`-classed div, only ever filled its own box, never `<body>` itself). Added the missing reset: `html, body { margin: 0; padding: 0; min-height: 100%; background: var(--bg); }`.

**Verified:** headless Chromium — computed `margin` on both `<html>` and `<body>` is `0px` on every side, computed `background-color` on both is `rgb(7, 9, 11)` (the page's `--bg` token, not browser-default transparent/white), pixel-checked the very corner of a screenshot to confirm solid dark with no white sliver, and re-ran the full prior regression suite (real icon, favicon match, author credit, footer credit, zero overflow, zero console errors) — all still pass. No app code changed. Bumped to **v1.12.4**.

## 91. Fix Ocean Punch's category color palette (was a rainbow, not "ocean")

> In the app's demo mode, the categories are not using ocean punch's color scheme, change that to use ocean punch's color scheme for demo.

**Result:** traced it to the actual root cause rather than a demo-only patch: Demo Mode already colors its categories via `categoryPalette(settings.appTheme)` (`src/lib/demoData.ts`), and the default theme is already `'ocean'` (`src/db/seed.ts`) — but `CATEGORY_PALETTES.ocean` in `src/lib/palette.ts` was a mismatched leftover, dominated by orange/gold/brown/purple/red with barely any actual blue or teal, contradicting its own documented blurb ("Cool blues and teals, with a punchy warm rose reserved for spending"). That array feeds every Ocean Punch category color, not just demo — the category form's color picker, the "recolor categories" action in Appearance, Spendee import, and Insights' label colors all read from the same table — so fixing it there fixes demo mode along with everything else, rather than special-casing Demo Mode with its own palette.

Rewrote `CATEGORY_PALETTES.ocean` as an actual ocean-family set: 18 colors spanning sky/cyan/teal/sea-green/blue/indigo/violet/purple (pulling in the theme's own primary `#38BDF8`, income teal `#2DD4BF`, and net-line purple `#C084FC` as anchor hues), plus the app icon's gold accent `#E6B34C` and one neutral slate for contrast — 18 to match Sage Ledger's full-coverage count so demo's 18 categories each get a distinct color with no repeats. Dropped every orange/red/brown/mauve entry, since those belong to other themes or clash with Ocean Punch's rose-for-expense semantic.

**Verified:** `palette.test.ts` (dynamic checks — no palette's colors are hardcoded in tests, so this needed no test changes) and the full suite both green (216 tests); `npm run build` clean. Headless-Chromium E2E against a local preview build: enabled Demo Mode, read all 18 category colors straight out of IndexedDB and confirmed every one matches the new ocean set exactly; screenshotted Insights → Categories (donut + list) and confirmed it now reads as a cohesive blue/teal/cyan/purple family with a single gold accent, instead of the old rainbow. Zero console errors. Bumped to **v1.12.5**.

## 92. Revert the v1.12.5 Ocean Punch category-palette change

> Revert the changes of palettes in the v1.12.5, I didn't want to change those colors to the Ocean Punch look.

**Result:** entry #91's follow-up dug into why the fix "didn't take" and confirmed the real cause was stale demo data, not a broken fix — but on reflection the user didn't actually want `CATEGORY_PALETTES.ocean` (`src/lib/palette.ts`) recolored to a blue/teal/cyan/purple set in the first place. Reverted that array back to its exact pre-#91 contents (orange/gold/ocean-blue/brown/purple/red/violet/indigo/emerald/cyan/teal/lime) — a clean, byte-for-byte revert confirmed against `git show` of the commit before #91's change. Left the rest of #91's investigation and #90's white-border fix as they were; only the color array itself was rolled back.

**Verified:** full suite green (216 tests, no test changes needed since none pin ocean's hex values) and `npm run build` clean. Bumped to **v1.12.6**.

## 93. Insights → Labels: fix the donut math, add an Untagged slice and a category filter

> I want to build stateful diffie... [Labels view work] — can we add a category filter to the labels view? Plus any other improvements you'd suggest.
>
> Follow-ups: *"Add in the category filter. Add the 'untagged' label to the donut ring and the list. The total should still be the real total and not just the tagged total. Explain to me how you will fix the double counting before fixing it."* → chose **% of all spend + Untagged slice**, then after a worked example chose **full totals in the list, split values in the donut**, and **Untagged tappable**.

**Result:** `BreakdownView` is shared by the Categories and Labels views and was handed `total={flowTotal}`. That's right for categories (one per transaction) but wrong twice for labels, since tags are optional *and* multi-valued. All-time demo data: $103,556 of expenses with only $21,036 tagged, so the expense ring sat ~78% empty and the income ring ~92%; and `labelBreakdown` added the **full** `baseAmount` once per tag, so the drawn slices came to $22,390 against $21,036 actually tagged — a $1,354 overshoot from just two demo generators (`demoData.ts:247` `['holidays','family']` and `:272` `['vacation','holidays']`).

Explained the double counting before changing it, including the correction that *primary-tag-wins also sums to 100%* — so the real choice was about how a shared transaction's money is distributed, not about fixing the total. Rejected primary-tag-wins because a tag's total would depend on invisible tag array order.

- **`compute.ts`** — `Slice` gains `share` alongside `value`: `value` counts a transaction whole under each of its tags (matching the transactions list), `share` splits it evenly across them. Shares plus the untagged slice reconcile to exactly `sumFlow(txs, flow)`; `categoryBreakdown` sets `share === value`. `labelBreakdown` now emits a pinned-last `Untagged` slice (`UNTAGGED_KEY`, neutral `#64748b`, omitted when zero) and takes an optional `categoryId`. Tags rank by `share`, not `value`, so the ring stays monotonic — visible in real data, where `#health` ($2,146) outranks `#family` ($2,285).
- **`InsightsScreen.tsx`** — new `labelCategory` state and a horizontally scrolling single-select chip row (mirroring `FilterSheet`'s chip styling) built from the already-computed `catSlices`. `labelTotal` moves the denominator with the filter, so a filtered ring still fills. Donut draws `share`; rows show `value` with percentages from `share`; a caption explains the discrepancy only when something actually overlaps. Filter self-clears if its category leaves the period. `maxVal` now takes the max rather than `slices[0]`, and the meta column widened to `w-20 whitespace-nowrap` so "901 tx · 80%" no longer wraps.
- **Untagged drill-through** — `Filters` gains `untagged`, `filterTransactions` honours it, `activeFilterCount` folds it into the tag group, `FilterSheet` gets a mutually-exclusive "Untagged" chip, and `?untagged=1` is parsed in `TransactionsScreen`.

**Verified:** 231 tests green (new `labelBreakdown` cases for splitting, reconciliation, whole counts, pinning/omission, share-ranking and category narrowing; new `filters.test.ts` for `untagged`), `npm run build` clean. Headless Chromium at 402×874 against a preview build in Demo Mode: expense ring centre reads the real $103.6K with an 80% grey Untagged arc, **row percentages sum to exactly 100%** and drawn arc fractions to 95.2% (the remainder being the donut's inter-slice gaps); `#family`'s row shows −$2,284.75 and drilling in lists 20 transactions summing to exactly $2,284.75, 2 of them shared with `#holidays`; the Travel filter refills the ring to $10.5K at 96%/4%; Untagged drills into 60 rows with **zero** carrying a tag, filter badge 3, and the sheet's Untagged chip active; Categories view unchanged with no chip row. Checked in dark and light. Bumped to **v1.13.0**.

## 94. Labels filter: two chips + a floating category picker

> In the Insight's Labels, it should show "All categories" and "Choose a category" as options, and when user tap "choose a category", a floating window should appears and shows the categories donuts and list, same as the Categories screen, and user tap on the categories donut slice or the list to apply the filter.

**Result:** replaced #93's horizontally scrolling chip row (one chip per category) with exactly two centred chips — **All categories** and **Choose a category** — where the second opens a floating sheet reproducing the Categories screen, and tapping either a donut slice or a list row applies the filter and closes.

To make "same as the Categories screen" true by construction rather than by copied markup, extracted the breakdown row into **`src/features/insights/SliceRow.tsx`** (icon chip, name, amount, share bar, count/percentage, chevron) and had both `BreakdownView` and the new **`src/features/insights/CategoryPickerSheet.tsx`** render it — so the two can't drift. The picker reuses `DonutChart` and the app's existing `Sheet`, and takes its denominator from a new `categoryTotal` prop (the flow total across all categories), since `BreakdownView`'s own `total` has already narrowed to the filtered category and would misreport every share inside the picker.

One refinement beyond the literal spec: once a category is picked the second chip *names* it (icon + name, e.g. "✈️ Travel") instead of still reading "Choose a category" — otherwise the active filter is invisible, since the only other cue is a changed donut total. Tapping the chip always reopens the picker; tapping the already-selected slice or row clears back to all categories, matching the All categories chip. Chip labels truncate, as category names are free-form user text.

**Verified:** 231 tests green, `npm run build` clean. Headless Chromium at 402×874 in Demo Mode: chips read `All categories` (active) + `Choose a category`; the sheet opens titled "Filter by category" with a $103.6K donut and all 13 category rows matching the Categories screen; picking **Travel from the list** closes the sheet, sets the chip to "✈️ Travel" and narrows the Labels ring to $10.5K (#vacation 96% / #holidays 4%); **All categories** restores $103.6K; picking **Rent by tapping a donut slice** narrows to $37.7K showing Untagged at 100% (Rent carries no tags); reopening highlights exactly the picked row (exact class-token match, not substring) with exactly one undimmed slice; tapping it again clears the filter. Zero console errors. Bumped to **v1.14.0**.

## 95. Fix the recent-tag highlight sticking to a different chip after tapping

> In the input screen, when adding tag, if the user tapped on any recent tag starting from the 2nd line, after the tag is added, the tag outline highlight remains on another tag that was one line above. It is confusing, after tapping, there should be no outline highlights.

**Result:** reproduced it exactly in headless Chromium before changing anything — tapping `#vacation` (first chip on line 2 of the Add screen's recent-tag grid) left `#work-lunch` on line 1 rendering `border-color: rgb(56, 189, 248)` (the accent) while all nine other chips kept the default `rgb(39, 64, 72)`.

The mechanism: the recent-tag chips in `TagInput`'s `fill` mode (`src/components/TagInput.tsx:95`) carry `hover:border-primary hover:text-primary`. Tapping a chip adds the tag, which (a) removes that chip from `unused` and (b) makes the selected-tags row above appear for the first time, pushing the grid down a line — so the chips reflow while the finger has not moved. Touch browsers emulate `:hover` by leaving it applied to whatever sits under the last tap point, so the highlight lands on whichever chip reflowed into that spot: the one that had been a line above.

Fixed at the root by enabling Tailwind's **`future.hoverOnlyWhenSupported`** in `tailwind.config.js`, which compiles every `hover:` utility to `@media (hover: hover) and (pointer: fine)`. On a touch device those rules never match, so no hover styling can be left behind — anywhere in the app, not just here. Press feedback is unaffected: the chips already use `active:scale-95`, which is not sticky.

**Verified:** rebuilt and confirmed the generated CSS now emits `@media (hover: hover) and (pointer: fine){.hover\:border-primary:hover{…}}`. Then drove the real Add screen (Demo Mode, 11 recent tags wrapping to 4 lines) in two contexts, tapping the first chip on line 2 and leaving the pointer in place: **touch emulation** reports `(hover: none)`, shows no accent border while pressing and **none after the tap** — bug gone; **desktop mouse** still reports `(hover: hover) and (pointer: fine)` and hover still works normally, so the styling is not dead where it belongs. Bumped to **v1.14.1**.

**Known-failing test, pre-existing and unrelated:** `demoData.test.ts > has an upward spend trend — Dining Out grows across the span` fails on the current date. Confirmed it fails on a clean tree (`git stash`) with this change reverted, so it is not caused by anything here. Measured: `first6` = 2694 vs `last6` = 2305 (2553 if the partial current month is excluded), so it is not merely a partial-month artifact — the lifestyle-creep lift genuinely is not present in the current 26-month window (Jul 2026 landed at 177, an unusually low month). Left alone rather than loosened, since it points at either the generator's creep model or an over-tight assertion and deserves its own change.

## 96. Raise the demo data's lifestyle-creep rate so the trend is real

> raise the creep rate

**Result:** `buildDemoDataset` multiplied its day-to-day categories (Dining Out, Groceries, Coffee, Subscriptions) by `Math.pow(1.08, me / 12)` — ~+8%/yr. That signal is smaller than the generator's own randomness: Dining Out is drawn from `range(18, 85)` on a `chance(0.24)` daily roll, which swings ~14% month to month on a 6-month scale, while +8%/yr works out to only ~+13% between the midpoints of the first and last six months. Signal ≈ noise, so the "upward spend trend" was a coin flip that depended on the calendar — the demo window is anchored to `startOfMonth(today - 25 months)` … `today`, so it slides every day.

Rather than guess a new number, swept candidate rates against **every** constraint the demo-data tests encode (trend, savings-rate band, a net-negative month, budget mix), evaluated at 366 simulated run dates spanning three years at 3-day resolution:

| creep | trend passes | overall savings rate |
| --- | --- | --- |
| 1.08 (before) | **207 / 366** | 0.254–0.334 ✗ breaches the 0.32 cap |
| 1.32 | 364 / 366 | 0.202–0.287 ✓ |
| **1.35 (chosen)** | **366 / 366** | 0.195–0.281 ✓ |

Raised it to `Math.pow(1.35, me / 12)` (~+35%/yr, ~+90% across the 26-month span) and rewrote the comment to record *why* it is deliberately steeper than real-life creep. This fixed two date-dependent failures at once: the trend assertion (previously failing at today's date, and on ~43% of dates) and the savings-rate ceiling, which the old rate breached at 0.334 on some dates.

**Verified:** full suite green — 231/231, including `has an upward spend trend — Dining Out grows across the span`, which was the red test reported in entry #95. `npm run build` clean. In the running app (Demo Mode, headless Chromium 402×874): Insights → Categories → Dining Out now reports **+55% vs last month and +17% year-over-year** instead of ~0%; Overview still reads as a moderate saver at **23%** ($143,546.50 income vs $110,001.49 expenses) with the wealth line keeping its upward shape and summer drawdown.

**Still date-fragile, pre-existing and untouched:** the budget-mix assertion (`some months over limit, at least one category always under`) fails on some run dates — e.g. a simulated 2026-12-09 — at both the old and new creep rates, so it is independent of this change. It wants the same treatment the trend test really deserves: pin the clock with `vi.setSystemTime()` so these assertions test the generator rather than the calendar.

## 97. Pin the clock in the demo-data tests

> yes, pin the clock in those tests

**Result:** `demoData.test.ts` asserts *shape* properties of the generated sample data — a moderate savings rate, a visible upward trend, a mix of over/under budgets — but the dataset is generated relative to `today` (`startOfMonth(today − 25 months)` … `today`), so the whole 26-month window slid forward daily and took those buckets with it. Added a `beforeEach`/`afterEach` pair pinning the clock with `vi.useFakeTimers({ toFake: ['Date'] })` + `vi.setSystemTime(PINNED_NOW)` for the whole describe block, so every run evaluates one fixed window. Only `Date` is faked; real timers are left alone.

**Choosing the date turned out to be the substantive part.** The obvious choice — near the real current date — was actively harmful: pinning to `2026-09-15` made all 16 tests pass *even with the creep rate reverted to the old, broken +8%/yr*. A pinned clock can silently neuter an assertion by freezing it on a day where the regression happens to pass, which would have locked in a permanently green but meaningless trend test. Caught it by explicitly re-running the suite against the old generator rather than assuming the pin was harmless.

Searched the full date space instead for days that **discriminate**: old creep fails, new creep passes with margin, and every other assertion holds. 36 qualified; picked **`2026-07-06`**, where the pre-fix +8%/yr creep fails the trend check (`last6/first6` = 0.92) while the current +35%/yr clears it at 1.32, savings sits mid-band at 0.234, there are 3 net-negative months and 7 foreign-currency transactions, and — being six days into the month — the partial-month path stays properly exercised. The comment in the test records this reasoning so the date is not "cleaned up" later.

**Verified:** full suite green, 231/231. Then deliberately broke the generator twice to confirm the pinned assertions still bite: reverting creep to `1.08` fails the trend test (`expected 2606.47 to be greater than 2845.23`), and setting it to `3.0` fails the savings band (`expected -0.2296 to be greater than 0.18`). Restored and re-ran — 231/231. Test-only change; `demoData.ts` untouched. Bumped to **v1.15.1**.

**Not pinned, deliberately:** `period.test.ts`, `recurring.test.ts` and `githubBackup.test.ts` also read the wall clock, but only through relative helpers (`daysAgo(n)`, `todayISO()`, `Date.now() - 25h`) whose assertions are self-consistent on any day, so they carry none of this fragility.

## 98. Demo data: biweekly paycheck instead of a monthly deposit

> The demo data's paycheck should be bi-weekly instead of monthly

**Result:** replaced the single `day === 1` salary deposit with a biweekly one — every 14 days, anchored so each payday lands on a **Friday** (`payAnchor` = distance from the span's first day to the first Friday; a counted `dayIndex` drives the cadence rather than a timestamp difference, so DST can't drift it). The amount is a twelfth of the annual figure spread over 26 rather than 12, keeping annual pay unchanged: **$2,215.38** before the one-year raise and **$2,400.00** after. `monthlySalary` is retained as the underlying figure because rent-to-pay ratio and the year-end bonus are both easier to reason about monthly. Rent stays monthly on the 1st; the note changed from "Monthly paycheck" to "Paycheck".

**This broke a documented demo invariant, which took two further changes to restore.** Biweekly pay means a couple of months a year carry *three* deposits, and a 3-paycheck August out-earned the big vacation — leaving the demo with **no net-negative month at all** on ~3% of run dates, costing it the red savings-rate state and the wealth-line dip it exists to show. Measured the worst case at **+$1,563 surplus** for a 3-paycheck August, then:

- **Grew the August vacation** to clear a 3-paycheck month, not an average one: flights `700–1000` → `1500–2000`, hotel `1100–1500` → `2000–2500` (foreign, locked rate), activities `300–600` → `700–1200`. August now runs in deficit on every sampled date, by **$860 even in the worst case**.
- **Raised the year-end bonus** from `0.5x` to `1.5x` a month's pay, because the extra vacation spend alone dropped the savings floor to 0.173 — under the 0.18 guardrail on 4 dates. Swept multipliers to pick it: 1.2x barely clears the floor, 1.5x gives a balanced 0.200–0.300 band with ~0.02 margin at both ends. December stays positive, as intended.

Both follow-ons are recorded in comments next to the values, since the magnitudes only make sense against a 3-paycheck month.

**Verified:** full suite green (231/231), `npm run build` clean, `tsc` clean. Swept 304 run dates over 2.5 years: **paydays are strictly 14 days apart and always Friday**, net-negative months 304/304 (minimum 2 per dataset), savings rate 304/304 inside the band at 0.200–0.300, spend trend 304/304, worst-case August surplus −$860. In the running app, Activity → income shows **Fri 5 Jun → 19 Jun → 3 Jul → 17 Jul → 31 Jul** at $2,400.00 each, and the monthly paycheck distribution is 21 months with two, 4 months with three. Bumped to **v1.16.0**.

## 99. Add screen: surface the tags you actually use for the chosen category

> For the tags in the input screen, once the user chose the category, arrange the most recently used tags in that category to be showing first, and make those tags in a different color background to distinguish them from the tags that hasn't been used recently in that category.
>
> Answers: promote tags **from that category's last N transactions**, highlight **all that qualify** (no cap), tinted with **the category's own colour**.

**Result:** picking a category now reorders the recent-tag grid so the tags that category is actually given come first, tinted with that category's colour, ahead of the rest of the tag vocabulary.

Tags only record *global* usage (`Tag.usageCount` / `Tag.lastUsedAt`) with nothing per category, so "recently used in this category" has to be read back off the transactions. Added **`useRecentCategoryTags(categoryId, limit = 30)`** to `src/hooks/index.ts`: it queries via the existing `categoryId` index (one category's rows, not the whole table), sorts by the shared `sortByRecency`, takes the most recent 30 transactions and collects their tags in order of first appearance — which is exactly most-recently-used-first — de-duped case-insensitively. The window bounds the work no matter how long the history gets.

`AddScreen` puts those first and appends every other tag in the existing global-recency order, so nothing disappears. `TagInput` gained two props — `highlighted` (a lowercased `Set`) and `highlightBg` — applied to both suggestion lists, so the step-3 grid *and* the "Add tag" sheet behave the same. The tint is `category.color + alphaHex(settings.categoryIconAlpha)`, the same idiom already used for icon chips on six screens, so it inherits the user's icon-alpha setting and gives each category its own hue; highlighted chips also drop the muted text and border for full-contrast text on the fill.

**Verified:** 231/231 tests, `tsc` and build clean. Drove Demo Mode in headless Chromium (402×874), reading each chip's computed background: **Dining Out** promotes `#work-lunch`, `#date-night` tinted `rgba(202,138,4,.25)` (its gold); **Travel** promotes `#vacation`, `#holidays` tinted `rgba(13,148,136,.25)` (its teal) — so the highlight really does track the chosen category; **Groceries**, which demo data never tags, promotes nothing and renders the full list plain. In all three the tinted chips come strictly before the plain ones. Bumped to **v1.17.0**.

## 100. Explain the Add screen's budget rings in a dismissible tooltip

> The "Add" screen's vs budget circles on top is always a little confusing to me, add a pop up tool tip to explain what is it comparing to and the math. Also include a X button to close the tool tip when done.

**Result:** the rings showed a bare percentage against a target that was never spelled out anywhere, so a reading like "478%" looked alarming without the context that it is measured against a *prorated slice* of a month rather than a whole one. Added an ⓘ button to the panel header (both the expense and income variants) opening a dismissible explainer built on the existing `Sheet`, which already carries an X, a backdrop click and Escape.

New `src/features/add/BudgetInfoSheet.tsx`. The content is generated from the panel's actual state rather than being generic boilerplate, so it explains *your* numbers:

- **Expense, budgeted** — names the category and substitutes the real monthly budget into all three formulas: Week = `budget × (days into this week ÷ days in this month)`, Month = `budget × (today's date ÷ days in this month)`, Year = `budget × (whole months finished this year + today's date ÷ days in this month)` — matching `prorateMonthly` exactly, including the detail that the weekly target is denominated in *days of this month*, which is the single most confusing part of the panel.
- **Expense, unbudgeted** — explains the `rollingMonthlyAverage` fallback instead: the 12 *complete* months it averages, why the current month is excluded, and that the window shrinks to available history.
- **Expense, neither** — explains why the rings read as dashes and what to do about it.
- **Income** — a different comparison entirely (`sameRangeLastYear`), so it gets its own copy: both ends of the range shift back a year preserving day-of-month, ≥100% turns green because more is the good outcome here, and a dash means no income in that stretch last year.

Each variant also covers the 80%/100% amber-and-red thresholds and the fact that the ring caps at one lap while the centre number keeps counting — the other thing that made a large percentage look like a rendering bug. Added `InfoIcon` to `icons.tsx`.

**Verified:** 231/231 tests, `tsc` and build clean. Drove Demo Mode in headless Chromium (402×874) through all four variants, asserting on the rendered sheet text: **All categories** opens and the X closes it; **Dining Out** (budgeted) shows "Your budget for Dining Out: $450.00" and no fallback wording; **Travel** (unbudgeted) shows the "No budget is set" / "12 complete months" wording instead; **Income** shows the last-year comparison and none of the budget wording. Backdrop click also dismisses. Screenshotted each. Bumped to **v1.18.0**.

## 101. Per-ring explainer cards, and make the budget badge navigate

> I don't mean to use one card to explain everything, what I mean is when the user is tapping on each circle or the number below, a card specific to that circle and number will pop up and explain how the numbers are calculated, and what the budget is. Also if the user is tapping the "budget" on the top of the card, go to the budget screen.
>
> Answers: badge → the **budgets overview list**; "Avg · 12mo" also goes there while income's "vs last year" stays inert; card appears as a **compact card under the rings**; keep the ⓘ button for now.

**Result:** each ring is now its own tappable target — circle, label and the figure underneath are one button — opening a compact card directly beneath the rings, so the ring being explained stays visible above it. Tapping the same ring again closes it, as does the card's X.

The card shows that ring's own arithmetic with its real numbers substituted, not a prose formula. To guarantee the displayed sum can never drift from the sum actually performed, pulled the elapsed-time pieces out of `prorateMonthly` into a new exported **`prorationParts(now, firstDayOfWeek)`** in `src/lib/budgetMath.ts`; `prorateMonthly` now consumes it, so both read from one source. Verified behaviour is unchanged (all 167 lib tests still pass).

New `src/features/add/BudgetRingCard.tsx`:
- **Expense** — spent (with the date it counts from), the target, then the substituted sum: `$450.00 × 5 of 31 days = $72.58`, `$450.00 × 2 of 31 days = $29.03`, `$450.00 × (9 months + 2 of 31 days) = $4,079.03`. Then `spent ÷ target = N%`, and a footer naming the monthly figure that links through to the budgets list. The Week card additionally explains why it is counted in *days of this month* rather than as a quarter of one — the panel's least obvious detail.
- **Unbudgeted** — the same card, but the footer explains the 12-complete-month rolling average standing in for a budget, with a "View budgets" link.
- **Neither budget nor history** — explains why the ring reads as a dash and offers "Set a budget", rather than leaving the tap a dead end.
- **Income** — earned so far vs the same stretch last year (both ranges spelled out), the division, and why ≥100% is green here. When last year is empty it says so instead of showing a ratio.

The "BUDGET" / "Avg · 12mo" badge became a button routing to `/more/budgets`. Income's "vs last year" stays a plain label, as there is no budget behind it.

**Verified:** 231/231 tests, `tsc` and build clean. Drove Demo Mode in headless Chromium (402×874): all three Dining Out cards reconcile exactly against the rings on screen — 200%, 142% and 148% match `$145.48 ÷ $72.58`, `$41.31 ÷ $29.03` and `$6,018.27 ÷ $4,079.03` — tapping the same ring closes it, the X closes it, the badge lands on `/more/budgets`, Travel (unbudgeted) shows the `$616.86 a month` average wording, and income's year card shows `$50,386.10 ÷ $46,022.84 = 109%` against `1 Jan – 2 Oct` last year with its badge inert. Also corrected a claim in the copy that was false on the Year card (spending can exceed a full year's allowance, so the text no longer asserts otherwise). Bumped to **v1.19.0**.

## 102. Float the ring cards instead of letting them push the keypad down

> The current cards for the circle squeeze the number pad, the cards should be floating on top and should not squeeze anything.

**Result:** the card was rendered in normal flow inside the panel, so opening one grew the panel and pushed the amount row, keypad and Next button down the screen. Took it out of the flow: the rings and the card now share a `relative` wrapper, and the card is `absolute inset-x-0 top-full`, so it hangs below the rings and overlays whatever is beneath without occupying any layout space.

To make sure it paints *above* the content it now covers, the panel root became `relative z-20`, giving it a stacking context that sits above the statically-positioned amount row and step track below it. The card also gained a border and `shadow-xl` so it reads as a floating layer rather than a flat block sitting on the keypad.

With no backdrop, a tap on the keypad underneath would otherwise leave the card hanging around. Added `useDismissOnOutside`, a passive `pointerdown` listener that closes the card when a tap lands outside the rings — deliberately not a backdrop, so that tap still reaches the key it hit instead of being swallowed by a dismiss layer.

**Verified:** 231/231 tests, `tsc` and build clean. Measured the real layout in headless Chromium (402×874) with the keypad on screen, before and after opening a card: panel height identical at 238px, the keypad did not move, and the card spans 276–561px — well past the panel's 283px bottom edge, so it genuinely overlays. `elementFromPoint` at the card's lower edge returns a node inside the card, confirming it paints on top rather than behind. Tapping a keypad key dismisses the card *and* registers on the key. Bumped to **v1.19.1**.

## 103. Savings tab: a savings target and whether you're on track

> I want to review the budget I set on frugal tracker, I want to be able to set the target savings rate and be able to review if I am on track.
>
> (Planned with mockups first, then:) Build it directly in production version

**Result:** new **Savings** segment in Insights (between Labels and Calendar), with only Month and Year periods. Pure math lives in new `src/features/insights/savings.ts`; savings rate = (income − expenses) ÷ income over logged take-home pay and every expense.

- **Year** — rate saved so far, *left to spend this year* and still finish at the target (year-to-date income plus the average month over the days left, minus spending so far and the yearly bills still expected from last year), the trailing 12 months with the dollar gap to the target and roughly per month, the yearly-bills card (monthly set-aside, total, a by-month strip, the next bill due, and a warning for any bill kind paid last year but not logged this year), busier months over a usual month, and big one-off buys.
- **Month** — left for everyday spending this month against a limit built from the year before the month (average income × (1 − target), minus a twelfth of the year's bills when spreading is on), pace by day, take-home so far, the bills due or paid this month (not counted against it), last year's same-month overrun, and one-offs.
- **Yearly bills** are expenses tagged `#tax`, `#propertytax` or `#insurance` (editable in the Yearly bills sheet), grouped by category + tag so home and car insurance stay apart. The sheet lists each with its months, total and Paid / Coming up / Not logged.
- **Target sheet** — 15/20/25/30% or Other (exact %), preview of the monthly spending cap, the spread toggle and the one-off threshold (default $500); Remove target clears it.

New settings `savingsTarget`, `spreadYearlyBills`, `yearlyBillTags`, `oneOffMin` (no schema bump). `getSettings` now merges over `DEFAULT_SETTINGS` so fields added later read as defaults on old databases and restored backups. `changeBaseCurrency` rescales `oneOffMin`. `PeriodBar` gained an `only` prop. The trailing year uses `shiftYears` (keeps the day) rather than `addYears` (snaps to the 1st).

**Verified:** 14 new tests in `savings.test.ts`; 245/245 tests, `tsc` and build clean. Checked the numbers against a real backup by hand (year rate, left for the year, trailing gap, set-aside, December's limit and bills list). Bumped to **v1.20.0**.

## 104. Savings tab: leave regular spending out of one-offs, and explain an empty bills card

> (Follow-up while checking the Savings tab on the live app with demo data.)

**Result:** on the demo dataset, monthly rent showed up as a "big one-off buy". `oneOffs` now leaves out spending that repeats: the same category and note at the one-off size in three or more months of the year before (rent, a car payment). With no tagged yearly bills, the Year view's bills card now says which tags count instead of showing $0 and an empty strip, and the Month view's set-aside tile says no bills are tagged.

**Verified:** new test for the repeat rule; 246/246 tests, `tsc` and build clean. Checked the Savings tab on the live app in a 500px-wide browser with demo data: five segments fit on one row, Month/Year only, target sheet with Other %, Year and Month views. Bumped to **v1.20.1**.

## 104. Vancouver spending comparison, adjusted for household profile

> Compare my spending against the average in Vancouver, but consider my profile such as demographic, income level, house ownership, household number, etc.
>
> Answers: analysis **and** a layout mock together; numbers to come from the GitHub backup repo; adjust for household size & composition, income, tenure, age, area of living, and "wealth comfort level".

**Result:** built the benchmark engine and a screen to see it. The analysis against the user's own numbers is **not** done — attaching the backup repo was blocked, so no real spending data was reachable from this session; the screen currently runs on Demo Mode data.

**Finding that shaped the whole design:** there is no current Statistics Canada table of average household spending for Vancouver. The Survey of Household Spending publishes Canada/regions/provinces (11-10-0222-01) and publishes its profile cuts in *separate* tables, mostly Canada-level. (11-10-0230-01 does carry Vancouver, but it is the archived Market Basket Measure — poverty thresholds ending 2016, not spending.) A Vancouver figure therefore has to be constructed, and `src/lib/benchmarkData.ts` documents each step: **BC 2023 baseline × profile factor × optional big-city uplift × Vancouver/BC CPI to 2026-11**. All figures were generated programmatically from the StatCan tables, never transcribed.

**A flaw caught by sanity-checking rather than shipped:** multiplying the profile factors together put shelter at **$7,756/month** for a 40-54 couple with children owning with a mortgage in the top-ish quintile. Those cuts are *marginal* ratios over heavily overlapping populations, so the product counts the same effect four times. The screen therefore applies **one lens at a time** — every figure shown is a comparison StatCan actually publishes — and offers the others alongside. Inflation and geography are applied on top, as they are not population cuts. The spread between lenses ($7.4k–$10.6k/mo for that profile) is reported rather than hidden.

"Wealth comfort level" has no StatCan equivalent, so it is captured in the profile and labelled in the UI as changing the wording, not the arithmetic.

New: `src/lib/benchmarkData.ts` (generated), `src/lib/vancouverBenchmark.ts` (lenses, category mapping, comparison), `src/features/benchmark/BenchmarkScreen.tsx`, route `/more/benchmark`, a More row, and 8 tests including a plausibility bound and a regression guard against factor-stacking.

**Verified:** 254/254 tests, `tsc` and build clean. Screenshotted in Demo Mode at 402×900: headline, profile sheet, lens switching and per-category bars all render; the base-currency warning correctly fires because demo data is USD against a CAD benchmark; categories with no StatCan line are shown at $0 rather than dropped. Bumped to **v1.21.0**.

## 105. Revert the Vancouver comparison

> Actually don't worry about this request in here. I will work on it in another Claude code session in another repo
>
> Revert the commit, and also give me the write up to pass to my other session

**Result:** reverted entry 104's commit (`d88ff3d`) — `src/lib/benchmarkData.ts`, `src/lib/vancouverBenchmark.ts`, its tests, `src/features/benchmark/BenchmarkScreen.tsx`, the `/more/benchmark` route and the More row are all out of the app again. The work moves to another repo, and a feature wired to demo data with no real comparison behind it had no business sitting in the app meanwhile.

Reverted with `git revert` rather than a history rewrite, so **`d88ff3d` is still reachable**: `git show d88ff3d:src/lib/benchmarkData.ts` recovers the generated StatCan figures without re-deriving them. This entry and entry 104 are kept deliberately — the log is a record of what happened, and the research is the durable part even though the code is gone.

Left in place on purpose: the personal `frugaltracker` cloud environment allowing `www150.statcan.gc.ca` and `www.statcan.gc.ca`, since removing it would only have to be redone if the work ever returns here.

**Verified:** working tree matches the pre-feature state apart from this log entry and the version; 246 tests pass, `tsc` and build clean. Bumped to **v1.21.1**.
