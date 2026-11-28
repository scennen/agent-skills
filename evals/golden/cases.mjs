/**
 * Behavioral golden-кейсы коллекции agent-skills.
 * Каждый кейс: имя, команда (node ...), ожидаемый exit-код, подстроки в stdout.
 * Порог не смягчаем и фикстуры чужих скиллов не правим.
 */
export const GOLDEN_CASES = [
  {
    name: 'test-craft: скан ловит тесты без ассертов и .only',
    args: ['skills/test-craft/scripts/test-scan.mjs', 'evals/golden/fixtures/bad-tests', '--strict'],
    expectExit: 1,
    expectStdout: ['нет ассертов', '.skip / .only / .todo']
  },
  {
    name: 'test-craft: чистый тест-файл проходит',
    args: ['skills/test-craft/scripts/test-scan.mjs', 'evals/golden/fixtures/good-tests', '--strict'],
    expectExit: 0,
    expectStdout: ['Явных признаков']
  },
  {
    name: 'prompt-compiler: пример coffee-landing проходит линтер',
    args: ['skills/prompt-compiler/scripts/lint-prompt.mjs', 'skills/prompt-compiler/examples/coffee-landing.md'],
    expectExit: 0,
    expectStdout: []
  },
  {
    name: 'prompt-compiler: промпт без секций и с плейсхолдером отклонён',
    args: ['skills/prompt-compiler/scripts/lint-prompt.mjs', 'evals/golden/fixtures/bad-prompt.md'],
    expectExit: 1,
    expectStdout: []
  },
  {
    name: 'code-janitor: мёртвый файл orphan.mjs найден как сирота',
    args: ['skills/code-janitor/scripts/dead-scan.mjs', 'evals/golden/fixtures/orphan-project', '--json'],
    expectExit: 0,
    expectStdout: ['orphan.mjs']
  },
  {
    name: 'doc-sync: репозиторий коллекции не в дрейфе',
    args: ['skills/doc-sync/scripts/doc-drift.mjs', '.'],
    expectExit: 0,
    expectStdout: ['Дрейфа не найдено']
  },
  {
    name: 'release-conductor: ворота релиза коллекции проходят',
    args: ['skills/release-conductor/scripts/release-check.mjs', '.'],
    expectExit: 0,
    expectStdout: ['Ворота пройдены']
  },
  {
    name: 'test-craft: load-check --selftest проходит смоук',
    args: ['skills/test-craft/scripts/load-check.mjs', '--selftest'],
    expectExit: 0,
    expectStdout: ['SELFTEST ok']
  },
  {
    name: 'code-review-craft: классификатор рисков диффа проходит selftest',
    args: ['skills/code-review-craft/scripts/diff-risk-scan.mjs', '--selftest'],
    expectExit: 0,
    expectStdout: ['DIFF-RISK-SCAN selftest: ok']
  },
  {
    name: 'context-craft: замер бюджета каталога проходит selftest',
    args: ['skills/context-craft/scripts/budget-check.mjs', '--selftest'],
    expectExit: 0,
    expectStdout: ['BUDGET-CHECK selftest: ok']
  },
  {
    name: 'git-craft: оценка размера PR проходит selftest',
    args: ['skills/git-craft/scripts/pr-size.mjs', '--selftest'],
    expectExit: 0,
    expectStdout: ['PR-SIZE selftest: ok']
  },
  {
    name: 'mcp-builder: zero-dep stdio MCP-сервер проходит рукопожатие',
    args: ['skills/mcp-builder/examples/minimal-server.mjs', '--selftest'],
    expectExit: 0,
    expectStdout: ['MCP-SELFTEST ok']
  },
  {
    name: 'document-craft: генератор xlsx проходит selftest',
    args: ['skills/document-craft/scripts/build-xlsx.mjs', '--selftest'],
    expectExit: 0,
    expectStdout: ['XLSX-SELFTEST ok']
  },
  {
    name: 'agent-skills-mcp: selftest (handshake, tools, gate, resources)',
    args: ['mcp/agent-skills-mcp/src/server.mjs', '--selftest'],
    expectExit: 0,
    expectStdout: ['AGENT-SKILLS-MCP selftest: ok']
  },
  {
    name: 'skills-cli: --selftest (установка test-craft в tmp и проверка)',
    args: ['scripts/skills-cli.mjs', '--selftest'],
    expectExit: 0,
    expectStdout: ['SKILLS-CLI selftest: ok']
  },
  {
    name: 'copy-out: все 28 скиллов автономны (ссылки внутри папки, selftest зелёные)',
    args: ['evals/golden/copy-out.mjs'],
    expectExit: 0,
    expectStdout: ['COPY-OUT selftest: ok (28 скиллов автономны)']
  },
  {
    name: 'dep-hygiene: нулевая по зависимостям коллекция — без замечаний',
    args: ['skills/dep-hygiene/scripts/dep-audit.mjs', '.'],
    expectExit: 0,
    expectStdout: ['Замечаний нет']
  }
];
