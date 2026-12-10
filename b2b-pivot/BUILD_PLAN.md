# Build plan

Build in this order. Selling comes before teaching: the waitlist and promo materials must be live before most of the course materials exist. Sessions 1 and 2 must be ready by 9 January; Sessions 3 to 6 can be finished week by week during the class.

## Phase 1: sell (target: done by 11 December 2026)

### 1.1 Waitlist form and payment process
Spec: `waitlist/SPEC.md`.
Done when:
- [ ] Form is live and tested with 2 test entries (run `waitlist/create-waitlist-form.gs`, steps in `waitlist/SETUP.md`)
- [ ] Responses land in one Google Sheet with a Status column
- [x] Payment instructions message and confirmation message are written (`waitlist/PAYMENT_PROCESS.md`; bank details still TODO)
- [x] Ayo has a 2-minute routine for verifying each payment in his bank app (`waitlist/PAYMENT_PROCESS.md`)

### 1.2 Promotional copy
Spec: `marketing/COPY.md` (all copy is drafted; check it against CLAUDE.md and update credentials once confirmed).
Done when:
- [x] Community teasers final for Marketing for Geeks and Digital Planet
- [x] Launch post, WhatsApp broadcast, DM scripts final
- [x] 10 daily content posts for 11 to 20 December written (`marketing/DAILY_POSTS.md`; 3 posts need a detail from Ayo)

### 1.3 Promotional designs
Spec: `marketing/DESIGN_BRIEF.md`.
Done when:
- [x] Brand tokens set (colours, fonts) in `marketing/designs/brand.css`
- [x] Each design built as an HTML file and exported to PNG at the listed sizes (`scripts/export-designs.js`)
- [x] All 10 concepts exported (26 PNGs), checked for overflow and phone-size text. Ayo: swap in the real photo and look at them on your own phone

### 1.4 Optional sales site
Spec: `sales-site/SPEC.md`. Only if Ayo asks; a WhatsApp link plus the waitlist form is enough to sell 20 seats.

## Phase 2: teach (Sessions 1 and 2 by 9 January 2027; the rest weekly)

### 2.1 Session materials
Spec: `course/OUTLINE.md`.
For each session produce `course/session-0N/`:
- `notes.md`: Ayo's speaker notes, timed for 2 hours
- `slides.html` (or a deck built from notes.md): 15 to 25 slides
- `homework.md`: the capstone step, with a worked example
Done when Ayo has reviewed and edited each session's notes.

Progress:
- [x] Session 1 drafted: notes, 22 slides (`slides.html` and `slides.pdf`), homework with worked example. Ayo: fill the `[bracketed]` story prompts and review
- [ ] Session 2
- [ ] Sessions 3 to 6

Export and check a deck: `node scripts/export-slides.js 01`

### 2.2 Templates and cheat sheets
Spec: `course/TEMPLATES.md`. Output as editable Markdown and as print-ready PDF.

Progress: templates 1 (glossary) and 2 (buying committee map) drafted in `course/templates/` as Markdown. PDFs not yet made.

### 2.3 Capstone workbook
Spec: `course/CAPSTONE_WORKBOOK.md`. One PDF, plus a Google Docs-friendly version.

### 2.4 Welcome pack
One-page PDF: schedule, Google Meet link placeholder, WhatsApp group rules, pre-work.

## Quality checks before anything goes public

- No em dashes (search the file for the character). `scripts/check-copy.sh` checks this and the other writing rules.
- Every number and credential appears in CLAUDE.md's "Facts" list or has been confirmed by Ayo.
- No income or job promises.
- Read it on a phone screen.
