'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff, Lock, Mail, Store, Loader2, Key, Copy, Check } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [copied, setCopied] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      setApiKey(data.apiKey);
    } catch {
      setError('Erreur de connexion.');
    } finally {
      setLoading(false);
    }
  }

  function copyKey() {
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (apiKey) {
    return (
      <div className="auth-bg">
        <div style={{ width: '100%', maxWidth: 420 }}>
          <div className="auth-card" style={{ textAlign: 'center' }}>
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <Key size={24} color="#10b981" />
            </div>
            <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 8, color: 'var(--text)' }}>Compte créé avec succès !</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 24 }}>
              Voici votre clé API. Copiez-la et collez-la dans OPTIVIEW (Paramètres → Sauvegarde en Ligne).
              <strong style={{ color: '#ef4444' }}> Elle ne sera plus affichée.</strong>
            </p>
            <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 8, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24, fontFamily: 'monospace', fontSize: 13, wordBreak: 'break-all', color: 'var(--text)' }}>
              <span style={{ flex: 1, textAlign: 'left' }}>{apiKey}</span>
              <button onClick={copyKey} className="btn-ghost" style={{ flexShrink: 0, padding: '4px 8px', color: 'var(--text-muted)' }}>
                {copied ? <Check size={16} color="#10b981"/> : <Copy size={16}/>}
              </button>
            </div>
            <button onClick={() => router.push('/')} className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
              Accéder au tableau de bord →
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-bg">
      <div style={{ width: '100%', maxWidth: 400 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
            <img src="/optiview_logo.png" alt="OPTIVIEW" style={{ maxWidth: '14rem', height: 'auto', objectFit: 'contain' }} />
          </div>
        </div>
        <div className="auth-card">
          <h1 style={{ fontSize: 20, fontWeight: 600, marginBottom: 6, color: 'var(--text)' }}>Créer un compte</h1>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 24, marginTop: 0 }}>Connectez votre optique à Observer</p>
          {error && <div className="banner-error">{error}</div>}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Nom de l'optique</label>
              <div style={{ position: 'relative' }}>
                <Store size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input type="text" required value={name} onChange={e => setName(e.target.value)} className="input" style={{ paddingLeft: 36, width: '100%', boxSizing: 'border-box' }} placeholder="Optique du Centre" />
              </div>
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Email</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="input" style={{ paddingLeft: 36, width: '100%', boxSizing: 'border-box' }} placeholder="vous@optique.com" />
              </div>
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Mot de passe</label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input type={showPw ? 'text' : 'password'} required minLength={8} value={password} onChange={e => setPassword(e.target.value)} className="input" style={{ paddingLeft: 36, paddingRight: 40, width: '100%', boxSizing: 'border-box' }} placeholder="8 caractères minimum" />
                <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4 }}>
                  {showPw ? <EyeOff size={16}/> : <Eye size={16}/>}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}>
              {loading ? <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }}/> Création...</> : 'Créer mon compte'}
            </button>
          </form>
          <p style={{ textAlign: 'center', marginTop: 20, marginBottom: 0, fontSize: 14, color: 'var(--text-muted)' }}>
            Déjà un compte ? <Link href="/login" style={{ color: 'var(--gold)', fontWeight: 500, textDecoration: 'none' }}>Se connecter</Link>
          </p>
        </div>
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
