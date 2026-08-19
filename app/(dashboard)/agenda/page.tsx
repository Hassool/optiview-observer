'use client';
import { useEffect, useState } from 'react';
import { Calendar, Phone, MessageCircle, ChevronDown, ChevronUp } from 'lucide-react';

interface Appointment {
  id: number; type: string; appointmentDate: string | null;
  title: string | null; status: string; notes: string | null;
  clientDesktopId: number | null;
  clientName?: string | null;
  clientPhone?: string | null;
}

const statusColor: Record<string, string> = {
  'Terminé': '#10b981', 'Planifié': '#a89f91', 'Annulé': '#ef4444',
};

function StatusBadge({ status }: { status: string }) {
  const col = statusColor[status] ?? '#94a3b8';
  return <span style={{ fontSize: 11, fontWeight: 600, color: col, background: `${col}18`, border: `1px solid ${col}30`, borderRadius: 999, padding: '2px 9px' }}>{status}</span>;
}

export default function AgendaPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<'all' | 'client' | 'delivery'>('all');
  const [expanded, setExpanded] = useState<number | null>(null);

  useEffect(() => {
    fetch('/api/agenda')
      .then(async r => { const t = await r.text(); return t ? JSON.parse(t) : {}; })
      .then(d => { if (d.error) setError(d.error); else setAppointments(d.appointments ?? []); })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  // Filter appointments
  const filteredAppointments = appointments.filter(a => {
    if (filterType === 'all') return true;
    if (filterType === 'client') return a.type === 'client';
    if (filterType === 'delivery') return a.type !== 'client';
    return true;
  });

  // Group by date descending
  const grouped: Record<string, Appointment[]> = {};
  filteredAppointments.forEach(a => {
    const k = a.appointmentDate ?? 'Sans date';
    if (!grouped[k]) grouped[k] = [];
    grouped[k].push(a);
  });
  const sortedDates = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

  return (
    <div>
      <h1 className="page-title">Agenda</h1>
      <p className="page-subtitle">Rendez-vous et livraisons planifiées</p>

      <div style={{ display: 'flex', gap: 10, marginBottom: 20, alignItems: 'center' }}>
        <button onClick={() => setFilterType('all')} style={{
          padding: '8px 14px', borderRadius: 8, fontSize: 13, fontWeight: 500,
          border: '1px solid', cursor: 'pointer', transition: 'all 0.15s',
          background: filterType === 'all' ? 'var(--gold)' : 'transparent', 
          color: filterType === 'all' ? 'white' : 'var(--text)', 
          borderColor: filterType === 'all' ? 'var(--gold)' : 'var(--border-soft)',
        }}>
          Tous
        </button>
        <button onClick={() => setFilterType('client')} style={{
          padding: '8px 14px', borderRadius: 8, fontSize: 13, fontWeight: 500,
          border: '1px solid', cursor: 'pointer', transition: 'all 0.15s',
          background: filterType === 'client' ? '#c88f64' : 'transparent', 
          color: filterType === 'client' ? 'white' : 'var(--text)', 
          borderColor: filterType === 'client' ? '#c88f64' : 'var(--border-soft)',
        }}>
          Rendez-vous
        </button>
        <button onClick={() => setFilterType('delivery')} style={{
          padding: '8px 14px', borderRadius: 8, fontSize: 13, fontWeight: 500,
          border: '1px solid', cursor: 'pointer', transition: 'all 0.15s',
          background: filterType === 'delivery' ? '#10b981' : 'transparent', 
          color: filterType === 'delivery' ? 'white' : 'var(--text)', 
          borderColor: filterType === 'delivery' ? '#10b981' : 'var(--border-soft)',
        }}>
          Livraisons
        </button>
      </div>

      {loading && Array(4).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 68, borderRadius: 12, marginBottom: 8 }} />)}

      {error && <div className="banner-error">{error}</div>}

      {!loading && !error && sortedDates.length === 0 && (
        <div className="card" style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)' }}>
          <Calendar size={36} style={{ marginBottom: 12, opacity: 0.3, margin: '0 auto 12px' }} />
          <p style={{ margin: 0, fontSize: 14 }}>Aucun rendez-vous</p>
        </div>
      )}

      {sortedDates.map(date => (
        <div key={date} style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.6px', padding: '0 2px' }}>
            {date === 'Sans date' ? date : new Date(date + 'T00:00:00').toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {grouped[date].map(a => {
              const isClient = a.type === 'client';
              const title = a.title ?? (isClient ? 'Rendez-vous client' : 'Livraison stock');
              return (
                <div key={a.id} className="card card-hover" style={{ padding: '12px 16px' }}>
                  <div 
                    style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: isClient ? 'pointer' : 'default' }}
                    onClick={() => isClient && setExpanded(expanded === a.id ? null : a.id)}
                  >
                    <div style={{ width: 10, height: 10, borderRadius: '50%', flexShrink: 0,
                      background: isClient ? '#c88f64' : '#10b981',
                      boxShadow: `0 0 6px ${isClient ? '#a57245' : '#059669'}60`
                    }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text)', lineHeight: 1.4 }}>
                        {title} {isClient && a.clientName && <span style={{ color: 'var(--gold)', marginLeft: 4 }}>({a.clientName})</span>}
                      </div>
                      {a.notes && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{a.notes}</div>}
                    </div>
                    <StatusBadge status={a.status ?? 'Planifié'} />
                    {isClient && (
                      <div style={{ marginLeft: 8 }}>
                        {expanded === a.id ? <ChevronUp size={16} color="var(--text-muted)"/> : <ChevronDown size={16} color="var(--text-muted)"/>}
                      </div>
                    )}
                  </div>
                  {expanded === a.id && isClient && (
                    <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border-soft)', display: 'flex', gap: 10 }}>
                      {a.clientPhone ? (() => {
                        const formattedPhone = a.clientPhone.trim().startsWith('0') ? '+213' + a.clientPhone.trim().slice(1) : a.clientPhone.trim();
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
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}


