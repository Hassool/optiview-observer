'use client';
import { useEffect, useState, useCallback } from 'react';
import { Search, User, Phone, Building2, ChevronDown, ChevronUp, MessageCircle } from 'lucide-react';
import { useDebounce } from 'use-debounce';

interface Client {
  id: number; desktopId: number; fullName: string; phone: string | null;
  societe: string | null; hasChifaCard: boolean; isArchived: boolean;
}

export default function ClientsPage() {
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebounce(search, 300);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ search: debouncedSearch, page: String(page) });
    const res = await fetch(`/api/clients?${params}`);
    const data = await res.json();
    setClients(data.clients ?? []);
    setLoading(false);
  }, [debouncedSearch, page]);

  useEffect(() => { setPage(1); }, [debouncedSearch]);
  useEffect(() => { load(); }, [load]);

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: '0 0 4px', color: 'var(--text)' }}>Clients</h1>
        <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: 0 }}>Répertoire de vos clients</p>
      </div>

      {/* Search */}
      <div style={{ position: 'relative', maxWidth: 400, marginBottom: 20 }}>
        <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input type="text" value={search} onChange={e => setSearch(e.target.value)}
          className="input" style={{ paddingLeft: 36 }} placeholder="Rechercher par nom ou téléphone..." />
      </div>

      {/* List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {loading ? (
          Array(6).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 68, borderRadius: 10 }} />)
        ) : clients.length === 0 ? (
          <div className="card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
            <User size={32} style={{ marginBottom: 8, opacity: 0.4 }} />
            <p style={{ margin: 0 }}>Aucun client trouvé</p>
          </div>
        ) : clients.map(c => (
          <div key={c.id} className="card" style={{ padding: '14px 18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
              onClick={() => setExpanded(expanded === c.id ? null : c.id)}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'var(--surface-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <User size={18} color="var(--gold)" />
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text)' }}>{c.fullName}</div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 2, fontSize: 13, color: 'var(--text-muted)', alignItems: 'center' }}>
                    {c.phone && <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Phone size={12}/>{c.phone}</span>}
                    {c.societe && <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Building2 size={12}/>{c.societe}</span>}
                    {c.hasChifaCard && <span className="badge badge-primary">Chifa</span>}
                  </div>
                </div>
              </div>
              {expanded === c.id ? <ChevronUp size={16} color="var(--text-muted)"/> : <ChevronDown size={16} color="var(--text-muted)"/>}
            </div>
            {expanded === c.id && (
              <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border-soft)', display: 'flex', gap: 10 }}>
                {c.phone ? (() => {
                  const formattedPhone = c.phone.trim().startsWith('0') ? '+213' + c.phone.trim().slice(1) : c.phone.trim();
                  const cleanPhone = formattedPhone.replace(/[\s-]/g, '');
                  return (
                    <>
                      <a href={`tel:${cleanPhone}`} className="btn-primary" style={{ flex: 1, justifyContent: 'center', textDecoration: 'none' }}>
                        <Phone size={16} /> Appeler
                      </a>
                      <a href={`https://wa.me/${cleanPhone.replace('+', '')}`} target="_blank" rel="noopener noreferrer" style={{ flex: 1, justifyContent: 'center', display: 'flex', alignItems: 'center', gap: 6, background: '#25D366', color: 'white', padding: '10px 20px', borderRadius: 12, fontSize: 14, fontWeight: 600, textDecoration: 'none', transition: 'opacity 0.15s', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }} onMouseOver={e => e.currentTarget.style.opacity = '0.9'} onMouseOut={e => e.currentTarget.style.opacity = '1'}>
                        <MessageCircle size={16} /> WhatsApp
                      </a>
                    </>
                  );
                })() : (
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>Aucun numéro de téléphone disponible</p>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Pagination */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 20 }}>
        <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary">Précédent</button>
        <span style={{ padding: '9px 14px', fontSize: 14, color: 'var(--text-muted)' }}>Page {page}</span>
        <button onClick={() => setPage(p => p + 1)} disabled={clients.length < 25} className="btn-secondary">Suivant</button>
      </div>
    </div>
  );
}
