# Module: AI Text Fingerprint Catalog and Humanizer Checklist

LLM-generated text reads like LLM text: smooth, symmetrical, and lacking human decisions. It uses expensive words with zero real friction. Customers sense this immediately and stop trusting even a good product. This module diagnoses and removes AI handwriting before publication.

## Frequent Fingerprints and Replacements

| Fingerprint | Why it signals AI | Replacement |
| :--- | :--- | :--- |
| `"In today's world…"`, `"In the digital age…"` | Empty opening about nothing | Start directly with the product, domain, or pain |
| "Is", "is an important", "is a key" | Bureaucratic linking verb | Use "—" or a direct verb: "holds", "works as" |
| "It is worth noting", "it is important to understand", "one should consider" | Empty pointer | Delete it or give a fact |
| `"Unique"`, `"innovative"`, `"revolutionary"`, `"effective"`, `"reliable"` (without proof) | Adjectives without numbers | Use a sourced figure: "builds a palette in 40 seconds" |
| "Not just X, but Y" | False parallelism | State Y directly |
| Rule of three: "fast, quality, and affordable" | Templated triad | Give one specific number per criterion or keep one |
| "Dive in", "let's explore", "let's examine", "so" | Ritual list markers | Write the section heading as a statement |
| Dashes every two lines + short choppy phrases | Machine "jerky" rhythm | Use natural sentence length and read aloud |
| "In conclusion", "to summarize", "thus" | Academic tail | Make the last sentence a call to action or next step |
| "It's not just…, it's…" in every offer | Medallion style | Use at most one such phrase per page |
| Passive voice without an actor: "was decided", "is used" | Avoiding the subject | "We decided", "You open" |
| "Discover", "unlock", "experience the magic" | Sales as a spell | Action and result: "Build a palette in 40 seconds" |
| Agreeing with every objection: "Yes, it's expensive, BUT…" ×5 in a row | Uniform pattern | Mix formats: fact, analogy, risk calculation, answered doubt |
| Emotional exclamations on every line | Impatience | A dash and a fact beat an exclamation mark |
| "We are pleased to present", "we are proud" | 1998 press release | "Here is…" or state the benefit immediately |

## Pre-Publication Humanizer Checklist

1. **Read aloud.** If you stumble, rewrite it. AI text trips the voice, not the eyes.
2. **Check "who talks like this?"** A real person at a table must be able to say every phrase.
3. **Search for "is / worth noting / important":** searching for these words must return zero (or one deliberate quote).
4. **One block, one promise** plus one fact or number nearby.
5. **Numbers only from the source.** For "190+ schemes", cite the source or remove the "+".
6. **Zero rules of three** in a row.
7. **Adjective switch:** remove "unique/effective/reliable". If the paragraph survives, those words were noise.
8. **Passive → actor** (we/you/product).
9. **Honest doubt:** one real "not for everyone" beats five raves.
10. **Ending = next step**, not "thus".

## Pre-Publication Mode in the Skill

Run this after § 2 (Copy Engine) and before § 3 (SEO). Pass all page copy through the fingerprint table and the 10-item checklist. The goal is not "perfect text", but text that does not expose a machine.
