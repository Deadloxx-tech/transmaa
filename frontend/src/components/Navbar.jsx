import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { List, SignOut, Package, Truck, Buildings } from '@phosphor-icons/react';

export default function Navbar({ variant = 'public' }) {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  return (
    <nav className="w-full sticky top-0 z-40 backdrop-blur-md bg-black/60 border-b border-white/5">
      <div className="max-w-[1400px] mx-auto flex items-center justify-between px-6 py-4">
        <Link to={user ? `/${user.role}` : "/"} data-testid="nav-logo" className="flex items-center gap-2">
          <div className="w-9 h-9 bg-[#FF4500] rounded-md flex items-center justify-center shadow-[0_0_20px_rgba(255,69,0,0.5)]">
            <Truck size={22} weight="fill" color="white" />
          </div>
          <div className="font-display text-xl font-bold tracking-tight">TRANSMAA</div>
        </Link>

        <div className="hidden md:flex items-center gap-8 text-sm text-slate-300">
          <Link to={user ? `/${user.role}` : "/"} className="hover:text-white transition" data-testid="nav-home">Home</Link>
          {user && (
            <>
              <Link to="/marketplace" className="hover:text-white transition" data-testid="nav-marketplace">Marketplace</Link>
              <Link to="/finance-insurance" className="hover:text-white transition" data-testid="nav-finance">Finance & Insurance</Link>
              <Link to="/track" className="hover:text-white transition" data-testid="nav-track">Track Order</Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-3">
          {!user ? (
            <>
              <Link to="/auth" className="btn-ghost" data-testid="nav-signin">Sign in</Link>
              <Link to="/auth?mode=register" className="btn-primary" data-testid="nav-getstarted">Get Started</Link>
            </>
          ) : (
            <>
              <Link to={`/${user.role}`} className="btn-ghost" data-testid="nav-dashboard">
                {user.role === 'staff' ? <Buildings size={18} /> : user.role === 'driver' ? <Truck size={18} /> : <Package size={18} />}
                <span className="ml-2 capitalize">{user.role} · {user.name?.split(' ')[0]}</span>
              </Link>
              <button className="btn-ghost" onClick={() => { logout(); nav('/'); }} data-testid="nav-logout">
                <SignOut size={18} />
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
