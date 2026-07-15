import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '@/lib/api';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { MapPin, Package, Clock, CheckCircle, Truck } from '@phosphor-icons/react';

const STATUS_STEPS = [
  { key: 'waiting_verification', label: 'Waiting for Verification', icon: Clock },
  { key: 'verified', label: 'Verified by Staff', icon: CheckCircle },
  { key: 'accepted', label: 'Driver Accepted', icon: Truck },
  { key: 'on_the_way', label: 'On the Way', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: CheckCircle },
];

export default function TrackPublic() {
  const [params] = useSearchParams();
  const [mode, setMode] = useState(params.get('mode') || 'awb');
  const [value, setValue] = useState(params.get('value') || '');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const doTrack = useCallback(async () => {
    if (!value) return;
    setLoading(true);
    try {
      const { data } = await api.post('/track', { mode, value });
      setResults(data);
    } finally { setLoading(false); }
  }, [mode, value]);

  useEffect(() => { if (params.get('value')) doTrack(); }, [params, doTrack]);

  const statusIdx = (s) => STATUS_STEPS.findIndex(x => x.key === s);

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      <Navbar />
      <div className="max-w-[1100px] mx-auto px-6 py-12">
        <div className="chip chip-primary mb-3">TRACK ORDER</div>
        <h1 className="font-display text-4xl font-bold mb-8">Where is your shipment?</h1>

        <div className="card mb-8">
          <div className="flex gap-6 mb-4 text-sm">
            {['awb', 'order', 'phone'].map(m => (
              <label key={m} className="flex items-center gap-2 cursor-pointer">
                <input data-testid={`track-mode-${m}`} type="radio" name="tm2" checked={mode === m} onChange={() => setMode(m)} className="accent-[#FF4500]" />
                <span className="capitalize">{m === 'awb' ? 'AWB Number' : m === 'order' ? 'Order Id' : 'Mobile Number'}</span>
              </label>
            ))}
          </div>
          <div className="flex gap-3">
            <input data-testid="track-value" className="input flex-1" placeholder={mode === 'awb' ? 'TRMXXXXXX' : mode === 'order' ? 'Order ID' : 'Phone number'} value={value} onChange={(e) => setValue(e.target.value)} />
            <button data-testid="track-submit" onClick={doTrack} className="btn-primary" disabled={loading}>{loading ? 'Tracking…' : 'Track'}</button>
          </div>
        </div>

        {results.length === 0 && !loading && value && <div className="text-slate-400">No orders found.</div>}

        <div className="space-y-6">
          {results.map(o => (
            <div key={o._id} className="card">
              <div className="flex justify-between flex-wrap gap-3 mb-4">
                <div>
                  <div className="font-mono text-sm text-[#FF4500]">{o.awb}</div>
                  <div className="font-display text-xl font-bold mt-1">{o.pickup?.city} → {o.drop?.city}</div>
                  <div className="text-sm text-slate-400 mt-1"><Package size={14} className="inline mr-1" /> {o.goodsType} · {o.goodsWeight} · {o.truckType}</div>
                </div>
                <div className={`chip ${o.status === 'delivered' ? 'chip-ok' : o.status === 'rejected' ? 'chip-err' : 'chip-warn'}`}>{o.status.replace(/_/g, ' ')}</div>
              </div>

              {/* Timeline */}
              <div className="relative pl-2 mt-6">
                <div className="timeline-line" />
                {STATUS_STEPS.map((s, i) => {
                  const active = statusIdx(o.status) >= i && o.status !== 'rejected';
                  return (
                    <div key={s.key} className="flex items-start gap-4 pb-6 relative">
                      <div className={`timeline-dot ${active ? 'active' : ''}`}><s.icon size={16} weight={active ? 'fill' : 'regular'} color="white" /></div>
                      <div className="pt-1">
                        <div className={`font-semibold text-sm ${active ? 'text-white' : 'text-slate-500'}`}>{s.label}</div>
                        {o.timeline?.filter(t => t.status === s.key).map((t, k) => (
                          <div key={k} className="text-xs text-slate-400">{new Date(t.at).toLocaleString()} {t.note ? '· ' + t.note : ''}</div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                <div><div className="label">Pickup</div><div className="flex items-start gap-2"><MapPin size={16} className="text-[#FF4500] mt-1" /> {o.pickup?.address}</div></div>
                <div><div className="label">Drop</div><div className="flex items-start gap-2"><MapPin size={16} className="text-[#FACC15] mt-1" /> {o.drop?.address}</div></div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}
