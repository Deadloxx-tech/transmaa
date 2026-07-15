import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '@/lib/api';
import Navbar from '@/components/Navbar';
import { ArrowLeft, Package, Truck, CheckCircle, CurrencyInr, User, Clock } from '@phosphor-icons/react';

const STATUS_COLORS = {
  waiting_verification: 'chip-warn',
  verified:   'chip-info',
  accepted:   'chip-info',
  picked_up:  'chip-info',
  on_the_way: 'chip-primary',
  delivered:  'chip-ok',
  rejected:   'chip-err',
  cancelled:  'chip-err',
};

export default function CustomerDetail() {
  const { id }  = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/customers/${id}`)
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center"><div className="text-slate-400">Loading…</div></div>;
  if (!data)   return <div className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center"><div className="text-slate-400">Customer not found.</div></div>;

  const orders        = data.orders || [];
  const totalSpend    = orders.reduce((s, o) => s + (o.finalPrice || o.estimatedPrice || 0), 0);
  const activeOrders  = orders.filter(o => ['accepted','picked_up','on_the_way'].includes(o.status));
  const delivered     = orders.filter(o => o.status === 'delivered');
  const rejected      = orders.filter(o => o.status === 'rejected');

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      <Navbar />
      <div className="max-w-[1100px] mx-auto px-6 py-10">

        <Link to="/staff" className="text-slate-400 text-sm inline-flex items-center gap-1 mb-6 hover:text-white transition">
          <ArrowLeft size={16} /> Back to Staff Dashboard
        </Link>

        {/* Header */}
        <div className="chip chip-primary mb-3">CUSTOMER PROFILE</div>
        <div className="flex flex-wrap justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl md:text-4xl font-bold">{data.name}</h1>
            <div className="text-slate-400 mt-2 flex flex-col gap-1 text-sm">
              <span>📧 {data.email}</span>
              <span>📱 {data.phone}</span>
              <span className="text-slate-500 text-xs">Customer since {new Date(data.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' })}</span>
            </div>
          </div>
          <div className="card text-right min-w-[180px]">
            <div className="label mb-1">Lifetime Value</div>
            <div className="font-display text-3xl font-extrabold text-[#22C55E]">₹{totalSpend.toLocaleString()}</div>
            <div className="text-xs text-slate-500 mt-1">across {orders.length} orders</div>
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard label="Total Orders"  value={orders.length}        icon={Package}      color="text-white" />
          <StatCard label="Active"        value={activeOrders.length}  icon={Truck}        color="text-[#FF4500]" />
          <StatCard label="Delivered"     value={delivered.length}     icon={CheckCircle}  color="text-[#22C55E]" />
          <StatCard label="Total Spend"   value={`₹${totalSpend.toLocaleString()}`} icon={CurrencyInr} color="text-[#FACC15]" />
        </div>

        {/* Order history */}
        <div className="card">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-display text-xl font-bold">Order History</h2>
            <div className="text-xs text-slate-400">{orders.length} total orders</div>
          </div>

          {orders.length === 0 && (
            <div className="text-slate-500 py-12 text-center">This customer has no orders yet.</div>
          )}

          <div className="space-y-3">
            {orders.map(o => (
              <div key={o._id} className="p-4 border border-white/5 rounded-lg hover:border-[#FF4500]/20 transition">
                <div className="flex flex-wrap justify-between gap-3">
                  <div className="flex-1 min-w-[200px]">
                    <div className="flex items-center gap-3 flex-wrap mb-1">
                      <span className="font-mono text-xs text-[#FF4500]">{o.awb}</span>
                      <span className={`chip ${STATUS_COLORS[o.status]||'chip-warn'}`}>{o.status.replace(/_/g,' ')}</span>
                    </div>
                    <div className="font-semibold mt-1">{o.pickup?.city} → {o.drop?.city}</div>
                    <div className="text-xs text-slate-400 mt-1">{o.truckType} · {o.goodsType} · {o.goodsWeight} · {o.distanceKm} km</div>
                    <div className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                      <Clock size={11}/> {o.shiftDate} at {o.shiftTime}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-display text-xl font-bold text-[#FF4500]">₹{(o.finalPrice||o.estimatedPrice||0).toLocaleString()}</div>
                    {o.finalPrice && o.finalPrice !== o.estimatedPrice && (
                      <div className="text-xs text-slate-400">Est: ₹{o.estimatedPrice?.toLocaleString()}</div>
                    )}
                    <div className="text-xs text-slate-500 mt-1">{o.distanceKm} km</div>
                  </div>
                </div>

                {/* Rejection reason */}
                {o.status === 'rejected' && o.rejectionReason && (
                  <div className="mt-2 text-xs text-red-400 border border-red-400/20 rounded px-2 py-1">
                    Rejection reason: {o.rejectionReason}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Summary footer */}
          {orders.length > 0 && (
            <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap gap-6 text-sm">
              <div><span className="text-slate-400">Pending / Verified: </span><span className="text-[#FACC15] font-bold">{orders.filter(o=>['waiting_verification','verified'].includes(o.status)).length}</span></div>
              <div><span className="text-slate-400">In Transit: </span><span className="text-[#FF4500] font-bold">{activeOrders.length}</span></div>
              <div><span className="text-slate-400">Delivered: </span><span className="text-[#22C55E] font-bold">{delivered.length}</span></div>
              <div><span className="text-slate-400">Rejected: </span><span className="text-red-400 font-bold">{rejected.length}</span></div>
              <div><span className="text-slate-400">Total Spend: </span><span className="text-[#22C55E] font-bold">₹{totalSpend.toLocaleString()}</span></div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: I, color }) {
  return (
    <div className="card">
      <div className="flex justify-between items-start">
        <div>
          <div className="label mb-2">{label}</div>
          <div className={`font-display text-2xl font-bold ${color}`}>{value}</div>
        </div>
        <I size={24} weight="duotone" className={color} />
      </div>
    </div>
  );
}
