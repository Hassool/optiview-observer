'use client';
import { useEffect, useState } from 'react';
import { Calendar } from 'lucide-react';

interface Appointment {
  id: number; type: string; appointmentDate: string | null;
  title: string | null; status: string; notes: string | null;
  clientDesktopId: number | null;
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

  useEffect(() => {
    fetch('/api/agenda')
      .then(async r => { const t = await r.text(); return t ? JSON.parse(t) : {}; })
      .then(d => { if (d.error) setError(d.error); else setAppointments(d.appointments ?? []); })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  // Group by date descending
  const grouped: Record<string, Appointment[]> = {};
  appointments.forEach(a => {
    const k = a.appointmentDate ?? 'Sans date';
    if (!grouped[k]) grouped[k] = [];
    grouped[k].push(a);
  });
  const sortedDates = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

  return (
    <div>
      <h1 className="page-title">Agenda</h1>
      <p className="page-subtitle">Rendez-vous et livraisons planifiées</p>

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
            {grouped[date].map(a => (
              <div key={a.id} className="card card-hover" style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', flexShrink: 0,
                  background: a.type === 'client' ? '#c88f64' : '#10b981',
                  boxShadow: `0 0 6px ${a.type === 'client' ? '#a57245' : '#059669'}60`
                }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {a.title ?? (a.type === 'client' ? 'Rendez-vous client' : 'Livraison stock')}
                  </div>
                  {a.notes && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{a.notes}</div>}
                </div>
                <StatusBadge status={a.status ?? 'Planifié'} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}


