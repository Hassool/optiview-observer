'use client';
import { useEffect, useState } from 'react';
import { TrendingUp, Users, FileText, Package, Clock, AlertTriangle, Wifi, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface Stats {
  todayOrders: number;
  monthRevenue: number;
  lastMonthRevenue: number;
  totalClients: number;
  pendingDeliveries: number;
  totalOutstanding: number;
  monthExpenses: number;
  lowStockItems: number;
  lastBackupAt: string | null;
  paymentMethods: { method: string; total: string }[];
}

function StatCard({ title, value, icon: Icon, color, sub, trend }: {
  title: string; value: string; icon: React.ElementType; color: string; sub?: string; trend?: 'up' | 'down' | null;
}) {
  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border-soft)', borderRadius: 12, padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '0 0 6px', fontWeight: 500 }}>{title}</p>
          <p style={{ fontSize: 26, fontWeight: 700, margin: '0 0 4px', color: 'var(--text)', letterSpacing: '-0.5px' }}>{value}</p>
          {sub && <p style={{ fontSize: 12, color: 'var(--text-dim)', margin: 0 }}>{sub}</p>}
        </div>
        <div style={{ width: 40, height: 40, borderRadius: 10, background: color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Icon size={20} color={color} />
        </div>
      </div>
      {trend && (
        <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: trend === 'up' ? '#10b981' : '#ef4444' }}>
          {trend === 'up' ? <ArrowUpRight size={14}/> : <ArrowDownRight size={14}/>}
          vs mois dernier
        </div>
      )}
    </div>
  );
}

function fmt(n: number) {
  return new Intl.NumberFormat('fr-DZ', { style: 'currency', currency: 'DZD', minimumFractionDigits: 0 }).format(n);
}

function timeAgo(dt: string) {
  const diff = Date.now() - new Date(dt).getTime();
  const h = Math.floor(diff / 3600000);
  if (h < 1) return 'il y a moins d\'1h';
  if (h < 24) return `il y a ${h}h`;
  return `il y a ${Math.floor(h / 24)} jour(s)`;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/dashboard/stats')
      .then(async r => {
        const text = await r.text();
        if (!text) throw new Error("Empty response from server");
        try { return JSON.parse(text); }
        catch (e) { throw new Error("Invalid JSON response: " + text.slice(0, 50)); }
      })
      .then(data => {
        if (data.error) {
          setError(data.error);
        } else {
          setStats(data);
        }
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div>
        <div style={{ marginBottom: 24 }}>
          <div className="skeleton" style={{ width: 200, height: 28, marginBottom: 8, background: 'var(--border-soft)' }} />
          <div className="skeleton" style={{ width: 300, height: 18, background: 'var(--border-soft)' }} />
        </div>
        <div className="stat-grid" style={{ display: 'grid', gap: 16 }}>
          {Array(6).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 110, background: 'var(--surface)', borderRadius: 12, border: '1px solid var(--border-soft)' }} />)}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border-soft)', borderRadius: 12, padding: 20, borderLeft: '4px solid #ef4444' }}>
        <h2 style={{ color: '#ef4444', margin: '0 0 8px', fontSize: 16, fontWeight: 600 }}>Erreur de chargement</h2>
        <p style={{ margin: 0, fontSize: 14, color: 'var(--text)' }}>{error}</p>
        <p style={{ marginTop: 8, fontSize: 12, color: 'var(--text-muted)' }}>Vérifiez les identifiants de base de données (DATABASE_URL).</p>
      </div>
    );
  }

  if (!stats) return null;

  const revenueGrowth = stats.lastMonthRevenue > 0
    ? ((stats.monthRevenue - stats.lastMonthRevenue) / stats.lastMonthRevenue) > 0 ? 'up' : 'down'
    : null;

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: '0 0 4px', color: 'var(--text)' }}>Tableau de bord</h1>
        <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: 0 }}>
          {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Last backup banner */}
      <div className="banner-info" style={{ padding: '12px 18px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10, borderLeft: '4px solid var(--gold)' }}>
        <Wifi size={16} color="var(--gold)" />
        <span style={{ fontSize: 13, color: 'var(--text)' }}>
          Dernière sauvegarde : <strong>{stats.lastBackupAt ? timeAgo(stats.lastBackupAt) : 'Aucune sauvegarde'}</strong>
        </span>
      </div>

      {/* KPI Grid */}
      <div className="stat-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16, marginBottom: 20 }}>
        <StatCard title="Commandes aujourd'hui" value={String(stats.todayOrders)} icon={FileText} color="#c88f64" />
        <StatCard title="CA ce mois" value={fmt(stats.monthRevenue)} icon={TrendingUp} color="#10b981" trend={revenueGrowth as 'up' | 'down' | null}
          sub={`Mois dernier: ${fmt(stats.lastMonthRevenue)}`} />
        <StatCard title="Clients actifs" value={String(stats.totalClients)} icon={Users} color="#a89f91" />
        <StatCard title="Livraisons en cours" value={String(stats.pendingDeliveries)} icon={Clock} color="#f59e0b" />
        <StatCard title="Restes à payer" value={fmt(stats.totalOutstanding)} icon={AlertTriangle} color="#ef4444" />
        <StatCard title="Stock faible" value={String(stats.lowStockItems) + ' articles'} icon={Package} color="#f97316" sub="stock ≤ 2" />
      </div>

      {/* Payment methods */}
      {stats.paymentMethods.length > 0 && (
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border-soft)', borderRadius: 12, padding: 20 }}>
          <h2 style={{ fontSize: 15, fontWeight: 600, margin: '0 0 16px', color: 'var(--text)' }}>Paiements — 7 derniers jours</h2>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {stats.paymentMethods.map(m => (
              <div key={m.method} style={{ background: 'var(--border-soft)', borderRadius: 10, padding: '10px 16px', minWidth: 120 }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{m.method ?? 'Non spécifié'}</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)' }}>{fmt(Number(m.total))}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
