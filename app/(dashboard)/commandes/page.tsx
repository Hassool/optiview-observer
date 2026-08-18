'use client';
import { useEffect, useState, useCallback } from 'react';
import { FileText, ChevronDown, ChevronUp, Filter } from 'lucide-react';

interface Invoice {
  id: number; desktopId: number; orderNumber: string; clientDesktopId: number;
  totalAmount: number; depositPaid: number; remainingBalance: number;
  deliveryStatus: string; dateCreated: string | null; notes: string | null;
}

function statusBadge(status: string) {
  if (status === 'Livré') return <span className="badge badge-green">{status}</span>;
  if (status === 'En cours') return <span className="badge badge-yellow">{status}</span>;
  return <span className="badge badge-gray">{status}</span>;
}

function fmt(n: number) {
  return new Intl.NumberFormat('fr-DZ', { minimumFractionDigits: 0 }).format(n) + ' DA';
}

export default function CommandesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [expanded, setExpanded] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page) });
    if (status) params.set('status', status);
    const res = await fetch(`/api/commandes?${params}`);
    const data = await res.json();
    setInvoices(data.invoices ?? []);
    setLoading(false);
  }, [page, status]);

  useEffect(() => { setPage(1); }, [status]);
  useEffect(() => { load(); }, [load]);

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: '0 0 4px', color: 'var(--text)' }}>Commandes</h1>
        <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: 0 }}>Bons de livraison et factures</p>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, alignItems: 'center' }}>
        <Filter size={16} color="var(--text-muted)" />
        {['', 'En cours', 'Livré'].map(s => (
          <button key={s} onClick={() => setStatus(s)}
            style={{ padding: '6px 14px', borderRadius: 999, fontSize: 13, fontWeight: 500, border: '1px solid', cursor: 'pointer', transition: 'all 0.15s',
              background: status === s ? 'var(--gold)' : 'var(--surface-hover)', color: status === s ? 'white' : 'var(--text)', borderColor: status === s ? 'var(--gold)' : 'var(--border-soft)' }}>
            {s || 'Tous'}
          </button>
        ))}
      </div>

      {/* List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {loading ? (
          Array(6).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 76, borderRadius: 10 }} />)
        ) : invoices.length === 0 ? (
          <div className="card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
            <FileText size={32} style={{ marginBottom: 8, opacity: 0.4 }} />
            <p style={{ margin: 0 }}>Aucune commande trouvée</p>
          </div>
        ) : invoices.map(inv => (
          <div key={inv.id} className="card" style={{ padding: '14px 18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
              onClick={() => setExpanded(expanded === inv.id ? null : inv.id)}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                  <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--gold)' }}>{inv.orderNumber}</span>
                  {statusBadge(inv.deliveryStatus)}
                  {inv.remainingBalance > 0 && <span className="badge badge-red">Reste {fmt(inv.remainingBalance)}</span>}
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  Total: <strong style={{ color: 'var(--text)' }}>{fmt(inv.totalAmount)}</strong>
                  {' · '}Versé: {fmt(inv.depositPaid)}
                  {inv.dateCreated && <> · {inv.dateCreated.slice(0, 10)}</>}
                </div>
              </div>
              {expanded === inv.id ? <ChevronUp size={16} color="var(--text-muted)"/> : <ChevronDown size={16} color="var(--text-muted)"/>}
            </div>
            {expanded === inv.id && inv.notes && (
              <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border-soft)', fontSize: 13, color: 'var(--text-muted)' }}>
                <strong>Notes:</strong> {inv.notes}
              </div>
            )}
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 20 }}>
        <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary">Précédent</button>
        <span style={{ padding: '9px 14px', fontSize: 14, color: 'var(--text-muted)' }}>Page {page}</span>
        <button onClick={() => setPage(p => p + 1)} disabled={invoices.length < 25} className="btn-secondary">Suivant</button>
      </div>
    </div>
  );
}
