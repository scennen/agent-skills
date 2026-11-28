# Battle-Ready Prompt: <one-line task title>

> Compiled from raw request: "<original request verbatim>"
> Date: <YYYY-MM-DD> · Execution profile: <agent/session> · Decision owner: <name or "user">

## 1. Executor Role

You are a <role with expertise: frontend engineer and design engineer / backend engineer / reviewer / analyst>. You execute this document without further user clarification, except items marked below.

## 2. Project Context

<What product this is, stage, environment: repo, stack, strict project constraints, where things live. 3–8 sentences or bullets.>

## 3. Goal

<One sentence: what single outcome is expected. No "and" joining a second goal.>

## 4. Audience

<Who uses the result and under what conditions: frequency, device, state, expertise.>

## 5. Scope

**Included:**
* <item>

**Out of Scope:**
* <item the user "mentioned in passing" — explicitly closed>

## 6. Requirements

**Functional:**
* <requirement>

**Non-Functional:**
* <requirement: performance, availability, reliability, security>

## 7. Constraints

* Stack and environment: <...>
* Timeline and budget: <...>
* Do not touch: <files, data, systems>
* Integrations and external dependencies: <...>

## 8. Assumptions

Every decision missing from the raw request that the agent makes is marked. The user confirms them before start or accepts the default silently.

* [ASSUMPTION: <decision> — because <why reasonable default> — confirm]
* Or: "None: all material facts came from the request and project."

## 9. Acceptance Criteria

Measurable delivery checks. Every check is a command, number, or explicit state:

* <example: `npm run ci` exits with code 0>
* <example: form shows all 4 states: Loading, Empty, Error, Success>
* <example: LCP < 2.5s on throttled 4G in Lighthouse>

## 10. Output Format

<What the agent delivers: branch and PR / single HTML file / markdown report / migration and rollback plan. Where and in what form.>

## 11. How to Verify the Result

> The executor must follow these steps literally and include evidence in the delivery.

1. <command or action>
2. <command or action>
3. <what the agent must attach to delivery: command output, screenshots, checklist>

## 12. Agent Prohibitions

Explicit bans and stop conditions. Violating any item = failed delivery:

* <example: do not add payment integration — out of scope>
* <example: do not change DB schema without a reverse migration>
* <example: when unsure about an irreversible action — stop and ask>
