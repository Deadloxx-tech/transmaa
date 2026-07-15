import React, { useEffect, useState, useRef } from 'react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, User, Truck, Package, CheckCircle, Clock, CurrencyInr,
  MapPin, IdentificationCard, Car, Star, ArrowRight, Timer, Camera, CircleNotch
} from '@phosphor-icons/react';
import api from '@/lib/api';
import Navbar from '@/components/Navbar';

const STATUS_COLOR = {
  delivered:  'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  accepted:   'bg-blue-500/15 text-blue-400 border-blue-500/30',
  picked_up:  'bg-amber-500/15 text-amber-400 border-amber-500/30',
  on_the_way: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
  rejected:   'bg-red-500/15 text-red-400 border-red-500/30',
  verified:   'bg-violet-500/15 text-violet-400 border-violet-500/30',
};

function StatCard({ icon: Icon, label, value, color, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay }}
      className="bg-white/5 border border-white/8 rounded-2xl p-5 flex items-center gap-4 hover:bg-white/8 transition-colors"
    >
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color} bg-current/10`}>
        <Icon size={24} weight="duotone" className={color} />
      </div>
      <div>
        <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-0.5">{label}</div>
        <div className={`font-display text-2xl font-extrabold ${color}`}>{value}</div>
      </div>
    </motion.div>
  );
}

function InfoRow({ label, value, mono }) {
  return (
    <div className="flex justify-between items-start gap-4 py-3 border-b border-white/5 last:border-0">
      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 shrink-0">{label}</span>
      <span className={`text-sm font-semibold text-slate-200 text-right ${mono ? 'font-mono uppercase' : ''}`}>{value || '—'}</span>
    </div>
  );
}

export default function DriverProfile() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [orderFilter, setOrderFilter] = useState('all');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const fetchData = () => api.get('/drivers/me').then(r => { setData(r.data); setLoading(false); }).catch(() => setLoading(false));
  useEffect(() => { fetchData(); }, []);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('Image must be under 5 MB'); return; }
    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        setUploading(true);
        const res = await api.post('/drivers/profile', { profilePic: reader.result });
        if (res.data.token) localStorage.setItem('trm_token', res.data.token);
        await fetchData();
        toast.success('Photo updated!');
      } catch (err) {
        toast.error(err.response?.data?.error || 'Upload failed');
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
          <Timer size={40} className="text-[#FF4500]" />
        </motion.div>
      </div>
    );
  }

  if (!data) return null;

  const { user, orders, stats } = data;
  const dp = user?.driverProfile || {};

  const filteredOrders = orderFilter === 'all' ? orders : orders.filter(o => o.status === orderFilter);

  const filters = [
    { key: 'all',       label: `All (${orders.length})` },
    { key: 'delivered', label: `Delivered (${stats.delivered})` },
    { key: 'on_the_way',label: `On the Way (${orders.filter(o=>o.status==='on_the_way').length})` },
    { key: 'accepted',  label: `Accepted (${orders.filter(o=>o.status==='accepted').length})` },
  ];

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      <Navbar />
      <div className="max-w-5xl mx-auto px-6 py-10 space-y-10">

        {/* Back button */}
        <motion.button
          initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate('/driver')}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors group"
        >
          <div className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-[#FF4500] transition-colors">
            <ArrowLeft size={18} weight="bold" />
          </div>
          <span className="text-sm font-bold">Back to Dashboard</span>
        </motion.button>

        {/* Profile Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className="relative bg-gradient-to-br from-white/8 to-white/3 border border-white/10 rounded-3xl p-8 overflow-hidden"
        >
          {/* Background decoration */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#FF4500]/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none" />

          <div className="relative flex flex-col sm:flex-row items-center sm:items-start gap-8">
            {/* Avatar with Upload */}
            <div className="relative shrink-0">
              <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} accept="image/*" className="hidden" />
              <motion.div
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => !uploading && fileInputRef.current?.click()}
                className="relative w-28 h-28 rounded-2xl cursor-pointer group"
              >
                {dp.profilePic ? (
                  <img src={dp.profilePic} alt="Profile" className="w-full h-full rounded-2xl object-cover border-4 border-[#FF4500]/30 shadow-xl" />
                ) : (
                  <div className="w-full h-full rounded-2xl bg-gradient-to-br from-[#FF4500]/20 to-[#FF4500]/5 border-4 border-[#FF4500]/20 flex items-center justify-center">
                    <User size={48} weight="duotone" className="text-[#FF4500]" />
                  </div>
                )}
                {/* Hover overlay */}
                <div className="absolute inset-0 rounded-2xl bg-black/60 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 backdrop-blur-[2px]">
                  {uploading ? (
                    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}>
                      <CircleNotch size={28} className="text-white" />
                    </motion.div>
                  ) : (
                    <>
                      <Camera size={28} className="text-white" />
                      <span className="text-[10px] font-bold text-white mt-1 uppercase tracking-wider">Change</span>
                    </>
                  )}
                </div>
              </motion.div>
              <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center shadow-lg border-2 border-[#0A0A0A]">
                <CheckCircle size={16} weight="bold" className="text-white" />
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 text-center sm:text-left">
              <div className="chip chip-primary mb-2 inline-block">Driver · Verified</div>
              <h1 className="font-display text-4xl font-extrabold mb-1">{user.name}</h1>
              <p className="text-slate-400 text-sm mb-3">{user.email} · {user.phone}</p>
              {dp.bio && <p className="text-slate-300 text-sm max-w-lg leading-relaxed bg-white/5 px-4 py-3 rounded-xl border border-white/5">{dp.bio}</p>}
            </div>

            {/* Earnings badge */}
            <div className="shrink-0 text-center bg-gradient-to-br from-[#FF4500]/20 to-[#FF4500]/5 border border-[#FF4500]/20 rounded-2xl px-6 py-4">
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#FF4500] mb-1">Total Earnings</div>
              <div className="font-display text-3xl font-extrabold text-white">₹{stats.totalEarnings.toLocaleString()}</div>
            </div>
          </div>
        </motion.div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard icon={Package}     label="Total Orders"   value={stats.total}     color="text-white"       delay={0.1} />
          <StatCard icon={CheckCircle} label="Delivered"       value={stats.delivered} color="text-emerald-400"  delay={0.15} />
          <StatCard icon={Timer}       label="Active"          value={stats.active}    color="text-amber-400"   delay={0.2} />
          <StatCard icon={Truck}       label="Picked Up"       value={stats.pickedUp}  color="text-[#FF4500]"   delay={0.25} />
        </div>

        {/* Two-column details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Personal Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="bg-white/5 border border-white/8 rounded-2xl p-6"
          >
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl bg-[#FF4500]/15 flex items-center justify-center">
                <IdentificationCard size={20} className="text-[#FF4500]" />
              </div>
              <h2 className="font-display font-bold text-lg">Personal Info</h2>
            </div>
            <InfoRow label="Full Name"   value={user.name} />
            <InfoRow label="Email"       value={user.email} />
            <InfoRow label="Phone"       value={user.phone} />
            <InfoRow label="Date of Birth" value={dp.dob ? new Date(dp.dob).toLocaleDateString('en-IN') : '—'} />
            <InfoRow label="Gender"      value={dp.gender} />
            <InfoRow label="DL Number"   value={dp.licenseNumber} mono />
            <InfoRow label="PAN Number"  value={dp.panNumber} mono />
          </motion.div>

          {/* Vehicle Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
            className="bg-white/5 border border-white/8 rounded-2xl p-6"
          >
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl bg-blue-500/15 flex items-center justify-center">
                <Truck size={20} className="text-blue-400" />
              </div>
              <h2 className="font-display font-bold text-lg">Vehicle Details</h2>
            </div>
            <InfoRow label="Vehicle Type"   value={dp.vehicleType} />
            <InfoRow label="Vehicle Model"  value={dp.vehicleModel} />
            <InfoRow label="Vehicle Number" value={dp.vehicleNumber} mono />
            <InfoRow label="Experience"     value={dp.experienceYears ? `${dp.experienceYears} Years` : '—'} />
            <InfoRow label="Status"         value={dp.verificationStatus} />
          </motion.div>
        </div>

        {/* Order History */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <h2 className="font-display font-bold text-2xl">Order History</h2>
            <div className="flex gap-2 flex-wrap bg-white/5 p-1.5 rounded-xl">
              {filters.map(f => (
                <button
                  key={f.key}
                  onClick={() => setOrderFilter(f.key)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    orderFilter === f.key
                      ? 'bg-[#FF4500] text-white shadow-lg shadow-orange-500/20'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {filteredOrders.length === 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-slate-500 py-16 text-center border-2 border-dashed border-white/10 rounded-2xl">
                  No orders found.
                </motion.div>
              )}
              {filteredOrders.map((o, i) => (
                <motion.div
                  key={o._id} layout
                  initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25, delay: i * 0.04 }}
                  className="bg-white/5 border border-white/8 rounded-2xl p-5 hover:border-[#FF4500]/30 hover:bg-white/8 transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span className="font-mono text-xs font-bold text-[#FF4500] bg-[#FF4500]/10 px-2 py-0.5 rounded">{o.awb}</span>
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${STATUS_COLOR[o.status] || 'bg-white/5 text-slate-400 border-white/10'}`}>
                          {o.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <div className="font-display text-lg font-bold flex items-center gap-2">
                        <MapPin size={16} className="text-[#FF4500] shrink-0" />
                        {o.pickup?.city} <ArrowRight size={14} className="text-slate-500" /> {o.drop?.city}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">{o.truckType} · {o.goodsType} · {o.distanceKm} km · {o.shiftDate}</div>
                    </div>
                    <div className="font-display text-2xl font-extrabold text-[#FF4500] whitespace-nowrap">
                      ₹{(o.finalPrice || o.estimatedPrice || 0).toLocaleString()}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
