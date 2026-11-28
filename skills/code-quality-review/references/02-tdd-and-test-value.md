# 02. Deep Modules, TDD, and Test Value

## 🧱 Deep Module Principles

1. **Interface depth.** A strong module hides complex mechanics behind few methods and parameters.
2. **Deletion test.** Imagine deleting the module. If complexity disappears, cut it. If complexity scatters across ten callers, keep it.
3. **Real seams only.** Introduce an adapter interface only when two real implementations exist, such as PostgreSQL and an in-memory fake.
4. **Dependency injection and purity.** Pass external clients as parameters instead of calling `new Client()` inside. Return values without mutating arguments.

---

## 🔁 TDD Loop (RED → GREEN → REFACTOR)

1. **RED:** Write a failing test for new behavior or a bug, then confirm it fails.
2. **GREEN:** Write the minimal code required to make the new test pass.
3. **REFACTOR:** Simplify structure, remove duplication, and run the full test suite.

Before debugging or testing, inspect `package.json`, `Makefile`, or CI config to find exact targeted and full test commands.

---

## 🧪 Three Test-Value Questions (`test-value`)

Answer these three questions before writing or rewriting any test:

1. Which concrete failure does this test catch, and what harm does that bug cause users?
2. Will this test survive an honest refactor that preserves the external contract?
3. Does an existing type, schema, or suite test already prevent this exact bug?

* Assert **observable contracts** (return values, database state, HTTP status) rather than private helper call order.
* After editing a test, break the guarded condition briefly to verify the test fails.
