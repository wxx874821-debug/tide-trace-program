# Review Developer Fixtures

Run `node scripts/generate-review-fixtures.js A` from the project root. Replace `A` with `B`–`F`. The generated JSON stays under `scripts/` and is development-only; it is not imported by production code.

- A: three days
- B: two months
- C: six months
- D: twelve months
- E: twelve months with a clear trait shift
- F: twelve months with nearly stable traits

Before importing, map `categoryRole` to an active category ID. Import through `TransactionService`; do not write storage directly. Delete the generated JSON after the manual test.
