'use client';
import { useEffect, useState } from 'react';
import { HardDrive, Download, Trash2, Loader2, CloudOff, RefreshCw } from 'lucide-react';

interface Backup {
  id: number; filename: string; sizeBytes: number; uploadedAt: string; type: string; name: string | null;
}

function fmt(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function timeAgo(dt: string) {
  const diff = Date.now() - new Date(dt).getTime();
  const h = Math.floor(diff / 3600000);
  if (h < 1) return 'il y a moins d\'1h';
  if (h < 24) return `il y a ${h}h`;
  return `il y a ${Math.floor(h / 24)} jour(s)`;
}

export default function SauvegardesPage() {
  const [backups, setBackups] = useState<Backup[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState<number | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);

  async function load() {
    setLoading(true);
    const res = await fetch('/api/backup/list');
    const data = await res.json();
    setBackups(Array.isArray(data) ? data : []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function download(backup: Backup) {
    setDownloading(backup.id);
    const res = await fetch(`/api/backup/${backup.id}`);
    const data = await res.json();
    if (data.downloadUrl) {
      const a = document.createElement('a');
      a.href = data.downloadUrl;
      a.download = backup.filename;
      a.click();
    }
    setDownloading(null);
  }

  async function remove(id: number) {
    if (!confirm('Supprimer cette sauvegarde ?')) return;
    setDeleting(id);
    await fetch(`/api/backup/${id}`, { method: 'DELETE' });
    setBackups(bs => bs.filter(b => b.id !== id));
    setDeleting(null);
  }

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: '0 0 4px', color: 'var(--text)' }}>Sauvegardes</h1>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: 0 }}>Fichiers de sauvegarde uploadés depuis OPTIVIEW</p>
        </div>
        <button onClick={load} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <RefreshCw size={14}/> Actualiser
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {Array(4).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 72, borderRadius: 10 }} />)}
        </div>
      ) : backups.length === 0 ? (
        <div className="card" style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)' }}>
          <CloudOff size={40} style={{ marginBottom: 12, opacity: 0.3 }} />
          <p style={{ margin: '0 0 6px', fontSize: 16, fontWeight: 500 }}>Aucune sauvegarde</p>
          <p style={{ margin: 0, fontSize: 14 }}>Les sauvegardes apparaîtront ici après le premier upload depuis OPTIVIEW</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {backups.map(b => (
            <div key={b.id} className="card" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 38, height: 38, borderRadius: 8, background: 'var(--surface-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <HardDrive size={18} color="var(--gold)" />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text)' }}>
                    {b.type === 'manual' && b.name ? b.name : b.filename}
                  </div>
                  {b.type === 'manual' ? (
                    <span className="badge badge-blue">Manuel</span>
                  ) : (
                    <span className="badge badge-gray">Automatique</span>
                  )}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{fmt(b.sizeBytes)} · {timeAgo(b.uploadedAt)} ({new Date(b.uploadedAt).toLocaleString('fr-FR')})</div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button onClick={() => download(b)} disabled={downloading === b.id} className="btn-secondary" style={{ padding: '7px 12px' }}>
                  {downloading === b.id ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }}/> : <Download size={14}/>}
                </button>
                <button onClick={() => remove(b.id)} disabled={deleting === b.id}
                  style={{ padding: '7px 12px', border: '1px solid #ef4444', borderRadius: 8, background: 'var(--surface)', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                  {deleting === b.id ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }}/> : <Trash2 size={14}/>}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
