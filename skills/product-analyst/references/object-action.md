# object_action: Event Dictionary (Short Canon)

Events use `object_action` notation: singular object noun + past-tense verb, snake_case. Examples: `page_view`, `form_submit`, `plan_selected`, `payment_succeeded`, `checkout_completed`.

**Rules:**
- One event = one measurable action; do not merge (`clicked_save_and_published` — no).
- An event describes a fact, not an intent (`payment_succeeded`, not `payment_intent`).
- The name stays stable over time: analytics, dashboards, and alerts reference it — renaming = counter migration.
- Every event must be trackable: a tool sends it and a store holds it.
- Lock the dictionary in `SPEC.md` before the first line of code; the only source of truth lives there.

**Privacy:** no PII in event names or parameters (email, phone — no; hashed `user_id` — yes).

> The full canonical schema (parameter format, privacy, examples, and rollout checklist) lives in `web-ultimate-builder`, module `17-measurement.md`. This is a self-contained minimum for work.
