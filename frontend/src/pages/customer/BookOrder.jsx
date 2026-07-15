import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import Navbar from '@/components/Navbar';
import { MapPin, Package, Truck, Calendar, ArrowRight } from '@phosphor-icons/react';

const CITIES = [
  { city: 'Hyderabad', lat: 17.385, lng: 78.4867 },
  { city: 'Bengaluru', lat: 12.9716, lng: 77.5946 },
  { city: 'Chennai', lat: 13.0827, lng: 80.2707 },
  { city: 'Mumbai', lat: 19.076, lng: 72.8777 },
  { city: 'Delhi', lat: 28.6139, lng: 77.209 },
  { city: 'Pune', lat: 18.5204, lng: 73.8567 },
  { city: 'Sircilla', lat: 18.3866, lng: 78.8103 },
  { city: 'Warangal', lat: 17.9689, lng: 79.5941 },
];
const TRUCKS = [
  { name: 'Mini Truck', cap: '750kg – 1.5T', img: 'https://images.unsplash.com/photo-1614976523626-d598aafd4fda?w=400' },
  { name: 'Tempo', cap: '1.5T – 3T', img: 'https://images.unsplash.com/photo-1592805144716-feeccccef5ac?w=400' },
  { name: 'LCV', cap: '3T – 7T', img: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=400' },
  { name: 'Container', cap: '7T – 15T', img: 'https://images.unsplash.com/photo-1580654712603-eb43273aff33?w=400' },
];
const GOODS = ['Household Items', 'Electronics', 'Furniture', 'Construction Material', 'Agricultural Produce', 'Machinery', 'Retail Goods', 'Other'];

export default function BookOrder() {
  const [step, setStep] = useState(1);
  const [pickup, setPickup] = useState(CITIES[6]);
  const [drop, setDrop] = useState(CITIES[0]);
  const [pickupAddr, setPickupAddr] = useState('Sircilla');
  const [dropAddr, setDropAddr] = useState('Hitech City, Hyderabad');
  const [goodsType, setGoodsType] = useState(GOODS[0]);
  const [goodsWeight, setGoodsWeight] = useState('1 Ton');
  const [truckType, setTruckType] = useState('Mini Truck');
  const [shiftDate, setShiftDate] = useState('');
  const [shiftTime, setShiftTime] = useState('10:00');
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  const submit = async () => {
    if (!shiftDate) return toast.error('Pick a shifting date');
    setLoading(true);
    try {
      const { data } = await api.post('/orders', {
        pickup: { address: pickupAddr, city: pickup.city, lat: pickup.lat, lng: pickup.lng },
        drop: { address: dropAddr, city: drop.city, lat: drop.lat, lng: drop.lng },
        goodsType, goodsWeight, truckType, shiftDate, shiftTime,
      });
      toast.success(`Order placed. AWB ${data.awb}`);
      nav(`/customer/orders/${data._id}`);
    } catch (e) {
      toast.error(e.response?.data?.error || e.message);
    } finally { setLoading(false); }
  };

  const mapsUrl = `https://www.google.com/maps/embed/v1/directions?key=AIzaSyAOgOTGP9tOFMAQIKuwWB-PFNyqz58rcyk&origin=${pickup.lat},${pickup.lng}&destination=${drop.lat},${drop.lng}&mode=driving`;

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      <Navbar />
      <div className="max-w-[1400px] mx-auto px-6 py-10">
        <div className="chip chip-primary mb-3">NEW BOOKING</div>
        <h1 className="font-display text-3xl md:text-4xl font-bold mb-8">Book a truck in 3 steps</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* STEP 1 */}
            <div className="card">
              <div className="label"><MapPin size={12} className="inline mr-1" /> Step 1 · Route</div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                <div>
                  <div className="text-xs text-slate-400 mb-1">Pickup City</div>
                  <select data-testid="book-pickup-city" className="input" value={pickup.city} onChange={(e) => setPickup(CITIES.find(c => c.city === e.target.value))}>
                    {CITIES.map(c => <option key={c.city}>{c.city}</option>)}
                  </select>
                  <input data-testid="book-pickup-addr" className="input mt-2" placeholder="Pickup address" value={pickupAddr} onChange={(e) => setPickupAddr(e.target.value)} />
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">Drop City</div>
                  <select data-testid="book-drop-city" className="input" value={drop.city} onChange={(e) => setDrop(CITIES.find(c => c.city === e.target.value))}>
                    {CITIES.map(c => <option key={c.city}>{c.city}</option>)}
                  </select>
                  <input data-testid="book-drop-addr" className="input mt-2" placeholder="Drop address" value={dropAddr} onChange={(e) => setDropAddr(e.target.value)} />
                </div>
              </div>
            </div>

            {/* STEP 2 */}
            <div className="card">
              <div className="label"><Package size={12} className="inline mr-1" /> Step 2 · Goods & Truck</div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                <div>
                  <div className="text-xs text-slate-400 mb-1">Goods Type</div>
                  <select data-testid="book-goods-type" className="input" value={goodsType} onChange={(e) => setGoodsType(e.target.value)}>
                    {GOODS.map(g => <option key={g}>{g}</option>)}
                  </select>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">Approx. Weight</div>
                  <input data-testid="book-goods-weight" className="input" value={goodsWeight} onChange={(e) => setGoodsWeight(e.target.value)} placeholder="e.g. 1 Ton" />
                </div>
              </div>
              <div className="mt-4">
                <div className="text-xs text-slate-400 mb-2">Select Truck</div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {TRUCKS.map(t => (
                    <button key={t.name} data-testid={`book-truck-${t.name.replace(/\s/g,'')}`} type="button" onClick={() => setTruckType(t.name)}
                      className={`p-3 border rounded-lg text-left transition ${truckType === t.name ? 'border-[#FF4500] bg-[#FF4500]/10' : 'border-white/10 hover:border-white/20'}`}>
                      <img src={t.img} alt={t.name} className="w-full h-20 object-cover rounded mb-2" />
                      <div className="font-semibold text-sm">{t.name}</div>
                      <div className="text-xs text-slate-400">{t.cap}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* STEP 3 */}
            <div className="card">
              <div className="label"><Calendar size={12} className="inline mr-1" /> Step 3 · Schedule</div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                <div>
                  <div className="text-xs text-slate-400 mb-1">Shifting Date</div>
                  <input data-testid="book-date" type="date" className="input" value={shiftDate} onChange={(e) => setShiftDate(e.target.value)} min={new Date().toISOString().split('T')[0]} />
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">Time</div>
                  <input data-testid="book-time" type="time" className="input" value={shiftTime} onChange={(e) => setShiftTime(e.target.value)} />
                </div>
              </div>
              <button data-testid="book-submit" onClick={submit} disabled={loading} className="btn-primary mt-6 w-full justify-center">
                {loading ? 'Placing order…' : <>Place Booking <ArrowRight weight="bold" /></>}
              </button>
            </div>
          </div>

          {/* SIDE MAP */}
          <div className="space-y-4">
            <div className="card p-0 overflow-hidden">
              <iframe title="route" width="100%" height="300" style={{ border: 0, filter: 'invert(0.9) hue-rotate(180deg)' }} loading="lazy" allowFullScreen src={mapsUrl} />
            </div>
            <div className="card">
              <div className="label mb-2">Estimated</div>
              <div className="text-sm text-slate-400">From <span className="text-white">{pickup.city}</span> to <span className="text-white">{drop.city}</span></div>
              <div className="text-sm text-slate-400 mt-1">Truck: <span className="text-white">{truckType}</span></div>
              <div className="mt-4 font-display text-3xl font-bold text-[#FF4500]">Live estimate on placement</div>
              <div className="text-xs text-slate-500 mt-2">Final price locked after driver accepts.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
