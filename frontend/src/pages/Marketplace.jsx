import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '@/lib/api';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Truck, Plus } from '@phosphor-icons/react';

import { useQuery } from '@tanstack/react-query';

export default function Marketplace() {
  const [filter, setFilter] = useState('all');

  const { data: list = [], isLoading } = useQuery({
    queryKey: ['marketplace-listings'],
    queryFn: async () => {
      const res = await api.get('/marketplace/listings');
      return res.data;
    }
  });

  const filtered = filter === 'all' ? list : list.filter(l => l.vehicleType === filter);
  const types = ['all', ...Array.from(new Set(list.map(l => l.vehicleType)))];

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      <Navbar />
      <div className="max-w-[1400px] mx-auto px-6 py-10">
        <div className="flex justify-between items-end mb-8 flex-wrap gap-4">
          <div>
            <div className="chip chip-primary mb-2">MARKETPLACE</div>
            <h1 className="font-display text-4xl font-bold">Buy commercial vehicles</h1>
            <div className="text-slate-400 mt-1">Verified sellers · Transparent RC · Direct contact</div>
          </div>
          <Link to="/sell-vehicle" className="btn-primary" data-testid="mkt-sell-btn"><Plus weight="bold" /> Sell Your Vehicle</Link>
        </div>

        <div className="flex gap-2 mb-6 flex-wrap">
          {types.map(t => (
            <button key={t} data-testid={`mkt-filter-${t}`} onClick={() => setFilter(t)} className={`px-4 py-1.5 rounded-md text-xs font-semibold uppercase transition ${filter === t ? 'bg-[#FF4500] text-white' : 'bg-white/5 text-slate-300'}`}>{t}</button>
          ))}
        </div>

        {isLoading ? (
          <div className="text-slate-500 py-12 text-center col-span-full">Loading marketplace listings...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(l => (
              <Link to={`/marketplace/${l._id}`} key={l._id} className="card card-hover p-0 overflow-hidden" data-testid={`mkt-item-${l._id}`}>
              <div className="h-52 bg-neutral-900 flex items-center justify-center">
                {l.imageUrls?.[0]
                  ? <img src={l.imageUrls[0]} alt={l.make} className="w-full h-full object-cover" />
                  : <Truck size={64} className="text-[#FF4500]" weight="fill" />}
              </div>
              <div className="p-5">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <div className="font-display text-xl font-bold">{l.make} {l.model}</div>
                    <div className="text-xs text-slate-400 mt-1">{l.year} · {l.kmDriven?.toLocaleString()} km</div>
                  </div>
                  <span className="chip chip-primary">{l.vehicleType}</span>
                </div>
                <div className="mt-4 flex justify-between items-center">
                  <div className="font-display text-2xl font-extrabold text-[#FF4500]">₹{l.price?.toLocaleString()}</div>
                  <span className="text-xs text-slate-400">View →</span>
                </div>
              </div>
            </Link>
          ))}
          {filtered.length === 0 && <div className="text-slate-500 py-12 text-center col-span-full">No vehicles listed.</div>}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
