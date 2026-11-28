# Module 04: Copywriting and Anti-Slop Engine

> Enforces ASD-STE100 prose discipline, removes padded AI clichés, and sharpens interface microcopy.

Interface text is not layout filler. It is the **primary engine of clarity and conversion**. Most AI sites read like templates because their copy leans on abstract hype. Write direct, factual, human copy.

---

## ASD-STE100 Principles for Interfaces

ASD-STE100 eliminates ambiguity in aerospace and technical documentation. Apply these 8 rules across interfaces, onboarding, microcopy, and docs:

1. **Use active voice:** Name the actor in every sentence ("The server saves the file", not "The file is saved").
2. **Cap sentences at 20 words:** Keep every instruction within 20 words and every descriptive sentence concise.
3. **Put one instruction per sentence:** Split chained actions. Write `"1. Open menu. 2. Click Export. 3. Download file."` instead of one run-on sentence.
4. **Keep one term per concept:** Never swap synonyms for variety. If a control is a "Button", never call it a "Trigger" later.
5. **Limit noun clusters to 3 words:** Break long chains. Write `"Database server for login errors"` instead of `"User authentication error database server"`.
6. **Place conditions before actions:** Start with `"If the password fails, click Reset password."` instead of putting the condition last.
7. **Use imperative verbs for actions:** Write direct commands on controls and prompts (`"Save changes"`, `"Enter email"`).
8. **Ban idioms and slang:** Avoid metaphors, proverbs, and vague buzzwords. Precision always beats ornament.

---

## The Anti-Slop Banned Dictionary

Remove these phrases and templates the moment they appear in copy:

| Forbidden Cliché / Pattern | Why It Is AI Slop | Factual Replacement |
| :--- | :--- | :--- |
| `` `In today's fast-paced world...` `` | Classic synthetic filler with zero information | Lead with facts: `"When your queue hits 500 orders an hour..."` |
| `` `Not just X, but Y` `` | Overused template contrast pattern | Direct claim: `"Parses logs and maps failure traces automatically"` |
| `` `Revolutionize your business / workflow` `` | Empty hype with zero specifics | `"Cut monthly financial close from 4 days to 15 minutes"` |
| `` `Next-gen innovative solution` `` | Abstract buzzwords hiding lack of substance | `"Local OCR model parses invoices directly inside the browser"` |
| `` `Is a testament to...` `` | Inflated editorial phrasing | Concrete metric: `"Sustains 40,000 RPS with zero latency degradation"` |
| `` `Delve into...` `` | Chatbot cliché phrase | `"Test live datasets inside the interactive sandbox"` |
| `` `Seamless one-click integration` `` | Unbelievable promise nobody trusts | `"Connect PostgreSQL with a standard connection string in 2 minutes"` |
| `` `Unlock your potential / Elevate` `` | Empty corporate filler | `"Routes inbound leads automatically to on-duty managers"` |

### Structural AI Anti-Patterns

Check copy for these common synthetic sentence skeletons:

1. **False contrast (`Not X, but Y`):** State what the tool does directly without invented negation.
2. **Preachy one-line closers:** Cut dramatic sign-offs such as `"And that makes all the difference"` or `"Remember this"`.
3. **Fake aphorisms:** Replace `"trust is the new currency"` or `"at its core"` with measurable facts.
4. **Throat-clearing openers:** Cut `"Let's dive in"`, `"Honestly"`, and `"Here is what matters"`.
5. **Strawman objections:** Delete `"You might think..., but..."` unless addressing a real user objection.

---

## Sentence Rhythm

AI prose often drones on because every sentence sits at 15–20 words with identical subclauses.

**Rhythm rule:** Alternate punchy, short sentences with concrete factual explanations.

> *"Sites lag. Visitors leave. Every extra 100ms of load time cuts conversion by 7%. We rewrote the rendering engine in Rust and stripped JavaScript from the first screen. Pages open in 180ms even on slow 3G connections."*

---

## 3-Part Value Proposition Formula

Every primary headline or offer must answer three concrete questions:

$$\text{Offer} = [\text{Concrete Outcome}] + [\text{Mechanism / Timeframe}] + [\text{Without Main Pain}]$$

### Before and After Examples:

* **Weak (typical AI):**
  > *"An intelligent task management platform. Boost productivity and achieve goals faster with modern algorithms."*
* **Strong (follows formula):**
  > *"Export client invoices and tax acts in 30 seconds. Automatic bank reconciliation with zero manual entry."*

---

## Microcopy Engineering

Microcopy covers button labels, field hints, tooltips, and system error messages.

### 1. Call-to-Action Buttons (CTA)
* **Button formula:** `[Verb]` + `[Object]`
  * **Bad:** `"Submit"`, `"Get Started"`, `"Confirm"`, `"Next"`.
  * **Good:** `"Create first invoice"`, `"Calculate ROI"`, `"Download PDF report"`, `"Connect store"`.
* **Friction reducers beneath CTAs:**
  * Place a reassuring line directly beneath primary buttons:
    * `"Free for 14 days • No credit card • 2-minute setup"`.

### 2. Human Error Messages
* **Bad validation message:** `"Error 422: Invalid input format"`.
* **Human message:** `"Phone number is missing one digit. Check your area code, e.g. +1 (555)..."`.

### 3. Useful Tooltips
* **Bad:** `"Enter your token here."`
* **Good:** `"Generate an API token in Stripe under Developers -> API keys. Copy the secret key starting with rk_live_."`

---

## Voice and Tone Matrix

Match prose tone precisely to the target buyer:

| Tone | Target Audience | How It Sounds | Example |
| :--- | :--- | :--- | :--- |
| **Developer-First** | Engineers, DevOps | Dry, exact, zero hype, numbers and code only | `"4.2 MB binary. Static linking, zero runtime dependencies. Cold start < 5ms."` |
| **B2B / FinTech** | Executives, legal teams | Measured, accountable, focused on SLA and compliance | `"Compliant with 152-FZ and GDPR. Tier III encrypted perimeter with 99.98% SLA."` |
| **Creator / D2C** | Consumers, creators | Warm, tactile, calm, centered on daily ease | `"Plan your week without noise. A calm workspace focused on today's priorities."` |
