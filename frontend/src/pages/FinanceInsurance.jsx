import React, { useState } from 'react';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { CurrencyInr, ShieldCheck, CheckCircle } from '@phosphor-icons/react';

export default function FinanceInsurance() {
  const [type, setType] = useState('finance');
  const [f, setF] = useState({ name: '', phone: '', email: '', vehicleType: 'Mini Truck', rcNumber: '', message: '' });
  const [sent, setSent] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    try { await api.post('/enquiries', { ...f, type }); setSent(true); toast.success('Enquiry sent!'); }
    catch (err) { toast.error(err.response?.data?.error || err.message); }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      <Navbar />
      <div className="max-w-[1200px] mx-auto px-6 py-10">
        <div className="chip chip-primary mb-2">FINANCE & INSURANCE</div>
        <h1 className="font-display text-4xl md:text-5xl font-bold">Financing & protection<br /><span className="text-[#FF4500]">for your fleet.</span></h1>
        <p className="text-slate-400 mt-3 max-w-2xl">Get quick vehicle finance and comprehensive insurance from our verified partners. Our team will call you back within 24 hours.</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-10">
          <button onClick={() => setType('finance')} data-testid="fi-tab-finance" className={`card text-left ${type === 'finance' ? 'border-[#FF4500] bg-[#FF4500]/5' : ''}`}>
            <CurrencyInr size={40} className="text-[#FF4500] mb-3" weight="duotone" />
            <div className="font-display text-2xl font-bold">Vehicle Finance</div>
            <div className="text-sm text-slate-400 mt-1">Low interest rates. Fast approvals. Zero paperwork stress.</div>
          </button>
          <button onClick={() => setType('insurance')} data-testid="fi-tab-insurance" className={`card text-left ${type === 'insurance' ? 'border-[#FF4500] bg-[#FF4500]/5' : ''}`}>
            <ShieldCheck size={40} className="text-[#FACC15] mb-3" weight="duotone" />
            <div className="font-display text-2xl font-bold">Insurance</div>
            <div className="text-sm text-slate-400 mt-1">Third-party, comprehensive, cargo insurance in one place.</div>
          </button>
        </div>

        {sent ? (
          <div className="card mt-8 flex items-start gap-4" data-testid="fi-success">
            <CheckCircle size={40} className="text-[#22C55E]" weight="fill" />
            <div>
              <div className="font-display text-xl font-bold">Enquiry received!</div>
              <div className="text-slate-400 text-sm mt-1">Our {type} specialist will reach out to you within 24 hours.</div>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="card mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2 label uppercase">{type} enquiry form</div>
            <div><div className="label">Full Name</div><input required data-testid="fi-name" className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
            <div><div className="label">Phone</div><input required data-testid="fi-phone" className="input" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
            <div><div className="label">Email</div><input data-testid="fi-email" className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
            <div><div className="label">Vehicle Type</div>
              <select className="input" data-testid="fi-vtype" value={f.vehicleType} onChange={(e) => setF({ ...f, vehicleType: e.target.value })}>
                {['Mini Truck', 'Tempo', 'LCV', 'Container', 'Trailer'].map(v => <option key={v}>{v}</option>)}
              </select>
            </div>
            <div className="md:col-span-2"><div className="label">RC Number (if existing vehicle)</div><input data-testid="fi-rc" className="input" value={f.rcNumber} onChange={(e) => setF({ ...f, rcNumber: e.target.value })} /></div>
            <div className="md:col-span-2"><div className="label">Message</div><textarea data-testid="fi-msg" className="input min-h-[100px]" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></div>
            <button data-testid="fi-submit" className="btn-primary md:col-span-2 justify-center">Send Enquiry</button>
          </form>
        )}
      </div>
      <Footer />
    </div>
  );
}
