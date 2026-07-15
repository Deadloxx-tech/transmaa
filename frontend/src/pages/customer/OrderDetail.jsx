import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '@/lib/api';
import Navbar from '@/components/Navbar';
import { MapPin, Package, Truck, Clock, CheckCircle, ArrowLeft } from '@phosphor-icons/react';

const STEPS = [
  { key: 'waiting_verification', label: 'Waiting for Verification' },
  { key: 'verified', label: 'Verified by Staff' },
  { key: 'accepted', label: 'Driver Accepted' },
  { key: 'picked_up', label: 'Picked Up' },
  { key: 'on_the_way', label: 'On the Way' },
  { key: 'delivered', label: 'Delivered' },
];

export default function OrderDetail() {
  const { id } = useParams();
  const [o, setO] = useState(null);

  useEffect(() => { api.get(`/orders/${id}`).then(r => setO(r.data)); }, [id]);

  if (!o) return <div className="p-10 text-slate-400">Loading…</div>;
  const idx = STEPS.findIndex(s => s.key === o.status);

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      <Navbar />
      <div className="max-w-[1100px] mx-auto px-6 py-10">
        <Link to="/customer" className="text-slate-400 text-sm inline-flex items-center gap-1 mb-4 hover:text-white" data-testid="back-btn"><ArrowLeft /> Back to dashboard</Link>
        <div className="flex justify-between flex-wrap gap-4 items-start">
          <div>
            <div className="font-mono text-sm text-[#FF4500]">{o.awb}</div>
            <h1 className="font-display text-3xl font-bold mt-1">{o.pickup?.city} → {o.drop?.city}</h1>
            <div className="text-slate-400 mt-1">{o.truckType} · {o.goodsType} · {o.distanceKm} km</div>
          </div>
          <div className="text-right">
            <div className={`chip ${o.status === 'delivered' ? 'chip-ok' : o.status === 'rejected' ? 'chip-err' : 'chip-warn'}`}>{o.status.replace(/_/g, ' ')}</div>
            <div className="font-display text-3xl font-bold text-[#FF4500] mt-2">₹{o.finalPrice || o.estimatedPrice}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
          <div className="card"><div className="label">Pickup</div><div className="flex items-start gap-2"><MapPin size={16} className="text-[#FF4500] mt-1" /><div>{o.pickup?.address}<br/><span className="text-xs text-slate-400">{o.pickup?.city}</span></div></div></div>
          <div className="card"><div className="label">Drop</div><div className="flex items-start gap-2"><MapPin size={16} className="text-[#FACC15] mt-1" /><div>{o.drop?.address}<br/><span className="text-xs text-slate-400">{o.drop?.city}</span></div></div></div>
          <div className="card"><div className="label">Goods</div><div className="flex items-center gap-2"><Package size={16} /> {o.goodsType} · {o.goodsWeight}</div></div>
          <div className="card"><div className="label">Schedule</div><div className="flex items-center gap-2"><Clock size={16} /> {o.shiftDate} at {o.shiftTime}</div></div>
        </div>

        <div className="card mt-6">
          <div className="label mb-4">Timeline</div>
          <div className="relative pl-2">
            <div className="timeline-line" />
            {STEPS.map((s, i) => {
              const active = idx >= i && o.status !== 'rejected';
              const evt = o.timeline?.find(t => t.status === s.key);
              return (
                <div key={s.key} className="flex items-start gap-4 pb-6 relative">
                  <div className={`timeline-dot ${active ? 'active' : ''}`}>{active ? <CheckCircle size={16} weight="fill" color="white" /> : <Clock size={14} color="#94a3b8" />}</div>
                  <div className="pt-1">
                    <div className={`font-semibold text-sm ${active ? 'text-white' : 'text-slate-500'}`}>{s.label}</div>
                    {evt && <div className="text-xs text-slate-400">{new Date(evt.at).toLocaleString()} {evt.by ? '· ' + evt.by : ''} {evt.note ? '· ' + evt.note : ''}</div>}
                  </div>
                </div>
              );
            })}
            {o.status === 'rejected' && <div className="chip chip-err mt-2">Rejected: {o.rejectionReason}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
