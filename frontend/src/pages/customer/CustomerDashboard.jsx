import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '@/lib/api';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/lib/auth';
import { Package, Plus, MapPin, Truck, CheckCircle, Clock } from '@phosphor-icons/react';

const STATUS_COLORS = {
  waiting_verification: 'chip-warn',
  verified: 'chip-info',
  accepted: 'chip-info',
  picked_up: 'chip-info',
  on_the_way: 'chip-primary',
  delivered: 'chip-ok',
  rejected: 'chip-err',
  cancelled: 'chip-err',
};

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({});
  const [orders, setOrders] = useState([]);

  const load = useCallback(async () => {
    const [s, o] = await Promise.all([api.get('/stats/dashboard'), api.get('/orders')]);
    setStats(s.data); setOrders(o.data);
  }, []);
  useEffect(() => { load(); }, [load]);

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      <Navbar />
      <div className="max-w-[1400px] mx-auto px-6 py-10">
        <div className="flex justify-between items-end mb-8 flex-wrap gap-4">
          <div>
            <div className="chip chip-primary mb-2">CUSTOMER</div>
            <h1 className="font-display text-3xl md:text-4xl font-bold">Hi {user?.name?.split(' ')[0]} 👋</h1>
            <div className="text-slate-400 mt-1">Ready to move something today?</div>
          </div>
          <Link to="/customer/book" className="btn-primary" data-testid="btn-new-order"><Plus weight="bold" /> Book a Truck</Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <Stat label="Total Orders" value={stats.total || 0} icon={Package} accent="text-[#FF4500]" />
          <Stat label="Active" value={stats.active || 0} icon={Truck} accent="text-[#FACC15]" />
          <Stat label="Delivered" value={stats.delivered || 0} icon={CheckCircle} accent="text-[#22C55E]" />
        </div>

        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-display text-xl font-bold">Your Orders</h2>
            <div className="text-xs text-slate-400">{orders.length} total</div>
          </div>
          {orders.length === 0 && <div className="text-slate-500 py-12 text-center">No orders yet. Start by booking your first truck.</div>}
          <div className="space-y-3">
            {orders.map(o => (
              <Link to={`/customer/orders/${o._id}`} key={o._id} className="block p-4 border border-white/5 rounded-lg hover:border-[#FF4500]/40 transition" data-testid={`order-row-${o._id}`}>
                <div className="flex justify-between items-center flex-wrap gap-3">
                  <div className="flex-1 min-w-[200px]">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs text-[#FF4500]">{o.awb}</span>
                      <span className={`chip ${STATUS_COLORS[o.status]}`}>{o.status.replace(/_/g, ' ')}</span>
                    </div>
                    <div className="font-semibold mt-2">{o.pickup?.city} → {o.drop?.city}</div>
                    <div className="text-xs text-slate-400 mt-1">{o.truckType} · {o.goodsType} · {o.distanceKm} km</div>
                  </div>
                  <div className="text-right">
                    <div className="font-display text-lg font-bold text-[#FF4500]">₹{o.finalPrice || o.estimatedPrice}</div>
                    <div className="text-xs text-slate-400">{o.shiftDate}</div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, icon: I, accent }) {
  return (
    <div className="card">
      <div className="flex justify-between items-start">
        <div>
          <div className="label mb-2">{label}</div>
          <div className={`font-display text-4xl font-extrabold ${accent}`}>{value}</div>
        </div>
        <I size={32} weight="duotone" className={accent} />
      </div>
    </div>
  );
}
