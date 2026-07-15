import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Truck, Package, Buildings, ArrowRight } from '@phosphor-icons/react';
import { useAuth } from '@/lib/auth';

export default function AuthPage() {
  const [params] = useSearchParams();
  const initialMode = params.get('mode') === 'register' ? 'register' : 'login';
  const initialRole = params.get('role') || 'customer';
  const initialPhone = params.get('phone') || '';

  const [mode, setMode] = useState(initialMode);
  const [role, setRole] = useState(initialRole);
  const [form, setForm] = useState({ name: '', email: '', phone: initialPhone, password: '' });
  const [loading, setLoading] = useState(false);
  const { login, register, user } = useAuth();
  const nav = useNavigate();

  useEffect(() => { if (user) nav(`/${user.role}`); }, [user, nav]);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'register') {
        const u = await register({ ...form, role });
        toast.success(`Welcome ${u.name}!`);
        nav(`/${u.role}`);
      } else {
        const u = await login(form.email, form.password);
        toast.success('Signed in');
        nav(`/${u.role}`);
      }
    } catch (e) {
      toast.error(e.response?.data?.error || e.message);
    } finally { setLoading(false); }
  };

  const fillDemo = (r) => {
    // NOTE: Password@123 is the public demo credential for the seeded demo accounts
    // (staff/customer/driver@transmaa.com). It is intentionally exposed for reviewers.
    setMode('login');
    setForm({ name: '', email: `${r}@transmaa.com`, phone: '', password: 'Password@123' });
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] grid grid-cols-1 lg:grid-cols-2 text-white">
      {/* Left side visual */}
      <div className="hidden lg:block relative bg-gradient-to-br from-black via-[#1a1a1a] to-[#FF4500]/20 p-14 overflow-hidden">
        <div className="grid-bg absolute inset-0 opacity-40" />
        <Link to="/" className="flex items-center gap-2 relative z-10">
          <div className="w-10 h-10 bg-[#FF4500] rounded-md flex items-center justify-center">
            <Truck size={22} weight="fill" color="white" />
          </div>
          <div className="font-display text-2xl font-bold tracking-tight">TRANSMAA</div>
        </Link>
        <div className="mt-24 relative z-10">
          <div className="chip chip-primary mb-4">JOIN THE NETWORK</div>
          <h2 className="font-display text-5xl font-extrabold leading-[1.05]">Book. Verify.<br/><span className="text-[#FF4500]">Deliver.</span></h2>
          <p className="text-slate-300 mt-6 max-w-md">A single platform for customers, drivers, and staff — engineered for the pace of Indian logistics.</p>
          <div className="mt-14 space-y-4 max-w-md">
            {[
              { icon: Package, label: 'For Customers', hint: 'Book verified trucks in minutes.' },
              { icon: Truck, label: 'For Drivers', hint: 'Find loads on your route.' },
              { icon: Buildings, label: 'For Staff', hint: 'Verify loads, manage operations.' },
            ].map((it, i) => (
              <div key={i} className="card bg-black/40 backdrop-blur border-white/10 flex items-center gap-4">
                <div className="w-11 h-11 rounded-lg bg-[#FF4500]/20 border border-[#FF4500]/40 flex items-center justify-center">
                  <it.icon size={22} weight="duotone" className="text-[#FF4500]" />
                </div>
                <div>
                  <div className="font-semibold">{it.label}</div>
                  <div className="text-xs text-slate-400">{it.hint}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right side form */}
      <div className="flex items-center justify-center p-6 md:p-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="mb-8">
            <div className="lg:hidden flex items-center gap-2 mb-6">
              <div className="w-9 h-9 bg-[#FF4500] rounded-md flex items-center justify-center"><Truck size={20} weight="fill" color="white" /></div>
              <div className="font-display text-xl font-bold">TRANSMAA</div>
            </div>
            <h1 className="font-display text-3xl font-bold">{mode === 'register' ? 'Create your account' : 'Welcome back'}</h1>
            <p className="text-slate-400 mt-2 text-sm">{mode === 'register' ? 'Get started with Transmaa in less than a minute.' : 'Sign in to continue to your dashboard.'}</p>
          </div>

          <div className="flex bg-[#171717] rounded-lg p-1 mb-6 border border-white/5">
            <button data-testid="auth-tab-login" onClick={() => setMode('login')} className={`flex-1 py-2 rounded-md text-sm font-semibold transition ${mode === 'login' ? 'bg-[#FF4500] text-white' : 'text-slate-400'}`}>Sign In</button>
            <button data-testid="auth-tab-register" onClick={() => setMode('register')} className={`flex-1 py-2 rounded-md text-sm font-semibold transition ${mode === 'register' ? 'bg-[#FF4500] text-white' : 'text-slate-400'}`}>Register</button>
          </div>

          {mode === 'register' && (
            <div className="mb-5">
              <div className="label">I am a</div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { v: 'customer', label: 'Customer', icon: Package },
                  { v: 'driver', label: 'Driver', icon: Truck },
                  { v: 'staff', label: 'Staff', icon: Buildings },
                ].map(r => (
                  <button key={r.v} data-testid={`auth-role-${r.v}`} type="button" onClick={() => setRole(r.v)}
                    className={`p-3 rounded-lg border text-center text-sm transition ${role === r.v ? 'border-[#FF4500] bg-[#FF4500]/10 text-white' : 'border-white/10 text-slate-400 hover:border-white/20'}`}>
                    <r.icon size={20} className="mx-auto mb-1" /> {r.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="label">Full Name</label>
                <input data-testid="auth-name" className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" />
              </div>
            )}
            <div>
              <label className="label">Email</label>
              <input data-testid="auth-email" type="email" className="input" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
            </div>
            {mode === 'register' && (
              <div>
                <label className="label">Phone</label>
                <input data-testid="auth-phone" className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 XXXXXXXXXX" />
              </div>
            )}
            <div>
              <label className="label">Password</label>
              <input data-testid="auth-password" type="password" className="input" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="At least 6 characters" />
            </div>
            <button data-testid="auth-submit" disabled={loading} type="submit" className="btn-primary w-full justify-center">
              {loading ? 'Please wait…' : (mode === 'register' ? 'Create Account' : 'Sign In')} <ArrowRight size={18} weight="bold" />
            </button>
          </form>


        </motion.div>
      </div>
    </div>
  );
}
