import React, { useState, useEffect } from 'react';

interface Invoice {
  id: string;
  customer: string;
  amountCents: number;
  status: 'paid' | 'pending' | 'failed';
  date: string;
}

const INITIAL_INVOICES: Invoice[] = [
  { id: 'INV-2041', customer: 'Northstar Dynamics Inc.', amountCents: 4500000, status: 'paid', date: '2026-03-28' },
  { id: 'INV-2042', customer: 'Solstice Analytics Ltd.', amountCents: 1250000, status: 'pending', date: '2026-03-29' },
  { id: 'INV-2043', customer: 'Apex Retail Systems', amountCents: 8900000, status: 'paid', date: '2026-03-30' },
  { id: 'INV-2044', customer: 'CloudScale LLC', amountCents: 3400000, status: 'failed', date: '2026-03-31' },
];

const PAGE_SIZE = 3;

export default function App() {
  const [invoices, setInvoices] = useState<Invoice[]>(INITIAL_INVOICES);
  const [page, setPage] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'success' | 'loading' | 'empty' | 'error' | 'stale' | 'forbidden'>('success');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const isMac = typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.platform);
  const shortcutHint = isMac ? '⌘K' : 'Ctrl K';

  // Sync search query with URLSearchParams
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    if (q) setSearchQuery(q);
  }, []);

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    setPage(0);
    const url = new URL(window.location.href);
    if (val) {
      url.searchParams.set('q', val);
    } else {
      url.searchParams.delete('q');
    }
    window.history.replaceState({}, '', url.toString());
  };

  // Cross-platform keyboard shortcuts via event.code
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

  const filteredInvoices = invoices.filter((inv) =>
    inv.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
    inv.id.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const totalPages = Math.max(1, Math.ceil(filteredInvoices.length / PAGE_SIZE));
  const pagedInvoices = filteredInvoices.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const totalSum = filteredInvoices.reduce((acc, inv) => acc + inv.amountCents, 0);

  const handleCreateInvoice = () => {
    const nextNum = 2041 + invoices.length;
    const newInvoice: Invoice = {
      id: `INV-${nextNum}`,
      customer: `New Customer #${invoices.length + 1}`,
      amountCents: 2500000,
      status: 'pending',
      date: '2026-04-01'
    };
    setInvoices((prev) => [newInvoice, ...prev]);
    setPage(0);
    setActiveTab('success');
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    if (selectedIds.length === pagedInvoices.length && pagedInvoices.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(pagedInvoices.map((i) => i.id));
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-bg text-text-main">
      {/* Collapsible sidebar supporting Cmd+B */}
      {/* budget-ignore: transition-layout -- variable-width sidebar w-64 / w-16 */}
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
            type="button"
            onClick={() => setSidebarOpen((prev) => !prev)}
            aria-label="Toggle sidebar"
            className="p-1.5 rounded-inner hover:bg-surface-subtle transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span className="text-xs font-mono text-text-muted">{isMac ? '⌘B' : 'Ctrl B'}</span>
          </button>
        </div>

        <nav className="p-2 space-y-1 flex-grow" aria-label="Workspace UI states">
          {(
            [
              ['success', '1', 'Invoice Ledger'],
              ['loading', '2', 'Loading State'],
              ['empty', '3', 'Empty State'],
              ['error', '4', 'Error State'],
              ['stale', '5', 'Stale State'],
              ['forbidden', '6', 'Access 403']
            ] as const
          ).map(([tab, num, label]) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-inner text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                activeTab === tab ? 'bg-surface-active text-text-main' : 'text-text-muted hover:bg-surface-subtle'
              }`}
            >
              <span className="w-4 h-4 rounded bg-accent/20 text-accent flex items-center justify-center text-xs font-bold">{num}</span>
              {sidebarOpen && <span>{label}</span>}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main workspace */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-14 border-b border-border bg-surface flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 px-3 py-1.5 text-xs font-mono text-text-muted bg-surface-subtle border border-border rounded-inner hover:text-text-main transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span>Search invoices</span>
              <kbd className="px-1.5 py-0.5 text-[10px] bg-surface rounded border border-border">{shortcutHint}</kbd>
            </button>
          </div>

          <div className="flex items-center gap-4 text-sm">
            <span className="text-text-muted font-mono text-xs">Total amount:</span>
            <span className="font-mono tabular-nums font-semibold text-text-main">
              ${(totalSum / 100).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-6">
          {(activeTab === 'success' || activeTab === 'stale') && (
            <div className={`space-y-4 ${activeTab === 'stale' ? 'opacity-75' : ''}`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl font-semibold tracking-tight text-text-main [text-wrap:balance]">
                    Issued Invoice Ledger
                  </h1>
                  <p className="text-xs text-text-muted mt-1">
                    {activeTab === 'stale'
                      ? 'Refreshing table rows in the background.'
                      : 'Tabular numerals, right-aligned totals, and row batch actions.'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {selectedIds.length > 0 && (
                    <div className="flex items-center gap-2 bg-surface-subtle border border-border p-1.5 rounded-inner text-xs">
                      <span>Selected: {selectedIds.length}</span>
                      <button
                        type="button"
                        onClick={() => setSelectedIds([])}
                        className="px-2 py-1 text-text-muted hover:text-text-main rounded transition-colors"
                      >
                        Clear
                      </button>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={handleCreateInvoice}
                    className="min-h-[44px] min-w-[44px] px-4 py-2 text-xs font-medium rounded-inner bg-accent text-accent-contrast hover:bg-accent-hover active:scale-[0.97] transition-[transform,background-color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    Create Invoice
                  </button>
                </div>
              </div>

              <div className="rounded-outer border border-border bg-surface overflow-hidden">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-border bg-surface-subtle text-xs text-text-muted uppercase font-mono">
                      <th className="p-3 w-10 text-center">
                        <input
                          type="checkbox"
                          aria-label="Select all invoices on page"
                          checked={pagedInvoices.length > 0 && selectedIds.length === pagedInvoices.length}
                          onChange={selectAll}
                          className="rounded border-border text-accent focus-visible:ring-2 focus-visible:ring-accent"
                        />
                      </th>
                      <th className="p-3">Invoice ID</th>
                      <th className="p-3">Customer</th>
                      <th className="p-3">Date</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {pagedInvoices.map((inv) => (
                      <tr
                        key={inv.id}
                        className={`hover:bg-surface-subtle transition-colors ${
                          selectedIds.includes(inv.id) ? 'bg-surface-active' : ''
                        }`}
                      >
                        <td className="p-3 text-center">
                          <input
                            type="checkbox"
                            aria-label={`Select invoice ${inv.id}`}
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
                            {inv.status === 'paid' ? 'Paid' : inv.status === 'pending' ? 'Pending' : 'Failed'}
                          </span>
                        </td>
                        <td className="p-3 text-right font-mono tabular-nums font-medium">
                          ${(inv.amountCents / 100).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Slice pagination */}
              <div className="flex items-center justify-between text-xs text-text-muted pt-2">
                <span>Showing {pagedInvoices.length} of {filteredInvoices.length} records (page {page + 1}/{totalPages})</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={page === 0}
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                    className="min-h-[var(--hit)] min-w-[var(--hit)] px-3 py-1.5 rounded-inner border border-border disabled:opacity-50 disabled:cursor-not-allowed hover:bg-surface-subtle transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page + 1 >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                    className="min-h-[var(--hit)] min-w-[var(--hit)] px-3 py-1.5 rounded-inner border border-border disabled:opacity-50 disabled:cursor-not-allowed hover:bg-surface-subtle transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    Next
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
                No invoices created yet
              </h2>
              <p className="text-xs text-text-muted">
                Create your first invoice to start billing customers.
              </p>
              <button
                type="button"
                onClick={handleCreateInvoice}
                className="min-h-[44px] min-w-[44px] px-4 py-2 text-sm font-medium rounded-inner bg-accent text-accent-contrast hover:bg-accent-hover active:scale-[0.97] transition-[transform,background-color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Create Invoice
              </button>
            </div>
          )}

          {activeTab === 'error' && (
            <div className="max-w-md mx-auto p-6 rounded-outer border border-status-error/30 bg-surface shadow-sm text-center space-y-4">
              <div className="text-status-error font-bold text-2xl">!</div>
              <h2 className="text-base font-semibold text-text-main [text-wrap:balance]">
                Failed to load invoice ledger
              </h2>
              <p className="text-xs text-text-muted">
                RFC 7807 error: Database service temporarily unavailable.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('success')}
                className="min-h-[44px] min-w-[44px] px-4 py-2 text-sm font-medium rounded-inner bg-accent text-accent-contrast hover:bg-accent-hover active:scale-[0.97] transition-[transform,background-color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Retry Request
              </button>
            </div>
          )}

          {activeTab === 'forbidden' && (
            <div className="max-w-md mx-auto p-6 rounded-outer border border-border bg-surface shadow-sm text-center space-y-4">
              <div className="text-text-muted font-mono font-bold text-xl">403</div>
              <h2 className="text-base font-semibold text-text-main [text-wrap:balance]">
                Insufficient permissions to view billing
              </h2>
              <p className="text-xs text-text-muted">
                Request the Finance Controller role from your workspace admin.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('success')}
                className="min-h-[44px] min-w-[44px] px-4 py-2 text-sm font-medium rounded-inner bg-accent text-accent-contrast hover:bg-accent-hover active:scale-[0.97] transition-[transform,background-color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Return to Overview
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Cmd+K Search Dialog */}
      {searchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Quick invoice search"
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
                aria-label="Search by invoice ID or customer name"
                placeholder="Search by invoice ID or customer..."
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="w-full text-base bg-transparent border-none outline-none focus-visible:ring-1 focus-visible:ring-accent text-text-main placeholder:text-text-muted"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="text-[10px] font-mono px-2 py-1 bg-surface-subtle border border-border rounded text-text-muted hover:text-text-main"
              >
                ESC
              </button>
            </div>
            <div className="p-2 max-h-60 overflow-auto text-xs text-text-muted space-y-1">
              {filteredInvoices.map((inv) => (
                <button
                  key={inv.id}
                  type="button"
                  onClick={() => {
                    handleSearchChange(inv.id);
                    setSearchOpen(false);
                  }}
                  className="w-full text-left p-2 rounded-inner hover:bg-surface-subtle flex items-center justify-between text-text-main focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <span className="font-medium">{inv.customer}</span>
                  <span className="font-mono tabular-nums text-text-muted">
                    ${(inv.amountCents / 100).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
