import React, { useEffect, useState, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/lib/auth';
import { motion, AnimatePresence } from 'framer-motion';
import { Truck, Package, CheckCircle, MapPin, Timer, ArrowRight, ArrowLeft, Image as ImageIcon, User } from '@phosphor-icons/react';

export default function DriverDashboard() {
  const { user } = useAuth();
  
  const status = user?.driverProfile?.verificationStatus || 'incomplete';

  if (status === 'incomplete' || status === 'rejected') {
    return <DriverOnboarding />;
  }

  if (status === 'pending') {
    return <DriverPending />;
  }

  return <ActualDriverDashboard user={user} />;
}

// ── ONBOARDING FLOW ──
const pageVariants = {
  initial: { opacity: 0, x: 20 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -20 },
};

function DriverOnboarding() {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    dob: user?.driverProfile?.dob ? new Date(user.driverProfile.dob).toISOString().split('T')[0] : '',
    gender: user?.driverProfile?.gender || 'Male',
    bio: user?.driverProfile?.bio || '',
    experienceYears: user?.driverProfile?.experienceYears || '',
    vehicleType: user?.driverProfile?.vehicleType || 'Mini/pickup',
    vehicleModel: user?.driverProfile?.vehicleModel || '',
    vehicleNumber: user?.driverProfile?.vehicleNumber || '',
    licenseNumber: user?.driverProfile?.licenseNumber || '',
    panNumber: user?.driverProfile?.panNumber || '',
    profilePic: user?.driverProfile?.profilePic || ''
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setForm({ ...form, profilePic: reader.result });
      reader.readAsDataURL(file);
    }
  };

  const submitProfile = async () => {
    try {
      setLoading(true);
      const res = await api.post('/drivers/profile', form);
      if (res.data.token) localStorage.setItem('trm_token', res.data.token);
      toast.success('Profile submitted successfully!');
      window.location.reload();
    } catch (e) {
      toast.error(e.response?.data?.error || e.message);
      setLoading(false);
    }
  };

  const handleNextStep1 = () => {
    if (!form.dob || !form.gender || !form.bio.trim()) {
      toast.error('Please fill in all Personal Information fields');
      return;
    }
    setStep(2);
  };

  const handleNextStep2 = () => {
    if (!form.profilePic) { toast.error('Please upload a profile picture'); return; }
    if (!form.experienceYears) { toast.error('Please enter your experience'); return; }
    if (!form.vehicleType || !form.vehicleModel.trim() || !form.vehicleNumber.trim()) { toast.error('Please fill all vehicle details'); return; }
    if (!form.licenseNumber.trim()) { toast.error('Please enter your DL number'); return; }
    if (!form.panNumber.trim()) { toast.error('Please enter your PAN number'); return; }
    setStep(3);
  };

  const containerVars = {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { staggerChildren: 0.1 } },
    exit: { opacity: 0, transition: { duration: 0.2 } }
  };
  const itemVars = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col items-center py-10 px-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-xl bg-white min-h-[600px] rounded-[2rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] relative overflow-hidden border border-slate-100">
        
        {/* Header Gradient */}
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-br from-[#FF4500]/10 via-orange-50 to-transparent pointer-events-none" />

        <div className="px-8 pt-8 pb-6 relative z-10 flex items-center justify-between">
          <motion.button 
            whileHover={{ scale: 1.1, backgroundColor: '#FFF0eb' }} 
            whileTap={{ scale: 0.9 }} 
            onClick={() => {
              if (step > 1) {
                setStep(step - 1);
              } else {
                localStorage.removeItem('trm_token');
                window.location.href = '/auth';
              }
            }} 
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#FF4500] bg-white shadow-sm border border-orange-100 transition-colors"
            title={step === 1 ? "Go back to Login" : "Previous Step"}
          >
            <ArrowLeft size={20} weight="bold" />
          </motion.button>
          
          <h1 className="font-display font-extrabold text-2xl text-slate-800 tracking-tight">Driver Registration</h1>
          <div className="w-10 h-10" />
        </div>

        {/* Stepper */}
        <div className="px-10 relative z-10 mb-8">
          <div className="flex items-center justify-between relative">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-100 rounded-full -z-10" />
            <motion.div 
              className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-gradient-to-r from-[#FF4500] to-orange-400 rounded-full -z-10"
              initial={{ width: '0%' }}
              animate={{ width: step === 1 ? '0%' : step === 2 ? '50%' : '100%' }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
            />
            
            {[1, 2, 3].map(i => (
              <div key={i} className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-500 shadow-sm
                ${step >= i ? 'bg-[#FF4500] text-white shadow-orange-500/30' : 'bg-white text-slate-400 border-2 border-slate-100'}`}>
                {step > i ? <CheckCircle size={20} weight="bold" /> : i}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
            <span className={step >= 1 ? 'text-[#FF4500]' : ''}>Personal</span>
            <span className={step >= 2 ? 'text-[#FF4500]' : ''}>Vehicle</span>
            <span className={step === 3 ? 'text-[#FF4500]' : ''}>Review</span>
          </div>
        </div>

        {/* Form Body */}
        <div className="px-8 pb-10">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="step1" variants={containerVars} initial="initial" animate="animate" exit="exit" className="space-y-5">
                <motion.h2 variants={itemVars} className="font-display font-bold text-xl mb-6 text-slate-800">1. Personal Information</motion.h2>
                
                <motion.div variants={itemVars} className="relative group">
                  <input id="name" className="peer w-full bg-slate-50 border border-slate-200 rounded-xl px-4 pt-6 pb-2 text-sm text-slate-400 outline-none transition-all" value={user?.name || ''} readOnly />
                  <label htmlFor="name" className="absolute left-4 top-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 transition-all">Full Name</label>
                </motion.div>
                
                <motion.div variants={itemVars} className="relative group">
                  <input id="dob" type="date" name="dob" className="peer w-full bg-white border border-slate-200 rounded-xl px-4 pt-6 pb-2 text-sm text-slate-700 outline-none focus:border-[#FF4500] focus:ring-4 focus:ring-[#FF4500]/10 transition-all" value={form.dob} onChange={handleChange} />
                  <label htmlFor="dob" className="absolute left-4 top-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 peer-focus:text-[#FF4500] transition-all">Date Of Birth</label>
                </motion.div>

                <motion.div variants={itemVars} className="relative group">
                  <select id="gender" name="gender" className="peer w-full bg-white border border-slate-200 rounded-xl px-4 pt-6 pb-2 text-sm text-slate-700 outline-none focus:border-[#FF4500] focus:ring-4 focus:ring-[#FF4500]/10 transition-all appearance-none" value={form.gender} onChange={handleChange}>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                  <label htmlFor="gender" className="absolute left-4 top-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 peer-focus:text-[#FF4500] transition-all">Gender</label>
                </motion.div>

                <motion.div variants={itemVars} className="relative group">
                  <textarea id="bio" name="bio" rows={3} className="peer w-full bg-white border border-slate-200 rounded-xl px-4 pt-6 pb-2 text-sm text-slate-700 outline-none focus:border-[#FF4500] focus:ring-4 focus:ring-[#FF4500]/10 transition-all resize-none" value={form.bio} onChange={handleChange} placeholder="Tell us about yourself..." />
                  <label htmlFor="bio" className="absolute left-4 top-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 peer-focus:text-[#FF4500] transition-all">Bio</label>
                </motion.div>

                <motion.div variants={itemVars} className="pt-6 flex justify-end">
                  <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleNextStep1} className="flex items-center gap-2 px-8 py-3.5 bg-[#FF4500] text-white rounded-xl font-bold shadow-[0_8px_20px_rgba(255,69,0,0.3)] hover:bg-[#e03d00] transition-all group">
                    Next Step
                    <ArrowRight size={20} weight="bold" className="group-hover:translate-x-1 transition-transform" />
                  </motion.button>
                </motion.div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" variants={containerVars} initial="initial" animate="animate" exit="exit" className="space-y-5">
                <motion.h2 variants={itemVars} className="font-display font-bold text-xl text-slate-800">2. Profile & Vehicle Data</motion.h2>
                
                <motion.div variants={itemVars} className="flex items-center gap-6 mb-4 p-4 bg-orange-50/50 rounded-2xl border border-orange-100">
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="relative group cursor-pointer shrink-0" onClick={() => fileInputRef.current?.click()}>
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                    {form.profilePic ? (
                      <img src={form.profilePic} alt="Profile" className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-md" />
                    ) : (
                      <div className="w-24 h-24 rounded-full bg-white flex flex-col items-center justify-center text-[#FF4500] border-2 border-dashed border-orange-300 shadow-sm transition-colors group-hover:border-[#FF4500]">
                        <ImageIcon size={32} weight="duotone" />
                        <span className="text-[10px] font-bold mt-1 uppercase">Upload</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-white text-xs font-bold uppercase backdrop-blur-sm">Edit</div>
                  </motion.div>
                  <div className="flex-1">
                    <h3 className="font-bold text-slate-800 text-sm">Profile Picture</h3>
                    <p className="text-xs text-slate-500 mt-1">Upload a clear photo of your face. Max size 5MB.</p>
                  </div>
                </motion.div>
                
                <div className="grid grid-cols-2 gap-4">
                  <motion.div variants={itemVars} className="relative group col-span-2 sm:col-span-1">
                    <input type="number" id="experience" name="experienceYears" className="peer w-full bg-white border border-slate-200 rounded-xl px-4 pt-6 pb-2 text-sm text-slate-700 outline-none focus:border-[#FF4500] focus:ring-4 focus:ring-[#FF4500]/10 transition-all" value={form.experienceYears} onChange={handleChange} />
                    <label htmlFor="experience" className="absolute left-4 top-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 peer-focus:text-[#FF4500] transition-all">Experience (Yrs)</label>
                  </motion.div>

                  <motion.div variants={itemVars} className="relative group col-span-2 sm:col-span-1">
                    <select id="vehicleType" name="vehicleType" className="peer w-full bg-white border border-slate-200 rounded-xl px-4 pt-6 pb-2 text-sm text-slate-700 outline-none focus:border-[#FF4500] focus:ring-4 focus:ring-[#FF4500]/10 transition-all appearance-none" value={form.vehicleType} onChange={handleChange}>
                      <option value="Mini/pickup">Mini/pickup</option>
                      <option value="Open body">Open body</option>
                      <option value="Closed container">Closed container</option>
                    </select>
                    <label htmlFor="vehicleType" className="absolute left-4 top-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 peer-focus:text-[#FF4500] transition-all">Vehicle Type</label>
                  </motion.div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <motion.div variants={itemVars} className="relative group col-span-2 sm:col-span-1">
                    <input type="text" id="vehicleModel" name="vehicleModel" className="peer w-full bg-white border border-slate-200 rounded-xl px-4 pt-6 pb-2 text-sm text-slate-700 outline-none focus:border-[#FF4500] focus:ring-4 focus:ring-[#FF4500]/10 transition-all" value={form.vehicleModel} onChange={handleChange} placeholder="Tata Ace Gold" />
                    <label htmlFor="vehicleModel" className="absolute left-4 top-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 peer-focus:text-[#FF4500] transition-all">Vehicle Model</label>
                  </motion.div>

                  <motion.div variants={itemVars} className="relative group col-span-2 sm:col-span-1">
                    <input type="text" id="vehicleNumber" name="vehicleNumber" className="peer w-full bg-white border border-slate-200 rounded-xl px-4 pt-6 pb-2 text-sm text-slate-700 outline-none focus:border-[#FF4500] focus:ring-4 focus:ring-[#FF4500]/10 transition-all uppercase" value={form.vehicleNumber} onChange={handleChange} placeholder="MH 01 AB 1234" />
                    <label htmlFor="vehicleNumber" className="absolute left-4 top-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 peer-focus:text-[#FF4500] transition-all">Vehicle No.</label>
                  </motion.div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <motion.div variants={itemVars} className="relative group col-span-2 sm:col-span-1">
                    <input type="text" id="license" name="licenseNumber" className="peer w-full bg-white border border-slate-200 rounded-xl px-4 pt-6 pb-2 text-sm text-slate-700 outline-none focus:border-[#FF4500] focus:ring-4 focus:ring-[#FF4500]/10 transition-all uppercase" value={form.licenseNumber} onChange={handleChange} />
                    <label htmlFor="license" className="absolute left-4 top-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 peer-focus:text-[#FF4500] transition-all">DL Number</label>
                  </motion.div>

                  <motion.div variants={itemVars} className="relative group col-span-2 sm:col-span-1">
                    <input type="text" id="pan" name="panNumber" className="peer w-full bg-white border border-slate-200 rounded-xl px-4 pt-6 pb-2 text-sm text-slate-700 outline-none focus:border-[#FF4500] focus:ring-4 focus:ring-[#FF4500]/10 transition-all uppercase" value={form.panNumber} onChange={handleChange} />
                    <label htmlFor="pan" className="absolute left-4 top-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 peer-focus:text-[#FF4500] transition-all">PAN Number</label>
                  </motion.div>
                </div>

                <motion.div variants={itemVars} className="pt-6 flex justify-end">
                  <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleNextStep2} className="flex items-center gap-2 px-8 py-3.5 bg-[#FF4500] text-white rounded-xl font-bold shadow-[0_8px_20px_rgba(255,69,0,0.3)] hover:bg-[#e03d00] transition-all group">
                    Review Details
                    <ArrowRight size={20} weight="bold" className="group-hover:translate-x-1 transition-transform" />
                  </motion.button>
                </motion.div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="step3" variants={containerVars} initial="initial" animate="animate" exit="exit" className="space-y-6">
                <motion.h2 variants={itemVars} className="font-display font-bold text-xl text-slate-800 text-center mb-2">3. Final Review</motion.h2>

                <motion.div variants={itemVars} className="bg-slate-50 rounded-2xl p-6 border border-slate-200 shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-[#FF4500]" />
                  
                  {form.profilePic && (
                    <div className="flex justify-center mb-6">
                      <img src={form.profilePic} alt="Profile" className="w-24 h-24 rounded-full object-cover shadow-md border-4 border-white" />
                    </div>
                  )}
                  
                  <div className="space-y-4">
                    <ReviewRow label="Name" value={user?.name} />
                    <ReviewRow label="Phone number" value={user?.phone} />
                    <div className="grid grid-cols-2 gap-4">
                      <ReviewRow label="Gender" value={form.gender} />
                      <ReviewRow label="Date of Birth" value={form.dob} />
                      <ReviewRow label="DL Number" value={form.licenseNumber} uppercase />
                      <ReviewRow label="PAN Number" value={form.panNumber} uppercase />
                      <ReviewRow label="Vehicle Model" value={form.vehicleModel} />
                      <ReviewRow label="Vehicle No." value={form.vehicleNumber} uppercase />
                      <ReviewRow label="Type" value={form.vehicleType} />
                      <ReviewRow label="Experience" value={`${form.experienceYears} Years`} />
                    </div>
                  </div>
                </motion.div>

                <motion.div variants={itemVars} className="pt-2">
                  <motion.button 
                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} 
                    onClick={submitProfile} disabled={loading} 
                    className="w-full bg-[#FF4500] hover:bg-[#e03d00] disabled:bg-orange-300 text-white font-bold py-4 rounded-xl shadow-[0_8px_25px_rgba(255,69,0,0.4)] transition-all flex items-center justify-center gap-2 text-lg">
                    {loading ? 'Submitting...' : 'Complete Registration'}
                    {!loading && <CheckCircle size={22} weight="bold" />}
                  </motion.button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}

function ReviewRow({ label, value, uppercase }) {
  return (
    <div>
      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-0.5">{label}</div>
      <div className={`text-sm font-semibold text-slate-800 pb-2 border-b border-slate-100 ${uppercase ? 'uppercase' : ''}`}>{value || '—'}</div>
    </div>
  );
}

// ── PENDING STATE ──
function DriverPending() {
  const { user, logout } = useAuth();
  
  const resetToIncomplete = async () => {
    try {
      await api.patch('/drivers/dev-reset-status');
      window.location.reload();
    } catch (e) {
      toast.error('Could not reset status');
    }
  };

  return (
    <div className="min-h-screen bg-[#FDF8F5] text-slate-800 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-[#FF4500]/5 to-transparent pointer-events-none" />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', bounce: 0.5 }}
        className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-10 text-center relative z-10 border border-slate-100">
        
        <motion.div 
          animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }} transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
          className="w-24 h-24 bg-gradient-to-br from-orange-100 to-orange-50 text-[#FF4500] rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner border border-orange-100">
          <Timer size={48} weight="duotone" />
        </motion.div>
        
        <h2 className="font-display text-3xl font-extrabold mb-4 text-slate-800">Verification in Progress</h2>
        <p className="text-slate-500 mb-10 leading-relaxed font-medium">
          Background verification is in progress until Transmaa-staff verifies the driver details and approves your profile.
        </p>
        
        <div className="flex flex-col gap-5 items-center">
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => { logout(); window.location.href='/'; }} className="w-full py-3 rounded-xl text-sm font-bold text-[#FF4500] bg-orange-50 hover:bg-orange-100 transition-colors">
            Sign out for now
          </motion.button>
          
          <button onClick={resetToIncomplete} className="text-[10px] uppercase font-bold tracking-wider text-slate-300 hover:text-slate-500 transition-colors">
            [Dev: Go back to Form Filling page]
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ── ACTUAL DASHBOARD (APPROVED) ──
function ActualDriverDashboard({ user }) {
  const navigate = useNavigate();
  const [stats, setStats] = useState({});
  const [available, setAvailable] = useState([]);
  const [mine, setMine] = useState([]);
  const [tab, setTab] = useState('available');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const availableRef = useRef([]);

  const load = useCallback(async () => {
    try {
      const [s, a, m] = await Promise.all([
        api.get('/stats/dashboard'), api.get('/orders/available'), api.get('/orders'),
      ]);
      // If new available list is shorter than cached, a driver took an order — notify
      if (availableRef.current.length > 0 && a.data.length < availableRef.current.length) {
        const taken = availableRef.current.filter(o => !a.data.find(n => n._id === o._id));
        taken.forEach(o => toast(`Load ${o.pickup?.city} → ${o.drop?.city} was just taken!`, { icon: '🚚' }));
      }
      availableRef.current = a.data;
      setStats(s.data); setAvailable(a.data); setMine(m.data);
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Initial load + 8-second polling interval
  useEffect(() => {
    load();
    const interval = setInterval(load, 8000);
    return () => clearInterval(interval);
  }, [load]);

  const accept = async (id, e) => {
    e.stopPropagation();
    try {
      await api.patch(`/orders/${id}/accept`);
      toast.success('Order accepted! 🎉');
      load();
    } catch (err) {
      // 409 = another driver just took this order
      toast.error(err.response?.data?.error || err.message);
      load(); // Refresh immediately so the card disappears
    }
  };
  const updateStatus = async (id, status, e) => {
    e.stopPropagation();
    try { await api.patch(`/orders/${id}/status`, { status }); toast.success('Status updated'); load(); }
    catch (err) { toast.error(err.response?.data?.error || err.message); }
  };


  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      <Navbar />
      <div className="max-w-[1400px] mx-auto px-6 py-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="chip chip-primary mb-3">DRIVER</div>
            <h1 className="font-display text-4xl md:text-5xl font-extrabold mb-2">Hi {user?.name?.split(' ')[0]} 🚚</h1>
            <div className="text-slate-400 font-medium">Vehicle: <span className="text-white">{user?.driverProfile?.vehicleType || 'Not set'}</span> · <span className="text-white">{user?.driverProfile?.vehicleNumber || '—'}</span></div>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/driver/profile')}
            className="flex items-center gap-2 bg-white/8 hover:bg-[#FF4500] border border-white/10 hover:border-[#FF4500] text-white px-5 py-3 rounded-xl font-bold transition-all text-sm shadow-lg"
          >
            <User size={18} weight="duotone" />
            My Profile
          </motion.button>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 my-10">
          <Stat label="Available" value={stats.available || 0} icon={Package} c="text-[#FF4500]" delay={0.1} />
          <Stat label="Total" value={stats.total || 0} icon={Truck} c="text-white" delay={0.2} />
          <Stat label="Active" value={stats.active || 0} icon={Timer} c="text-[#FACC15]" delay={0.3} />
          <Stat label="Delivered" value={stats.delivered || 0} icon={CheckCircle} c="text-[#22C55E]" delay={0.4} />
        </div>

        <div className="flex gap-3 mb-6 bg-white/5 p-1.5 rounded-xl inline-flex">
          <button data-testid="drv-tab-available" onClick={() => setTab('available')} className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${tab === 'available' ? 'bg-[#FF4500] text-white shadow-lg shadow-orange-500/20' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>Available Loads ({available.length})</button>
          <button data-testid="drv-tab-mine" onClick={() => setTab('mine')} className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${tab === 'mine' ? 'bg-[#FF4500] text-white shadow-lg shadow-orange-500/20' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>My Orders ({mine.length})</button>
        </div>

        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {(tab === 'available' ? available : mine).map((o, i) => (
              <motion.div 
                layout
                onClick={() => setSelectedOrder({ ...o, tabContext: tab })}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.3, delay: i * 0.05 }}
                key={o._id} className="card hover:border-[#FF4500]/40 transition-colors group cursor-pointer" data-testid={`drv-order-${o._id}`}>
                <div className="flex flex-wrap justify-between gap-6">
                  <div className="flex-1 min-w-[240px]">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="font-mono text-xs font-bold text-[#FF4500] bg-[#FF4500]/10 px-2 py-1 rounded">{o.awb}</span>
                      <span className="chip chip-info">{o.status.replace(/_/g, ' ')}</span>
                    </div>
                    <div className="font-display text-2xl font-bold flex items-center gap-2"><MapPin size={20} className="text-[#FF4500]" /> {o.pickup?.city} → {o.drop?.city}</div>
                    <div className="text-sm text-slate-400 mt-2 font-medium">{o.truckType} · {o.goodsType} · {o.goodsWeight} · {o.distanceKm} km</div>
                    <div className="text-xs text-slate-500 mt-2 bg-white/5 inline-block px-2 py-1 rounded">{o.shiftDate} at {o.shiftTime}</div>
                  </div>
                  <div className="text-right flex flex-col justify-between items-end">
                    <div className="font-display text-3xl font-extrabold text-[#FF4500]">₹{(o.finalPrice || o.estimatedPrice)?.toLocaleString()}</div>
                    <div className="mt-4">
                      {tab === 'available' && (
                        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={(e) => accept(o._id, e)} data-testid={`drv-accept-${o._id}`} className="btn-primary">
                          Accept Load
                        </motion.button>
                      )}
                      {tab === 'mine' && o.status === 'accepted' && (
                        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={(e) => updateStatus(o._id, 'picked_up', e)} data-testid={`drv-picked-${o._id}`} className="btn-primary">Mark Picked Up</motion.button>
                      )}
                      {tab === 'mine' && o.status === 'picked_up' && (
                        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={(e) => updateStatus(o._id, 'on_the_way', e)} data-testid={`drv-otw-${o._id}`} className="btn-primary">On the Way</motion.button>
                      )}
                      {tab === 'mine' && o.status === 'on_the_way' && (
                        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={(e) => updateStatus(o._id, 'delivered', e)} data-testid={`drv-delivered-${o._id}`} className="btn-primary bg-[#22C55E] hover:bg-[#16a34a] shadow-green-500/20">Mark Delivered</motion.button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {(tab === 'available' ? available : mine).length === 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-slate-500 py-16 text-center border-2 border-dashed border-white/10 rounded-2xl">
              Nothing here yet.
            </motion.div>
          )}
        </div>
      </div>
      
      {/* MAP & DETAILS MODAL */}
      <AnimatePresence>
        {selectedOrder && (
          <OrderDetailsModal 
            o={selectedOrder} 
            onClose={() => setSelectedOrder(null)} 
            onAccept={(e) => { accept(selectedOrder._id, e); setSelectedOrder(null); }}
            onUpdate={(status, e) => { updateStatus(selectedOrder._id, status, e); setSelectedOrder(null); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function OrderDetailsModal({ o, onClose, onAccept, onUpdate }) {
  const mapUrl = o?.pickup?.lat
    ? `https://www.google.com/maps/embed/v1/directions?key=AIzaSyAOgOTGP9tOFMAQIKuwWB-PFNyqz58rcyk&origin=${o.pickup.lat},${o.pickup.lng}&destination=${o.drop.lat},${o.drop.lng}&mode=driving`
    : `https://www.google.com/maps/embed/v1/place?key=AIzaSyAOgOTGP9tOFMAQIKuwWB-PFNyqz58rcyk&q=${o?.pickup?.city||'India'}&zoom=10`;

  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div 
        initial={{ x: '100%', opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: '100%', opacity: 0 }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="w-full max-w-2xl bg-[#111] h-full rounded-2xl shadow-2xl flex flex-col border border-white/10 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-white/10 bg-white/5">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-bold text-[#FF4500] bg-[#FF4500]/10 px-2 py-1 rounded">{o.awb}</span>
            <span className="chip chip-info">{o.status.replace(/_/g, ' ')}</span>
          </div>
          <button onClick={onClose} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-slate-400 hover:text-white hover:bg-[#FF4500] transition-all">
            <ArrowLeft size={20} weight="bold" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {/* Live Map */}
          <div className="h-[300px] w-full bg-[#0a0a0a] border-b border-white/10 relative">
            <div className="absolute top-4 left-4 z-10 bg-black/80 backdrop-blur text-white px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider shadow-lg border border-white/10 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" /> Live Route
            </div>
            <iframe title="routemap" width="100%" height="100%" style={{border:0, filter:'invert(0.9) hue-rotate(180deg)'}} loading="lazy" allowFullScreen src={mapUrl} />
          </div>

          <div className="p-6 space-y-8">
            <div className="font-display text-3xl font-bold flex items-center gap-2">
              {o.pickup?.city} <ArrowRight size={24} className="text-[#FF4500]" /> {o.drop?.city}
            </div>

            <div className="grid grid-cols-2 gap-6 bg-white/5 p-6 rounded-2xl border border-white/5">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">Pickup Location</div>
                <div className="flex items-start gap-2 text-sm text-slate-300">
                  <MapPin size={16} className="text-[#FF4500] mt-1 shrink-0" />
                  {o.pickup?.address}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">Drop Location</div>
                <div className="flex items-start gap-2 text-sm text-slate-300">
                  <MapPin size={16} className="text-[#FACC15] mt-1 shrink-0" />
                  {o.drop?.address}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-6">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Vehicle Required</div>
                <div className="font-medium">{o.truckType}</div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Goods Info</div>
                <div className="font-medium">{o.goodsType} · {o.goodsWeight}</div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Distance</div>
                <div className="font-medium">{o.distanceKm} km</div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Shift Schedule</div>
                <div className="font-medium">{o.shiftDate} <span className="text-slate-400">@</span> {o.shiftTime}</div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">{o.tabContext === 'available' ? 'Est. Payout' : 'Final Payout'}</div>
                <div className="font-display text-2xl font-extrabold text-[#FF4500]">₹{(o.finalPrice || o.estimatedPrice)?.toLocaleString()}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-white/10 bg-black/20 flex gap-4">
          {o.tabContext === 'available' && (
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={(e) => onAccept(e)} className="flex-1 btn-primary py-4 text-lg">
              Accept Load
            </motion.button>
          )}
          {o.tabContext === 'mine' && o.status === 'accepted' && (
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={(e) => onUpdate('picked_up', e)} className="flex-1 btn-primary py-4 text-lg">Mark Picked Up</motion.button>
          )}
          {o.tabContext === 'mine' && o.status === 'picked_up' && (
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={(e) => onUpdate('on_the_way', e)} className="flex-1 btn-primary py-4 text-lg">On the Way</motion.button>
          )}
          {o.tabContext === 'mine' && o.status === 'on_the_way' && (
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={(e) => onUpdate('delivered', e)} className="flex-1 btn-primary py-4 text-lg bg-[#22C55E] hover:bg-[#16a34a] shadow-green-500/20">Mark Delivered</motion.button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

function Stat({ label, value, icon: I, c, delay }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay }} className="card hover:bg-white/5 transition-colors border border-white/5">
      <div className="flex justify-between items-start">
        <div>
          <div className="text-xs font-bold tracking-wider uppercase text-slate-500 mb-1.5">{label}</div>
          <div className={`font-display text-4xl font-extrabold ${c}`}>{value}</div>
        </div>
        <div className={`p-3 rounded-xl bg-white/5 ${c}`}>
          <I size={28} weight="duotone" />
        </div>
      </div>
    </motion.div>
  );
}
