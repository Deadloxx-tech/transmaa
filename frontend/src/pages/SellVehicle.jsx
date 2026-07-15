import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/lib/auth';

export default function SellVehicle() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ vehicleType: 'Mini Truck', make: '', model: '', year: 2020, price: '', rcNumber: '', kmDriven: '', description: '', imageUrls: [] });

  const submit = async (e) => {
    e.preventDefault();
    if (!user) return nav('/auth');
    try {
      await api.post('/marketplace/listings', { ...f, price: Number(f.price), kmDriven: Number(f.kmDriven), year: Number(f.year), imageUrls: f.imageUrls });
      toast.success('Listing posted!'); nav('/marketplace');
    } catch (err) { toast.error(err.response?.data?.error || err.message); }
  };

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    Promise.all(files.map(file => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
      });
    })).then(base64Images => {
      setF(prev => ({ ...prev, imageUrls: [...prev.imageUrls, ...base64Images] }));
    });
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      <Navbar />
      <div className="max-w-[900px] mx-auto px-6 py-10">
        <div className="chip chip-primary mb-2">SELL YOUR VEHICLE</div>
        <h1 className="font-display text-4xl font-bold mb-8">List your commercial vehicle</h1>

        {!user && <div className="chip chip-warn mb-4">Please sign in first to post a listing.</div>}

        <form onSubmit={submit} className="card space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><div className="label">Vehicle Type</div>
              <select className="input" data-testid="sv-type" value={f.vehicleType} onChange={(e) => setF({ ...f, vehicleType: e.target.value })}>
                {['Mini Truck', 'Tempo', 'LCV', 'Container', 'Trailer'].map(v => <option key={v}>{v}</option>)}
              </select>
            </div>
            <div><div className="label">Make</div><input required data-testid="sv-make" className="input" value={f.make} onChange={(e) => setF({ ...f, make: e.target.value })} placeholder="Tata / Mahindra..." /></div>
            <div><div className="label">Model</div><input required data-testid="sv-model" className="input" value={f.model} onChange={(e) => setF({ ...f, model: e.target.value })} /></div>
            <div><div className="label">Year</div><input required type="number" data-testid="sv-year" className="input" value={f.year} onChange={(e) => setF({ ...f, year: e.target.value })} /></div>
            <div><div className="label">Price (₹)</div><input required type="number" data-testid="sv-price" className="input" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} /></div>
            <div><div className="label">KM Driven</div><input required type="number" data-testid="sv-km" className="input" value={f.kmDriven} onChange={(e) => setF({ ...f, kmDriven: e.target.value })} /></div>
            <div className="md:col-span-2"><div className="label">RC Number</div><input required data-testid="sv-rc" className="input" value={f.rcNumber} onChange={(e) => setF({ ...f, rcNumber: e.target.value })} placeholder="TS09AB1234" /></div>
            <div className="md:col-span-2">
              <div className="label">Images</div>
              <div className="border-2 border-dashed border-white/20 rounded-lg p-6 text-center hover:bg-white/5 transition relative">
                <input type="file" multiple accept="image/*" onChange={handleImageSelect} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" data-testid="sv-imgs" />
                <div className="text-slate-400">Drag & drop images here, or click to select files</div>
              </div>
              {f.imageUrls.length > 0 && (
                <div className="flex gap-2 mt-3 overflow-x-auto pb-2">
                  {f.imageUrls.map((url, i) => (
                    <div key={i} className="relative min-w-[80px] h-20 w-20 bg-neutral-800 rounded overflow-hidden flex-shrink-0">
                      <img src={url} alt={`upload-${i}`} className="w-full h-full object-cover" />
                      <button type="button" onClick={() => setF({ ...f, imageUrls: f.imageUrls.filter((_, idx) => idx !== i) })} className="absolute top-1 right-1 bg-black/70 rounded-full w-5 h-5 flex items-center justify-center text-white hover:bg-red-500 text-xs">✕</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="md:col-span-2"><div className="label">Description</div><textarea data-testid="sv-desc" className="input min-h-[100px]" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></div>
          </div>
          <button data-testid="sv-submit" disabled={!user} className="btn-primary w-full justify-center">Post Listing</button>
        </form>
      </div>
    </div>
  );
}
