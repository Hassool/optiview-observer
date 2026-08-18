'use client';
import { useEffect, useState, useCallback } from 'react';
import { Search, Package, AlertTriangle } from 'lucide-react';

interface Item {
  id: number; desktopId: number; name: string; itemType: string | null; category: string | null;
  subCategory: string | null; defaultPrice: number; purchasePrice: number; stockCount: number; isArchived: boolean;
}

function fmt(n: number) { return new Intl.NumberFormat('fr-DZ', { minimumFractionDigits: 0 }).format(n) + ' DA'; }

export default function StockPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [lowStock, setLowStock] = useState(false);
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ search, page: String(page), lowStock: String(lowStock) });
    const res = await fetch(`/api/stock?${params}`);
    const data = await res.json();
    setItems(data.items ?? []);
    setLoading(false);
  }, [search, page, lowStock]);

  useEffect(() => { setPage(1); }, [search, lowStock]);
  useEffect(() => { load(); }, [load]);

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: '0 0 4px', color: 'var(--text)' }}>Stock</h1>
        <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: 0 }}>Inventaire de votre optique</p>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 20, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 240 }}>
          <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)}
            className="input" style={{ paddingLeft: 36 }} placeholder="Rechercher un article..." />
        </div>
        <button onClick={() => setLowStock(!lowStock)} style={{
          display: 'flex', alignItems: 'center', gap: 6, padding: '9px 14px', borderRadius: 8, fontSize: 13, fontWeight: 500,
          border: '1px solid', cursor: 'pointer', transition: 'all 0.15s',
          background: lowStock ? 'var(--gold)' : 'var(--surface-hover)', color: lowStock ? 'white' : 'var(--text)', borderColor: lowStock ? 'var(--gold)' : 'var(--border-soft)',
        }}>
          <AlertTriangle size={14}/> Stock faible
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
        {loading ? (
          Array(9).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 110, borderRadius: 10 }} />)
        ) : items.length === 0 ? (
          <div className="card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', gridColumn: '1 / -1' }}>
            <Package size={32} style={{ marginBottom: 8, opacity: 0.4 }} />
            <p style={{ margin: 0 }}>Aucun article trouvé</p>
          </div>
        ) : items.map(item => (
          <div key={item.id} className="card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
              <div style={{ flex: 1, marginRight: 8 }}>
                <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text)', marginBottom: 2 }}>{item.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.category ?? item.itemType ?? '—'}{item.subCategory ? ` · ${item.subCategory}` : ''}</div>
              </div>
              <div style={{
                padding: '3px 10px', borderRadius: 999, fontSize: 12, fontWeight: 700,
                background: item.stockCount <= 0 ? 'rgba(239, 68, 68, 0.1)' : item.stockCount <= 2 ? 'rgba(245, 158, 11, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                color: item.stockCount <= 0 ? '#ef4444' : item.stockCount <= 2 ? '#f59e0b' : '#10b981',
              }}>
                {item.stockCount} en stock
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <span style={{ color: 'var(--text-muted)' }}>Vente: <strong style={{ color: 'var(--text)' }}>{fmt(item.defaultPrice)}</strong></span>
              <span style={{ color: 'var(--text-muted)' }}>Achat: {fmt(item.purchasePrice)}</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 20 }}>
        <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary">Précédent</button>
        <span style={{ padding: '9px 14px', fontSize: 14, color: 'var(--text-muted)' }}>Page {page}</span>
        <button onClick={() => setPage(p => p + 1)} disabled={items.length < 30} className="btn-secondary">Suivant</button>
      </div>
    </div>
  );
}
