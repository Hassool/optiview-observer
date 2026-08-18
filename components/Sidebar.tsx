'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { LayoutDashboard, Users, FileText, Package, TrendingUp, Calendar, HardDrive, Settings, LogOut, Eye, Menu, X } from 'lucide-react';

const NAV = [
  { href: '/', icon: LayoutDashboard, label: 'Tableau de bord' },
  { href: '/clients', icon: Users, label: 'Clients' },
  { href: '/commandes', icon: FileText, label: 'Commandes' },
  { href: '/stock', icon: Package, label: 'Stock' },
  { href: '/finances', icon: TrendingUp, label: 'Finances' },
  { href: '/agenda', icon: Calendar, label: 'Agenda' },
  { href: '/sauvegardes', icon: HardDrive, label: 'Sauvegardes' },
  { href: '/parametres', icon: Settings, label: 'Paramètres' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  // Close sidebar on route change
  useEffect(() => { setOpen(false); }, [pathname]);

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  }

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className="sidebar-logo">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4px 0' }}>
          <img src="/optiview_logo.png" alt="OPTIVIEW" style={{ maxHeight: '5.5rem', width: 'auto', objectFit: 'contain' }} />
        </div>
      </div>

      {/* Nav */}
      <nav className="sidebar-nav">
        {NAV.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || (href !== '/' && pathname.startsWith(href));
          return (
            <Link key={href} href={href} className={`nav-link${active ? ' active' : ''}`}>
              <Icon size={17} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="sidebar-footer">
        <button onClick={logout} className="nav-link" style={{ width: '100%' }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = '#fef2f2'; (e.currentTarget as HTMLButtonElement).style.color = '#be123c'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = ''; (e.currentTarget as HTMLButtonElement).style.color = ''; }}>
          <LogOut size={17} />
          Déconnexion
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Sidebar */}
      <aside className={`sidebar${open ? ' open' : ''}`}>
        <SidebarContent />
      </aside>

      {/* Mobile overlay */}
      <div className={`sidebar-overlay${open ? ' open' : ''}`} onClick={() => setOpen(false)} />

      {/* Mobile top bar */}
      <header className="mobile-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <img src="/optiview_logo.png" alt="OPTIVIEW" style={{ height: '30px', width: 'auto', objectFit: 'contain' }} />
        </div>
        <button onClick={() => setOpen(o => !o)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#786f66', padding: 4 }}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>
    </>
  );
}

