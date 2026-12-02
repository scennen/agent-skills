/**
 * Behavioral golden-кейсы коллекции agent-skills.
 * Каждый кейс: имя, команда (node ...), ожидаемый exit-код, подстроки в stdout.
 * Порог не смягчаем и фикстуры чужих скиллов не правим.
 */
export const GOLDEN_CASES = [
  {
    name: 'qa-engineer/testing: скан ловит тесты без ассертов и .only',
    args: ['skills/qa-engineer/testing/scripts/test-scan.mjs', 'evals/golden/fixtures/bad-tests', '--strict'],
    expectExit: 1,
    expectStdout: ['нет ассертов', '.skip / .only / .todo']
  },
  {
    name: 'qa-engineer/testing: чистый тест-файл проходит',
    args: ['skills/qa-engineer/testing/scripts/test-scan.mjs', 'evals/golden/fixtures/good-tests', '--strict'],
    expectExit: 0,
    expectStdout: ['Явных признаков']
  },
  {
    name: 'pipeline/prompt: пример coffee-landing проходит линтер',
    args: ['skills/pipeline/prompt/scripts/lint-prompt.mjs', 'skills/pipeline/prompt/examples/coffee-landing.md'],
    expectExit: 0,
    expectStdout: []
  },
  {
    name: 'pipeline/prompt: промпт без секций и с плейсхолдером отклонён',
    args: ['skills/pipeline/prompt/scripts/lint-prompt.mjs', 'evals/golden/fixtures/bad-prompt.md'],
    expectExit: 1,
    expectStdout: []
  },
  {
    name: 'engineer/cleanup: мёртвый файл orphan.mjs найден как сирота',
    args: ['skills/engineer/cleanup/scripts/dead-scan.mjs', 'evals/golden/fixtures/orphan-project', '--json'],
    expectExit: 0,
    expectStdout: ['orphan.mjs']
  },
  {
    name: 'tech-writer/doc-sync: репозиторий коллекции не в дрейфе',
    args: ['skills/tech-writer/doc-sync/scripts/doc-drift.mjs', '.'],
    expectExit: 0,
    expectStdout: ['Дрейфа не найдено']
  },
  {
    name: 'devops/release: ворота релиза коллекции проходят',
    args: ['skills/devops/release/scripts/release-check.mjs', '.'],
    expectExit: 0,
    expectStdout: ['Ворота пройдены']
  },
  {
    name: 'qa-engineer/testing: load-check --selftest проходит смоук',
    args: ['skills/qa-engineer/testing/scripts/load-check.mjs', '--selftest'],
    expectExit: 0,
    expectStdout: ['SELFTEST ok']
  },
  {
    name: 'engineer/review: классификатор рисков диффа проходит selftest',
    args: ['skills/engineer/review/scripts/diff-risk-scan.mjs', '--selftest'],
    expectExit: 0,
    expectStdout: ['DIFF-RISK-SCAN selftest: ok']
  },
  {
    name: 'pipeline/context: замер бюджета каталога проходит selftest',
    args: ['skills/pipeline/context/scripts/budget-check.mjs', '--selftest'],
    expectExit: 0,
    expectStdout: ['BUDGET-CHECK selftest: ok']
  },
  {
    name: 'devops/git: оценка размера PR проходит selftest',
    args: ['skills/devops/git/scripts/pr-size.mjs', '--selftest'],
    expectExit: 0,
    expectStdout: ['PR-SIZE selftest: ok']
  },
  {
    name: 'engineer/mcp: zero-dep stdio MCP-сервер проходит рукопожатие',
    args: ['skills/engineer/mcp/examples/minimal-server.mjs', '--selftest'],
    expectExit: 0,
    expectStdout: ['MCP-SELFTEST ok']
  },
  {
    name: 'tech-writer/documents: генератор xlsx проходит selftest',
    args: ['skills/tech-writer/documents/scripts/build-xlsx.mjs', '--selftest'],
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
    name: 'skills-cli: --selftest (установка qa-engineer/testing в tmp и проверка)',
    args: ['scripts/skills-cli.mjs', '--selftest'],
    expectExit: 0,
    expectStdout: ['SKILLS-CLI selftest: ok']
  },
  {
    name: 'copy-out: все профессии автономны (ссылки внутри папки, selftest зелёные)',
    args: ['evals/golden/copy-out.mjs'],
    expectExit: 0,
    expectStdout: ['COPY-OUT selftest: ok']
  },
  {
    name: 'devops/dependencies: нулевая по зависимостям коллекция — без замечаний',
    args: ['skills/devops/dependencies/scripts/dep-audit.mjs', '.'],
    expectExit: 0,
    expectStdout: ['Замечаний нет']
  },
  {
    name: 'pipeline/forge: validator verifies professions, subdivisions, and 7 EGM subagents',
    args: ['skills/pipeline/forge/scripts/validate.mjs'],
    expectExit: 0,
    expectStdout: ['Agents: 7', 'Коллекция валидна']
  },
  {
    name: 'skills-cli: agents command lists EGM subagents',
    args: ['scripts/skills-cli.mjs', 'agents'],
    expectExit: 0,
    expectStdout: ['doubt-critic', 'goldfish', 'slice-worker']
  }
];
