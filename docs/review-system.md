# Life Review System

## Boundary model

- Three-day windows are anchored to the local calendar date of the first valid transaction: Day 1–3, Day 4–6, and so on.
- A window becomes eligible only after its end date has passed. Opening the app is not part of the period calculation.
- Monthly reviews are generated after a natural month closes; half-year reviews require a complete H1 or H2; yearly reviews require a complete natural year.
- App `onLaunch` and `onShow` run catch-up. Missing periods are sorted chronologically and generated in chunks of 24, so the app does not depend on a resident background process.

## Architecture

```text
Page
  -> ReviewService
       -> ReviewMetricsService
       -> ReviewNarrativeService
       -> ReviewRepository
  -> ReviewCatchUpService
       -> ReviewPeriodResolver
       -> IslandDailyEvolutionService.applyThreeDayBoundary()
  -> RootStore / Storage
```

Pages never scan transactions. Review records store metrics, comparison, traits, island asset identity, narrative and read state, but do not duplicate transaction rows or image binaries.

## Island evolution

Daily midnight refresh calculates and stores `candidateDescriptor` and `candidateArtworkSelection`. It keeps the existing `appliedDescriptor` and `artworkSelection`. At a completed three-day boundary, the candidate passes through existing stabilization, hysteresis and change detection. Only eligible structural/subtle changes are applied; a boundary does not force an artwork change.

## Idempotency

`ReviewRepository` enforces one persisted record for each `periodKey`:

- `threeDay:YYYY-MM-DD:YYYY-MM-DD`
- `month:YYYY-MM`
- `halfYear:YYYY-H1|H2`
- `year:YYYY`

Monthly island snapshots are independently unique by `yearMonth`.

## Manual time simulation

No real waiting is required in automated tests. Inject `dependencies.now` and `dependencies.clock` through `initializeApp`.

- Three days: create the first transaction on `2026-08-01`, set clock to `2026-08-04`, call `reviewCatchUpService.catchUp(now)`.
- Cross month: create an August transaction, set clock to `2026-09-01`, then catch up.
- Cross half-year: use an anchor of `2026-01-01`, set clock to `2026-07-01` for H1.
- Cross year: use an anchor of `2026-01-01`, set clock to `2027-01-01`.

For WeChat DevTools manual testing, use a development-only clock injection or import dated local test transactions, restart the mini program and trigger `onShow`. Do not change production period keys or stored dates solely to force a review.
