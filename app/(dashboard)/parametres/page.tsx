'use client';
import { useEffect, useState } from 'react';
import { Settings, Key, Copy, Check, RefreshCw, Loader2 } from 'lucide-react';

export default function ParametresPage() {
  const [shopName, setShopName] = useState('');
  const [email, setEmail] = useState('');
  const [apiKey] = useState('');
  const [copied, setCopied] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [displayKey, setDisplayKey] = useState('••••••••••••••••••••••••••••••••');
  const [autoDelete, setAutoDelete] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => {
      setShopName(d.shopName ?? '');
      setEmail(d.email ?? '');
    });
    fetch('/api/settings').then(r => r.json()).then(d => {
      setAutoDelete(d.autoDeleteManualBackups ?? false);
    });
  }, []);

  function copyKey() {
    if (displayKey.includes('•')) return;
    navigator.clipboard.writeText(displayKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: '0 0 4px', color: 'var(--text)' }}>Paramètres</h1>
        <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: 0 }}>Configuration de votre compte Observer</p>
      </div>

      {/* Shop Info */}
      <div className="card" style={{ padding: 24, marginBottom: 16 }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text)' }}>
          <Settings size={18} color="var(--gold)" /> Informations du compte
        </h2>
        <div style={{ display: 'grid', gap: 14 }}>
          <div>
            <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Nom de l'optique</label>
            <input type="text" value={shopName} readOnly className="input" style={{ background: 'var(--surface-hover)' }} />
          </div>
          <div>
            <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Email</label>
            <input type="email" value={email} readOnly className="input" style={{ background: 'var(--surface-hover)' }} />
          </div>
        </div>
      </div>

      {/* API Key */}
      <div className="card" style={{ padding: 24, marginBottom: 16 }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, margin: '0 0 8px', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text)' }}>
          <Key size={18} color="var(--gold)" /> Clé API Desktop
        </h2>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '0 0 16px' }}>
          Collez cette clé dans OPTIVIEW → Paramètres → Sauvegarde en Ligne.
        </p>
        <div style={{ background: 'var(--surface-hover)', borderRadius: 8, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'monospace', fontSize: 13, color: 'var(--text)' }}>
          <span style={{ flex: 1, wordBreak: 'break-all' }}>{displayKey}</span>
          <button onClick={copyKey} className="btn-ghost" style={{ flexShrink: 0, color: 'var(--text-muted)' }}>
            {copied ? <Check size={16} color="#10b981"/> : <Copy size={16}/>}
          </button>
        </div>
        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
          Pour des raisons de sécurité, la clé est masquée. Contactez le support si vous l'avez perdue.
        </p>
      </div>

      {/* Backup Settings */}
      <div className="card" style={{ padding: 24, marginBottom: 16 }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text)' }}>
          <RefreshCw size={18} color="var(--gold)" /> Sauvegardes
        </h2>
        <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 14, color: 'var(--text)' }}>
          <input type="checkbox" checked={autoDelete} onChange={e => {
            const val = e.target.checked;
            setAutoDelete(val);
            fetch('/api/settings', { method: 'POST', body: JSON.stringify({ autoDeleteManualBackups: val }) });
          }} style={{ width: 16, height: 16, accentColor: 'var(--gold)' }} />
          Supprimer automatiquement les anciennes sauvegardes manuelles (limite de 2)
        </label>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '6px 0 0 26px' }}>
          Si désactivé, l'application de bureau vous demandera confirmation avant de remplacer la plus ancienne.
        </p>
      </div>

      {/* Instructions */}
      <div className="card" style={{ padding: 24, borderLeft: '4px solid var(--gold)' }}>
        <h2 style={{ fontSize: 15, fontWeight: 600, margin: '0 0 12px', color: 'var(--text)' }}>Comment connecter OPTIVIEW Desktop</h2>
        <ol style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: 'var(--text)', lineHeight: 1.8 }}>
          <li>Ouvrez OPTIVIEW sur votre PC</li>
          <li>Allez dans <strong style={{ color: 'var(--gold)' }}>Paramètres → Sauvegarde & Import</strong></li>
          <li>Trouvez la section <strong style={{ color: 'var(--gold)' }}>Sauvegarde en Ligne</strong></li>
          <li>Entrez l'URL du serveur : <code style={{ background: 'var(--surface-hover)', padding: '2px 6px', borderRadius: 4 }}>{process.env.NEXT_PUBLIC_APP_URL ?? 'https://votre-observer.vercel.app'}</code></li>
          <li>Collez votre clé API</li>
          <li>Cliquez sur <strong style={{ color: 'var(--gold)' }}>Sauvegarder maintenant</strong></li>
        </ol>
      </div>
    </div>
  );
}
