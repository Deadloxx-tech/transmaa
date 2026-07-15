import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import Navbar from '@/components/Navbar';
import { Truck, ArrowLeft, Phone, EnvelopeSimple } from '@phosphor-icons/react';

export default function ListingDetail() {
  const { id } = useParams();
  const [l, setL] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', email: '', message: '' });
  const [sent, setSent] = useState(false);

  useEffect(() => { api.get(`/marketplace/listings/${id}`).then(r => setL(r.data)); }, [id]);
  if (!l) return <div className="p-10 text-slate-400">Loading…</div>;

  const submit = async (e) => {
    e.preventDefault();
    try { await api.post(`/marketplace/listings/${id}/interest`, form); setSent(true); toast.success('Interest sent! Transmaa will contact you.'); }
    catch (err) { toast.error(err.response?.data?.error || err.message); }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      <Navbar />
      <div className="max-w-[1200px] mx-auto px-6 py-10">
        <Link to="/marketplace" className="text-slate-400 text-sm inline-flex items-center gap-1 mb-4 hover:text-white"><ArrowLeft /> Back to marketplace</Link>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <div className="rounded-2xl overflow-hidden border border-white/10 aspect-[4/3] bg-neutral-900 flex items-center justify-center">
              {l.imageUrls?.[0] ? <img src={l.imageUrls[0]} alt={l.make} className="w-full h-full object-cover" /> : <Truck size={120} className="text-[#FF4500]" weight="fill" />}
            </div>
          </div>
          <div>
            <span className="chip chip-primary">{l.vehicleType}</span>
            <h1 className="font-display text-4xl font-bold mt-3">{l.make} {l.model}</h1>
            <div className="text-slate-400 mt-1">{l.year} · {l.kmDriven?.toLocaleString()} km · RC: {l.rcNumber}</div>
            <div className="font-display text-4xl font-extrabold text-[#FF4500] mt-6">₹{l.price?.toLocaleString()}</div>
            <p className="text-slate-300 mt-4">{l.description}</p>

            <div className="card mt-6">
              <div className="label mb-3">Seller</div>
              <div className="font-semibold">{l.sellerName}</div>
              <div className="text-sm text-slate-400 flex items-center gap-2 mt-1"><Phone size={14} /> {l.sellerPhone}</div>
            </div>

            {!sent ? (
              <form onSubmit={submit} className="card mt-4 space-y-3">
                <div className="label">I'm interested</div>
                <input required data-testid="lst-name" className="input" placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                <input required data-testid="lst-phone" className="input" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                <input data-testid="lst-email" className="input" placeholder="Email (optional)" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                <textarea data-testid="lst-msg" className="input min-h-[80px]" placeholder="Message (optional)" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
                <button data-testid="lst-submit" className="btn-primary w-full justify-center" type="submit"><EnvelopeSimple weight="bold" /> Send Interest</button>
              </form>
            ) : (
              <div className="card mt-4 chip chip-ok">Thanks! Our team will contact you shortly.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
