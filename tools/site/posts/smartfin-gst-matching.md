title: How SmartFin AI matches GST records
date: 2026-12-29
project: smartfin-ai
summary: What happens between a purchase register and a GSTR-2B file, and why the exceptions matter more than the matches.

Accounting teams compare their purchase register with GSTR-2B line by line. Most lines agree. The time goes into finding the few that do not.

SmartFin AI does the comparison in three steps.

- It cleans the invoice numbers, so the same invoice written two ways is still treated as one.
- It matches each vendor by GSTIN and allows a configurable ₹1 difference for tax rounding.
- It flags what is left: missing input tax credit, duplicate vouchers and tax mismatches.

## The review queue is the point

Matched records are set aside. Staff see a queue of exceptions and decide what to do with each one. The software does not make that decision for them.

Bank reconciliation follows the same idea. Reference IDs are matched with a configurable date tolerance of four days either way, and bank fees and sweep interest are sorted into their own categories.

The live app may take a minute to wake up on the first visit.
