import React, { useState, useEffect } from 'react';

interface Invoice {
  id: string;
  customer: string;
  amountCents: number;
  status: 'paid' | 'pending' | 'failed';
  date: string;
}

const INITIAL_INVOICES: Invoice[] = [
  { id: 'INV-2041', customer: 'ООО Технологии Будущего', amountCents: 4500000, status: 'paid', date: '2026-03-28' },
  { id: 'INV-2042', customer: 'ИП Смирнов А. В.', amountCents: 1250000, status: 'pending', date: '2026-03-29' },
  { id: 'INV-2043', customer: 'АО Розничные Системы', amountCents: 8900000, status: 'paid', date: '2026-03-30' },
  { id: 'INV-2044', customer: 'CloudScale LLC', amountCents: 3400000, status: 'failed', date: '2026-03-31' },
];

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'success' | 'loading' | 'empty' | 'error'>('success');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Закон Operate App: синхронизация поискового запроса и фильтров с URLSearchParams
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    if (q) setSearchQuery(q);
  }, []);

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    const url = new URL(window.location.href);
    if (val) {
      url.searchParams.set('q', val);
    } else {
      url.searchParams.delete('q');
    }
    window.history.replaceState({}, '', url.toString());
  };

  // Кросс-платформенные горячие клавиши: Cmd+K / Ctrl+K и Cmd+B / Ctrl+B
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.code === 'KeyK') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if ((e.metaKey || e.ctrlKey) && e.code === 'KeyB') {
        e.preventDefault();
        setSidebarOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const totalSum = INITIAL_INVOICES.reduce((acc, inv) => acc + inv.amountCents, 0);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    if (selectedIds.length === INITIAL_INVOICES.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(INITIAL_INVOICES.map((i) => i.id));
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-bg text-text-main">
      {/* Боковая панель (Sidebar) с поддержкой хоткея Cmd+B */}
      {/* budget-ignore: transition-layout -- сайдбар переменной ширины w-64 / w-16 */}
      <aside
        className={`border-r border-border bg-surface transition-[width] duration-200 flex flex-col ${
          sidebarOpen ? 'w-64' : 'w-16'
        }`}
      >
        <div className="h-14 border-b border-border flex items-center justify-between px-4">
          {sidebarOpen ? (
            <span className="font-semibold text-sm tracking-tight">CraftApp SaaS</span>
          ) : (
            <span className="font-bold text-accent">C</span>
          )}
          <button
            onClick={() => setSidebarOpen((prev) => !prev)}
            aria-label="Свернуть боковую панель"
            className="p-1.5 rounded-inner hover:bg-surface-subtle active:scale-[0.97] transition-[background-color,transform] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span className="text-xs font-mono text-text-muted">⌘B</span>
          </button>
        </div>

        <nav className="p-2 space-y-1 flex-grow" aria-label="Разделы системы">
          <button
            onClick={() => setActiveTab('success')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-inner text-sm font-medium active:scale-[0.98] transition-[background-color,transform] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              activeTab === 'success' ? 'bg-surface-active text-text-main' : 'text-text-muted hover:bg-surface-subtle'
            }`}
          >
            <span className="w-4 h-4 rounded bg-accent/20 text-accent flex items-center justify-center text-xs font-bold">1</span>
            {sidebarOpen && <span>Реестр счетов</span>}
          </button>
          <button
            onClick={() => setActiveTab('loading')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-inner text-sm font-medium active:scale-[0.98] transition-[background-color,transform] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              activeTab === 'loading' ? 'bg-surface-active text-text-main' : 'text-text-muted hover:bg-surface-subtle'
            }`}
          >
            <span className="w-4 h-4 rounded bg-accent/20 text-accent flex items-center justify-center text-xs font-bold">2</span>
            {sidebarOpen && <span>Состояние Loading</span>}
          </button>
          <button
            onClick={() => setActiveTab('empty')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-inner text-sm font-medium active:scale-[0.98] transition-[background-color,transform] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              activeTab === 'empty' ? 'bg-surface-active text-text-main' : 'text-text-muted hover:bg-surface-subtle'
            }`}
          >
            <span className="w-4 h-4 rounded bg-accent/20 text-accent flex items-center justify-center text-xs font-bold">3</span>
            {sidebarOpen && <span>Состояние Empty</span>}
          </button>
          <button
            onClick={() => setActiveTab('error')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-inner text-sm font-medium active:scale-[0.98] transition-[background-color,transform] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              activeTab === 'error' ? 'bg-surface-active text-text-main' : 'text-text-muted hover:bg-surface-subtle'
            }`}
          >
            <span className="w-4 h-4 rounded bg-accent/20 text-accent flex items-center justify-center text-xs font-bold">4</span>
            {sidebarOpen && <span>Состояние Error</span>}
          </button>
        </nav>
      </aside>

      {/* Основная рабочая область */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Верхняя строка управления */}
        <header className="h-14 border-b border-border bg-surface flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 px-3 py-1.5 text-xs font-mono text-text-muted bg-surface-subtle border border-border rounded-inner hover:text-text-main active:scale-[0.97] transition-[background-color,color,transform] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span>Поиск счетов</span>
              <kbd className="px-1.5 py-0.5 text-[10px] bg-surface rounded border border-border">Ctrl+K</kbd>
            </button>
          </div>

          <div className="flex items-center gap-3 text-sm">
            <span className="text-text-muted font-mono text-xs">Итоговая сумма:</span>
            <span className="font-mono tabular-nums font-semibold text-text-main">
              {(totalSum / 100).toLocaleString('ru-RU')} ₽
            </span>
          </div>
        </header>

        {/* Тело экрана */}
        <main className="flex-1 overflow-auto p-6">
          {activeTab === 'success' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl font-semibold tracking-tight text-text-main [text-wrap:balance]">
                    Реестр выставленных счетов
                  </h1>
                  <p className="text-xs text-text-muted mt-1">
                    Счета с моноширинным выравниванием и пакетными действиями.
                  </p>
                </div>

                {selectedIds.length > 0 && (
                  <div className="flex items-center gap-2 bg-surface-subtle border border-border p-1.5 rounded-inner text-xs">
                    <span>Выбрано: {selectedIds.length}</span>
                    <button
                      onClick={() => setSelectedIds([])}
                      className="px-2 py-1 text-text-muted hover:text-text-main rounded hover:bg-surface active:scale-[0.97] transition-[background-color,transform]"
                    >
                      Сбросить
                    </button>
                  </div>
                )}
              </div>

              {/* Таблица данных */}
              <div className="rounded-outer border border-border bg-surface overflow-hidden">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-border bg-surface-subtle text-xs text-text-muted uppercase font-mono">
                      <th className="p-3 w-10 text-center">
                        <input
                          type="checkbox"
                          aria-label="Выбрать все счета"
                          checked={selectedIds.length === INITIAL_INVOICES.length}
                          onChange={selectAll}
                          className="rounded border-border text-accent focus-visible:ring-2 focus-visible:ring-accent"
                        />
                      </th>
                      <th className="p-3">Номер счета</th>
                      <th className="p-3">Контрагент</th>
                      <th className="p-3">Дата</th>
                      <th className="p-3">Статус</th>
                      <th className="p-3 text-right">Сумма с НДС</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {INITIAL_INVOICES.map((inv) => (
                      <tr
                        key={inv.id}
                        className={`hover:bg-surface-subtle transition-[background-color] ${
                          selectedIds.includes(inv.id) ? 'bg-surface-active' : ''
                        }`}
                      >
                        <td className="p-3 text-center">
                          <input
                            type="checkbox"
                            aria-label={`Выбрать счет ${inv.id}`}
                            checked={selectedIds.includes(inv.id)}
                            onChange={() => toggleSelect(inv.id)}
                            className="rounded border-border text-accent focus-visible:ring-2 focus-visible:ring-accent"
                          />
                        </td>
                        <td className="p-3 font-mono text-xs font-medium">{inv.id}</td>
                        <td className="p-3 font-medium text-text-main">{inv.customer}</td>
                        <td className="p-3 font-mono tabular-nums text-xs text-text-muted">{inv.date}</td>
                        <td className="p-3">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded text-[11px] font-medium ${
                              inv.status === 'paid'
                                ? 'bg-status-success/15 text-status-success'
                                : inv.status === 'pending'
                                ? 'bg-status-warning/15 text-status-warning'
                                : 'bg-status-error/15 text-status-error'
                            }`}
                          >
                            {inv.status === 'paid' ? 'Оплачен' : inv.status === 'pending' ? 'В обработке' : 'Ошибка'}
                          </span>
                        </td>
                        <td className="p-3 text-right font-mono tabular-nums font-medium">
                          {(inv.amountCents / 100).toLocaleString('ru-RU')} ₽
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Курсорная пагинация */}
              <div className="flex items-center justify-between text-xs text-text-muted pt-2">
                <span>Показаны 4 записи (курсор: cur_eyJuZXh0IjoxMDB9)</span>
                <div className="flex gap-2">
                  <button
                    disabled
                    className="min-h-[36px] min-w-[36px] px-3 py-1.5 rounded-inner border border-border opacity-50 cursor-not-allowed active:scale-100"
                  >
                    Назад
                  </button>
                  <button className="min-h-[36px] min-w-[36px] px-3 py-1.5 rounded-inner border border-border hover:bg-surface-subtle active:scale-[0.97] transition-[background-color,transform] focus-visible:ring-2 focus-visible:ring-accent">
                    Вперед
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'loading' && (
            <div className="space-y-4 animate-pulse">
              <div className="h-6 w-48 bg-surface-subtle rounded-inner"></div>
              <div className="rounded-outer border border-border bg-surface p-6 space-y-3">
                <div className="h-10 bg-surface-subtle rounded-inner"></div>
                <div className="h-10 bg-surface-subtle rounded-inner"></div>
                <div className="h-10 bg-surface-subtle rounded-inner"></div>
              </div>
            </div>
          )}

          {activeTab === 'empty' && (
            <div className="max-w-md mx-auto text-center py-16 space-y-4">
              <div className="w-12 h-12 rounded-full bg-surface-subtle border border-border mx-auto flex items-center justify-center font-bold text-text-muted">
                0
              </div>
              <h2 className="text-lg font-semibold tracking-tight text-text-main [text-wrap:balance]">
                Нет созданных счетов
              </h2>
              <p className="text-xs text-text-muted">
                Создайте первый счет на оплату для запуска биллинга.
              </p>
              <button className="min-h-[44px] min-w-[44px] px-4 py-2 text-sm font-medium rounded-inner bg-accent text-accent-contrast hover:bg-accent-hover active:scale-[0.97] transition-[transform,background-color] focus-visible:ring-2 focus-visible:ring-accent">
                Создать счет
              </button>
            </div>
          )}

          {activeTab === 'error' && (
            <div className="max-w-md mx-auto p-6 rounded-outer border border-status-error/30 bg-surface shadow-sm text-center space-y-4">
              <div className="text-status-error font-bold text-2xl">!</div>
              <h2 className="text-base font-semibold text-text-main [text-wrap:balance]">
                Не удалось загрузить реестр счетов
              </h2>
              <p className="text-xs text-text-muted">
                Ошибка RFC 7807: Сервер базы данных временно недоступен.
              </p>
              <button
                onClick={() => setActiveTab('success')}
                className="min-h-[44px] min-w-[44px] px-4 py-2 text-sm font-medium rounded-inner bg-accent text-accent-contrast hover:bg-accent-hover active:scale-[0.97] transition-[transform,background-color] focus-visible:ring-2 focus-visible:ring-accent"
              >
                Повторить запрос
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Диалог поиска Cmd+K */}
      {searchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-start justify-center pt-20 px-4"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-outer bg-surface border border-border shadow-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-3 border-b border-border flex items-center gap-2">
              <input
                autoFocus
                type="text"
                placeholder="Поиск по номеру или контрагенту..."
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="w-full text-base bg-transparent border-none outline-none focus-visible:ring-1 focus-visible:ring-accent text-text-main placeholder:text-text-muted"
              />
              <kbd className="text-[10px] font-mono px-1.5 py-0.5 bg-surface-subtle border border-border rounded text-text-muted">
                ESC
              </kbd>
            </div>
            <div className="p-2 max-h-60 overflow-auto text-xs text-text-muted">
              {INITIAL_INVOICES.filter((inv) =>
                inv.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
                inv.id.toLowerCase().includes(searchQuery.toLowerCase())
              ).map((inv) => (
                <div
                  key={inv.id}
                  onClick={() => setSearchOpen(false)}
                  className="p-2 rounded-inner hover:bg-surface-subtle cursor-pointer flex items-center justify-between text-text-main"
                >
                  <span className="font-medium">{inv.customer}</span>
                  <span className="font-mono tabular-nums text-text-muted">
                    {(inv.amountCents / 100).toLocaleString('ru-RU')} ₽
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
