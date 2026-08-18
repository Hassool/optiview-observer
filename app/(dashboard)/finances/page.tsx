'use client';
import { useEffect, useState } from 'react';

interface Payment {
  id: number; amount: number; datePaid: string | null;
  method: string | null; notes: string | null;
  orderNumber: string | null; clientName: string | null; createdBy: string | null;
}
interface Expense {
  id: number; date: string | null; category: string | null;
  amount: number; method: string | null; notes: string | null;
}

function fmt(n: number) {
  return new Intl.NumberFormat('fr-DZ', { minimumFractionDigits: 0 }).format(n) + ' DA';
}

const methodColors: Record<string, string> = {
  'Espèces': '#10b981', 'ESPÈCES': '#10b981',
  'Chèque': '#8b5cf6', 'CHÈQUE': '#8b5cf6',
  'Carte CIB': '#f59e0b', 'CARTE CIB': '#f59e0b',
  'Virement': '#c88f64', 'VIREMENT': '#c88f64',
};
function Badge({ label }: { label: string }) {
  const col = methodColors[label] ?? '#94a3b8';
  return (
    <span style={{ fontSize: 10, fontWeight: 700, color: col, background: `${col}18`, border: `1.5px solid ${col}30`, borderRadius: 5, padding: '2px 7px', textTransform: 'uppercase', letterSpacing: '0.5px', flexShrink: 0, whiteSpace: 'nowrap' }}>
      {label}
    </span>
  );
}

function groupByDate<T extends { datePaid?: string | null; date?: string | null }>(items: T[], key: 'datePaid' | 'date') {
  const map: Record<string, T[]> = {};
  for (const item of items) {
    const d = item[key] ?? 'Sans date';
    if (!map[d]) map[d] = [];
    map[d].push(item);
  }
  return Object.entries(map).sort(([a], [b]) => b.localeCompare(a));
}

export default function FinancesPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<'payments' | 'expenses'>('payments');

  useEffect(() => {
    fetch('/api/finances')
      .then(async r => {
        const text = await r.text();
        if (!text) throw new Error('Empty response');
        return JSON.parse(text);
      })
      .then(d => {
        if (d.error) { setError(d.error); return; }
        setPayments(d.payments ?? []);
        setExpenses(d.expenses ?? []);
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div>
      <div className="skeleton" style={{ height: 28, width: 200, marginBottom: 8 }} />
      {Array(4).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 70, borderRadius: 10, marginBottom: 8 }} />)}
    </div>
  );

  if (error) return (
    <div className="card" style={{ padding: 20, borderLeft: '4px solid #ef4444' }}>
      <strong style={{ color: '#ef4444' }}>Erreur</strong>
      <p style={{ margin: '8px 0 0', fontSize: 14 }}>{error}</p>
    </div>
  );

  const groupedPayments = groupByDate(payments, 'datePaid');
  const groupedExpenses = groupByDate(expenses, 'date');

  return (
    <div>
      <h1 className="page-title">Finances</h1>
      <p className="page-subtitle">Historique des encaissements et dépenses</p>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {(['payments', 'expenses'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            style={{ padding: '8px 18px', borderRadius: 8, border: tab === t ? '1px solid var(--gold)' : '1px solid var(--border-soft)', cursor: 'pointer', fontWeight: 600, fontSize: 13, fontFamily: 'inherit',
              background: tab === t ? '#c88f6412' : 'var(--surface-hover)', color: tab === t ? 'var(--gold)' : 'var(--text-muted)',
              transition: 'all 0.15s' }}>
            {t === 'payments' ? `Encaissements (${payments.length})` : `Dépenses (${expenses.length})`}
          </button>
        ))}
      </div>

      {tab === 'payments' && (
        groupedPayments.length === 0
          ? <div className="card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Aucun encaissement</div>
          : groupedPayments.map(([date, rows]) => {
            const dayTotal = rows.reduce((s, r) => s + (r.amount ?? 0), 0);
            return (
              <div key={date} style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 2px', marginBottom: 6, borderBottom: '1px solid var(--border-soft)' }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{date}</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#10b981' }}>+{fmt(dayTotal)}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {rows.map(p => (
                    <div key={p.id} className="card card-hover" style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 12 }}>
                      <Badge label={p.method ?? 'N/A'} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: 13.5, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.clientName ?? '—'}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{p.orderNumber} · {p.notes ?? 'Versement'}</div>
                      </div>
                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{p.createdBy ?? ''}</div>
                        <div style={{ fontWeight: 700, color: '#10b981', fontSize: 13 }}>+{fmt(p.amount ?? 0)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
      )}

      {tab === 'expenses' && (
        groupedExpenses.length === 0
          ? <div className="card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Aucune dépense</div>
          : groupedExpenses.map(([date, rows]) => {
            const dayTotal = rows.reduce((s, r) => s + (r.amount ?? 0), 0);
            return (
              <div key={date} style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 2px', marginBottom: 6, borderBottom: '1px solid var(--border-soft)' }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{date}</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#ef4444' }}>-{fmt(dayTotal)}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {rows.map(e => (
                    <div key={e.id} className="card card-hover" style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 12 }}>
                      <Badge label={e.category ?? 'Autre'} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: 13.5, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{e.notes || e.category || '—'}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{e.method ?? ''}</div>
                      </div>
                      <div style={{ fontWeight: 700, color: '#ef4444', fontSize: 13, flexShrink: 0 }}>-{fmt(e.amount ?? 0)}</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
      )}
    </div>
  );
}

