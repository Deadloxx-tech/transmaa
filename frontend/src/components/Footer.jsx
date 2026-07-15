import React from 'react';
import { Truck } from '@phosphor-icons/react';

export default function Footer() {
  return (
    <footer className="border-t border-white/5 mt-24">
      <div className="max-w-[1400px] mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-9 h-9 bg-[#FF4500] rounded-md flex items-center justify-center">
              <Truck size={22} weight="fill" color="white" />
            </div>
            <div className="font-display text-xl font-bold">TRANSMAA</div>
          </div>
          <p className="text-sm text-slate-400 max-w-xs">Book trucks, verify loads, deliver on time. A full-stack MERN logistics platform.</p>
        </div>
        <div>
          <div className="label mb-3">Services</div>
          <ul className="space-y-2 text-sm text-slate-300">
            <li>Truck Booking</li><li>Load Verification</li><li>Live Tracking</li><li>Delivery Confirmation</li>
          </ul>
        </div>
        <div>
          <div className="label mb-3">Marketplace</div>
          <ul className="space-y-2 text-sm text-slate-300">
            <li>Buy Commercial Vehicles</li><li>Sell Your Vehicle</li><li>Finance</li><li>Insurance</li>
          </ul>
        </div>
        <div>
          <div className="label mb-3">Contact</div>
          <ul className="space-y-2 text-sm text-slate-300">
            <li>support@transmaa.com</li><li>+91 94529 31553</li><li>Hyderabad, India</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/5 py-6 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Transmaa Logistics · Built with MERN
      </div>
    </footer>
  );
}
