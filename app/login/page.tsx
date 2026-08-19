'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Lock, Mail, Loader2, LifeBuoy, X, Phone, Clock, MessageCircle } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSupportModal, setShowSupportModal] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      router.push('/');
    } catch {
      setError('Erreur de connexion.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="login-shell">

        {/* ── Left: brand panel ────────────────────────────────── */}
        <div className="login-brand">
          {/* Concentric lens rings – decorative SVG */}
          <div className="lens-rings" aria-hidden="true">
            <svg viewBox="0 0 600 600" fill="none">
              <circle cx="300" cy="300" r="120" stroke="var(--gold)" strokeWidth="1" opacity=".12"/>
              <circle cx="300" cy="300" r="180" stroke="var(--gold)" strokeWidth=".7" opacity=".09"/>
              <circle cx="300" cy="300" r="250" stroke="var(--gold)" strokeWidth=".5" opacity=".06"/>
              <circle cx="300" cy="300" r="290" stroke="var(--gold)" strokeWidth=".35" opacity=".04"/>
            </svg>
          </div>

          <div className="brand-content">
            <img
              src="/optiview_logo.png"
              alt="OPTIVIEW"
              className="brand-logo-main"
            />

            <div className="brand-divider" />

            <div className="brand-lockup">
              <span className="brand-made-by">Made by</span>
              <img
                src="/realtexh_logo.png"
                alt="Realtexh"
                className="brand-logo-sub"
              />
              <span className="brand-tagline">
                Realtexh for real solutions
              </span>
            </div>
          </div>
        </div>

        {/* ── Right: sign-in panel ────────────────────────────── */}
        <div className="login-form-panel">
          {/* Focus ring behind card */}
          <div className="focus-ring-bg" aria-hidden="true" />

          <div className="login-card">
            <span className="login-label">Bienvenue</span>
            <h1 className="login-heading">Connexion</h1>
            <p className="login-sub">Accédez à votre tableau de bord</p>

            {error && <div className="banner-error" style={{ marginBottom: 20 }}>{error}</div>}

            <form onSubmit={handleSubmit} className="login-form">
              <div className="field">
                <label>Email</label>
                <div className="input-wrap">
                  <Mail size={17} className="input-icon" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="vous@optique.com"
                  />
                </div>
              </div>

              <div className="field">
                <label>Mot de passe</label>
                <div className="input-wrap">
                  <Lock size={17} className="input-icon" />
                  <input
                    type={showPw ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Votre mot de passe"
                  />
                  <button
                    type="button"
                    className="pw-toggle"
                    onClick={() => setShowPw(!showPw)}
                  >
                    {showPw ? <EyeOff size={17}/> : <Eye size={17}/>}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="login-submit">
                {loading
                  ? <><Loader2 size={18} className="spin-icon"/> Connexion…</>
                  : 'Se connecter'}
              </button>
            </form>

            <p className="login-support-text">
              Un problème ?{' '}
              <button onClick={() => setShowSupportModal(true)}>
                Contacter le support
              </button>
            </p>
          </div>
        </div>
      </div>

      {/* ── Support modal ──────────────────────────────────── */}
      {showSupportModal && (
        <div className="modal-overlay" onClick={() => setShowSupportModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <LifeBuoy size={22} color="var(--gold)" strokeWidth={2} />
                <h2>Support &amp; Assistance</h2>
              </div>
              <button onClick={() => setShowSupportModal(false)} className="modal-close">
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              <div className="info-row">
                <div className="info-icon"><Phone size={18} /></div>
                <div>
                  <span className="info-label">Téléphone</span>
                  <span className="info-value">+213 549 01 54 27</span>
                </div>
              </div>
              <div className="info-row">
                <div className="info-icon"><Clock size={18} /></div>
                <div>
                  <span className="info-label">Horaires</span>
                  <span className="info-value">8:30AM – 5PM</span>
                </div>
              </div>
              <div className="info-row">
                <div className="info-icon"><Mail size={18} /></div>
                <div>
                  <span className="info-label">Email</span>
                  <span className="info-value">social-media@realtexh.com</span>
                </div>
              </div>

              <div className="cta-pair">
                <a href="https://wa.me/213549015427" target="_blank" rel="noopener noreferrer" className="cta-card cta-wa">
                  <MessageCircle size={26} />
                  <span>WhatsApp</span>
                </a>
                <a href="mailto:social-media@realtexh.com" className="cta-card cta-email">
                  <Mail size={26} />
                  <span>Email</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Scoped styles ──────────────────────────────────── */}
      <style>{`
        /* ---------- shell ---------- */
        .login-shell {
          display: flex;
          min-height: 100dvh;
          background: #f7f2eb;
          overflow: hidden;
        }
        @media (max-width: 820px) {
          .login-shell { flex-direction: column; }
          .login-brand { min-height: 280px; border-right: none !important; border-bottom: 1px solid var(--border-soft); }
          .login-form-panel { min-height: auto; padding: 32px 20px 48px; }
          .focus-ring-bg { display: none; }
        }

        /* ---------- left brand ---------- */
        .login-brand {
          flex: 1 1 46%;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 48px 40px;
          background:
            linear-gradient(
              160deg,
              #fdf8f2 0%,
              #f5ece0 40%,
              #efe5d6 100%
            );
          border-right: 1px solid var(--border-soft);
          overflow: hidden;
        }
        .lens-rings {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          pointer-events: none;
        }
        .lens-rings svg {
          width: 110%;
          height: 110%;
          animation: lens-rotate 90s linear infinite;
        }
        @keyframes lens-rotate { to { transform: rotate(360deg); } }

        .brand-content {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 36px;
        }
        .brand-logo-main {
          width: 220px;
          max-width: 60vw;
          height: auto;
          filter: drop-shadow(0 8px 24px rgba(160,100,59,.18));
        }

        .brand-divider {
          width: 48px;
          height: 2px;
          border-radius: 1px;
          background: var(--gold);
          opacity: .35;
        }

        .brand-lockup {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
        }
        .brand-made-by {
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 3.5px;
          color: var(--text-dim);
        }
        .brand-logo-sub {
          width: 180px;
          max-width: 50vw;
          height: auto;
          opacity: .85;
        }
        .brand-tagline {
          font-size: 13px;
          font-weight: 500;
          letter-spacing: .3px;
          color: var(--gold);
          font-style: italic;
        }

        /* ---------- right form ---------- */
        .login-form-panel {
          flex: 1 1 54%;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 48px 40px;
          background:
            radial-gradient(
              ellipse 70% 60% at 50% 50%,
              #fdf9f4 0%,
              #f7f2eb 100%
            );
        }

        /* large focus ring behind card */
        .focus-ring-bg {
          position: absolute;
          width: 520px;
          height: 520px;
          border-radius: 50%;
          border: 1.5px solid var(--gold);
          opacity: .08;
          pointer-events: none;
          filter: blur(1.5px);
          animation: focus-pulse 6s ease-in-out infinite alternate;
        }
        @keyframes focus-pulse {
          0%   { transform: scale(.96); opacity: .06; }
          100% { transform: scale(1.04); opacity: .11; }
        }

        /* ---------- card ---------- */
        .login-card {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 400px;
          background: #fffdfb;
          border: 1px solid var(--border-soft);
          border-radius: 20px;
          padding: 40px 36px 36px;
          box-shadow:
            0 1px 3px rgba(44,30,21,.04),
            0 8px 24px rgba(44,30,21,.08),
            0 24px 48px -12px rgba(160,100,59,.10);
        }
        .login-label {
          display: block;
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 2.5px;
          color: var(--gold);
          margin-bottom: 6px;
        }
        .login-heading {
          font-size: 28px;
          font-weight: 800;
          color: var(--text);
          margin: 0 0 6px;
          letter-spacing: -.3px;
        }
        .login-sub {
          font-size: 14px;
          color: var(--text-muted);
          margin: 0 0 28px;
        }

        /* ---------- form ---------- */
        .login-form {
          display: flex;
          flex-direction: column;
          gap: 22px;
        }
        .field label {
          display: block;
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: var(--text-dim);
          margin-bottom: 8px;
        }
        .input-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }
        .input-icon {
          position: absolute;
          left: 14px;
          color: var(--text-dim);
          pointer-events: none;
          transition: color .2s;
        }
        .input-wrap input {
          width: 100%;
          padding: 13px 14px 13px 44px;
          font-size: 15px;
          font-family: inherit;
          color: var(--text);
          background: var(--surface-2);
          border: 1.5px solid var(--border-soft);
          border-radius: 14px;
          outline: none;
          transition: border-color .25s, box-shadow .25s, background .25s;
          box-sizing: border-box;
        }
        .input-wrap input::placeholder { color: var(--text-dim); opacity: .6; }
        .input-wrap input:focus {
          background: #fffefb;
          border-color: var(--gold);
          box-shadow:
            0 0 0 3.5px rgba(200,143,100,.12),
            0 0 0 7px rgba(200,143,100,.05);
        }
        .input-wrap:focus-within .input-icon { color: var(--gold); }

        .pw-toggle {
          position: absolute;
          right: 12px;
          background: none;
          border: none;
          cursor: pointer;
          color: var(--text-dim);
          padding: 4px;
          display: flex;
          transition: color .15s;
        }
        .pw-toggle:hover { color: var(--text); }

        /* ---------- submit ---------- */
        .login-submit {
          width: 100%;
          margin-top: 6px;
          padding: 13px;
          font-size: 15px;
          font-weight: 700;
          font-family: inherit;
          letter-spacing: .3px;
          color: #fff;
          background: linear-gradient(135deg, var(--gold) 0%, var(--gold-dark) 100%);
          border: none;
          border-radius: 14px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: opacity .15s, transform .15s;
          box-shadow:
            0 2px 8px rgba(152,93,51,.25),
            inset 0 1px 0 rgba(255,255,255,.15);
        }
        .login-submit:hover:not(:disabled) { opacity: .92; transform: translateY(-1px); }
        .login-submit:active:not(:disabled) { transform: translateY(0); }
        .login-submit:disabled { opacity: .6; cursor: not-allowed; }

        .spin-icon { animation: spin .8s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* ---------- support text ---------- */
        .login-support-text {
          text-align: center;
          margin: 24px 0 0;
          font-size: 13px;
          color: var(--text-muted);
        }
        .login-support-text button {
          background: none;
          border: none;
          color: var(--gold);
          font-weight: 600;
          font-size: 13px;
          font-family: inherit;
          cursor: pointer;
          padding: 0;
          text-decoration: none;
          border-bottom: 1px solid transparent;
          transition: border-color .15s;
        }
        .login-support-text button:hover {
          border-bottom-color: var(--gold);
        }

        /* ---------- modal ---------- */
        .modal-overlay {
          position: fixed; inset: 0;
          background: rgba(44,30,21,.45);
          backdrop-filter: blur(4px);
          z-index: 100;
          display: flex; align-items: center; justify-content: center;
          padding: 20px;
        }
        .modal-box {
          background: #fffdfb;
          width: 100%; max-width: 420px;
          border-radius: 18px;
          box-shadow: 0 20px 60px -12px rgba(44,30,21,.3);
          overflow: hidden;
        }
        .modal-header {
          padding: 20px 24px;
          display: flex; align-items: center; justify-content: space-between;
          border-bottom: 1px solid var(--border-soft);
        }
        .modal-header h2 {
          font-size: 17px; font-weight: 700; color: var(--text); margin: 0;
        }
        .modal-close {
          background: none; border: none; cursor: pointer; color: var(--text-muted);
          padding: 4px; display: flex; border-radius: 8px; transition: background .15s;
        }
        .modal-close:hover { background: var(--surface-2); }
        .modal-body { padding: 20px 24px 24px; display: flex; flex-direction: column; gap: 10px; }

        .info-row {
          display: flex; align-items: center; gap: 14px;
          padding: 14px 16px; border-radius: 12px;
          background: var(--surface-2); border: 1px solid var(--border-soft);
        }
        .info-icon {
          width: 38px; height: 38px; border-radius: 10px;
          background: #fffdfb; display: flex; align-items: center; justify-content: center;
          color: var(--gold); flex-shrink: 0;
          border: 1px solid var(--border-soft);
        }
        .info-label {
          display: block; font-size: 10px; font-weight: 700;
          text-transform: uppercase; letter-spacing: .6px;
          color: var(--text-dim); margin-bottom: 1px;
        }
        .info-value { display: block; font-size: 14px; font-weight: 600; color: var(--text); }

        .cta-pair { display: flex; gap: 10px; margin-top: 8px; }
        .cta-card {
          flex: 1;
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          gap: 8px; padding: 22px 12px; border-radius: 14px;
          text-decoration: none; font-size: 12px; font-weight: 700; letter-spacing: .4px;
          text-transform: uppercase; transition: all .2s; cursor: pointer;
          border: 1.5px solid var(--border-soft); background: #fffdfb;
        }
        .cta-wa { color: #25D366; }
        .cta-wa:hover { border-color: #25D366; background: #f0fdf4; }
        .cta-email { color: var(--gold); }
        .cta-email:hover { border-color: var(--gold); background: var(--gold-bg); }
      `}</style>
    </>
  );
}
