# Grill Me: Interview to Complete Decisions

> Turns a vague concept into explicit product decisions. Trigger on "grill me", "interview me", or "stress-test my plan".

## Skill Focus

Agents often guess requirements and build the wrong system on the first attempt. This skill forces structured interviews along a dependency tree until no silent assumptions remain.

## When to Activate

1. You have a rough product, feature, content, or business concept.
2. You have a written plan that needs adversarial stress-testing.
3. A team disagrees and needs explicit branch-by-branch trade-offs.

Only invoke this skill when requested by the user. Proactive interviews consume context and interrupt quick edits.

## Mechanics in Brief

1. Map the concept as a dependency decision tree.
2. Ask only frontier questions whose prerequisites are settled.
3. Attach one `➡️` recommendation and rationale to every question.
4. Look up facts autonomously while reserving decisions for the user.
5. Escalate "I don't know" replies into explanations, `## Assumptions (to confirm)`, or prototypes.
6. Close with a concise decision log and explicit user confirmation.

## Related Skills

| Sibling | Boundary |
| :--- | :--- |
| `intent-pipeline` | Consumes the confirmed brief to generate specs and tickets. |
| `security-audit` | Adds release security questions to production decision trees. |
| `skill-forge` | Generates and validates skill structure and collection rules. |

## Origin

Adapted from Matt Pocock's `grilling`, `grill-me`, and `prototype` skills. Extended with recommended answers, uncertainty handling, evidence verification, and `intent-pipeline` handoff.
