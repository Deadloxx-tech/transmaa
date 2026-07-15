import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/lib/auth';
import {
  Package, Users, Truck, CheckCircle, X, Check,
  ChartBar, MapPin, CurrencyInr, ClockCounterClockwise,
  ChatText, Storefront, MagnifyingGlass, ArrowRight,
  ShieldCheck,
} from '@phosphor-icons/react';

const TABS = [
  { key: 'overview',     label: 'Overview',              icon: ChartBar },
  { key: 'orders',       label: 'Orders',                 icon: Package },
  { key: 'livemap',      label: 'Live Map',               icon: MapPin },
  { key: 'drivers',      label: 'Drivers KYC',            icon: Truck },
  { key: 'marketplace',  label: 'Marketplace',            icon: Storefront },
  { key: 'finance',      label: 'Finance & Insurance',    icon: CurrencyInr },
  { key: 'tracking',     label: 'Tracking History',       icon: ClockCounterClockwise },
  { key: 'customers',    label: 'Customers',              icon: Users },
  { key: 'enquiries',    label: 'Enquiries',              icon: ChatText },
];

export default function StaffDashboard() {
  const { user } = useAuth();
  const [tab, setTab]           = useState('overview');
  const [stats, setStats]       = useState({});
  const [orders, setOrders]     = useState([]);
  const [drivers, setDrivers]   = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [listings, setListings] = useState([]);
  const [customers, setCustomers] = useState([]);

  const load = useCallback(async () => {
    try {
      const results = await Promise.allSettled([
        api.get('/stats/dashboard'),
        api.get('/orders/all'),
        api.get('/drivers'),
        api.get('/enquiries'),
        api.get('/marketplace/listings/all'),
        api.get('/customers'),
      ]);
      const val = (r, fallback) => r.status === 'fulfilled' ? r.value.data : fallback;
      setStats(val(results[0], {}));
      setOrders(val(results[1], []));
      setDrivers(val(results[2], []));
      setEnquiries(val(results[3], []));
      setListings(val(results[4], []));
      setCustomers(val(results[5], []));
      // Log any failures for debugging
      results.forEach((r, i) => { if (r.status === 'rejected') console.warn(`API call ${i} failed:`, r.reason?.message); });
    } catch (err) { console.error('load error', err); }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { const id = setInterval(load, 15000); return () => clearInterval(id); }, [load]);

  const verify = async (id, decision, reason) => {
    try { await api.patch(`/orders/${id}/verify`, { decision, reason }); toast.success(`Order ${decision}ed`); load(); }
    catch (e) { toast.error(e.response?.data?.error || e.message); }
  };
  const verifyDriver = async (id, decision, reason) => {
    try { await api.patch(`/drivers/${id}/verify`, { decision, reason }); toast.success(`Driver ${decision === 'approve' ? 'approved' : 'rejected'}`); load(); }
    catch (e) { toast.error(e.response?.data?.error || e.message); }
  };
  const verifyListing = async (id, decision) => {
    try { await api.patch(`/marketplace/listings/${id}/verify`, { decision }); toast.success(`Listing ${decision}d`); load(); }
    catch (e) { toast.error(e.response?.data?.error || e.message); }
  };
  const updateEnquiry = async (id, status) => {
    try { await api.patch(`/enquiries/${id}`, { status }); toast.success('Updated'); load(); }
    catch (e) { toast.error(e.response?.data?.error || e.message); }
  };

  const pendingOrders = orders.filter(o => o.status === 'waiting_verification');
  const activeOrders  = orders.filter(o => ['accepted','picked_up','on_the_way'].includes(o.status));
  const pendingKyc    = drivers.filter(d => d.driverProfile?.verificationStatus === 'pending');
  const newEnqs       = enquiries.filter(e => e.status === 'new');

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      <Navbar />
      <div className="flex max-w-[1600px] mx-auto px-4 py-6 gap-5">

        {/* Sidebar */}
        <aside className="w-52 flex-shrink-0">
          <div className="sticky top-24">
            <div className="mb-5">
              <div className="chip chip-primary mb-1 text-[10px]">STAFF · ADMIN</div>
              <div className="font-display text-lg font-bold">Ops Console</div>
              <div className="text-xs text-slate-400">{user?.name}</div>
            </div>

            <nav className="space-y-0.5">
              {TABS.map(({ key, label, icon: Icon }) => {
                const badge = key==='orders' ? pendingOrders.length : key==='drivers' ? pendingKyc.length : key==='enquiries' ? newEnqs.length : 0;
                return (
                  <button key={key} onClick={() => setTab(key)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                      tab === key ? 'bg-[#FF4500] text-white shadow-[0_0_16px_rgba(255,69,0,0.35)]' : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}>
                    <Icon size={16} weight={tab === key ? 'fill' : 'regular'} />
                    <span className="flex-1 text-left">{label}</span>
                    {badge > 0 && <span className="bg-[#FACC15] text-black text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">{badge}</span>}
                  </button>
                );
              })}
            </nav>

            <div className="mt-5 p-3 rounded-lg bg-white/5 border border-white/10 text-xs space-y-1.5">
              <div className="text-slate-400 font-semibold mb-2">Quick Pulse</div>
              <div className="flex justify-between"><span className="text-slate-400">Active Loads</span><span className="text-[#FF4500] font-bold">{activeOrders.length}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Pending KYC</span><span className="text-[#FACC15] font-bold">{pendingKyc.length}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">New Enquiries</span><span className="text-[#22C55E] font-bold">{newEnqs.length}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Pending Review</span><span className="text-[#FACC15] font-bold">{pendingOrders.length}</span></div>
            </div>
          </div>
        </aside>

        {/* Main */}
        <main className="flex-1 min-w-0">
          {tab === 'overview'    && <OverviewSection    stats={stats} orders={orders} drivers={drivers} listings={listings} enquiries={enquiries} customers={customers} />}
          {tab === 'orders'      && <OrdersSection      orders={orders} verify={verify} />}
          {tab === 'livemap'     && <LiveMapSection     orders={orders} />}
          {tab === 'drivers'     && <DriversSection     drivers={drivers} verifyDriver={verifyDriver} />}
          {tab === 'marketplace' && <MarketplaceSection listings={listings} verifyListing={verifyListing} />}
          {tab === 'finance'     && <FinanceSection     enquiries={enquiries.filter(e => ['finance','insurance'].includes(e.type))} updateEnquiry={updateEnquiry} />}
          {tab === 'tracking'    && <TrackingSection    orders={orders} />}
          {tab === 'customers'   && <CustomersSection   customers={customers} />}
          {tab === 'enquiries'   && <EnquiriesSection   enquiries={enquiries.filter(e => e.type === 'listing_interest')} updateEnquiry={updateEnquiry} />}
        </main>
      </div>
    </div>
  );
}

/* ── Shared helpers ── */
function SectionHeader({ chip, title, sub }) {
  return (
    <div className="mb-6">
      <div className="chip chip-primary mb-2">{chip}</div>
      <h1 className="font-display text-3xl font-bold">{title}</h1>
      {sub && <p className="text-slate-400 mt-1 text-sm">{sub}</p>}
    </div>
  );
}
function KPICard({ label, value, sub, color, alert }) {
  return (
    <div className={`card relative ${alert ? 'border-[#FACC15]/30' : ''}`}>
      {alert && <div className="absolute top-3 right-3 w-2 h-2 rounded-full bg-[#FACC15] animate-pulse" />}
      <div className="label mb-1">{label}</div>
      <div className={`font-display text-3xl font-extrabold ${color}`}>{value}</div>
      <div className="text-xs text-slate-500 mt-1">{sub}</div>
    </div>
  );
}
function Empty({ text }) {
  return <div className="text-slate-500 py-16 text-center">{text}</div>;
}
function FilterBar({ filters, active, onSelect }) {
  return (
    <div className="flex gap-1.5 mb-5 flex-wrap">
      {filters.map(f => (
        <button key={f.value} onClick={() => onSelect(f.value)}
          className={`px-3 py-1 rounded-md text-xs font-semibold transition ${active === f.value ? 'bg-[#FF4500] text-white' : 'bg-white/5 text-slate-400 hover:text-white'}`}>
          {f.label}
        </button>
      ))}
    </div>
  );
}

/* ── OVERVIEW ── */
function OverviewSection({ stats, orders, drivers, listings, enquiries, customers }) {
  const revenue         = orders.filter(o => o.status === 'delivered').reduce((s, o) => s + (o.finalPrice || o.estimatedPrice || 0), 0);
  const pendingListings = listings.filter(l => l.status === 'pending').length;
  const newEnqCount     = enquiries.filter(e => e.status === 'new').length;
  const pendingKycCnt   = drivers.filter(d => d.driverProfile?.verificationStatus === 'pending').length;
  const activeLoads     = orders.filter(o => ['accepted','picked_up','on_the_way'].includes(o.status)).length;

  const byTruck = orders.reduce((acc, o) => { if (o.truckType) acc[o.truckType] = (acc[o.truckType] || 0) + 1; return acc; }, {});

  return (
    <div>
      <SectionHeader chip="OVERVIEW" title="Operations Dashboard" sub="Live overview · auto-refreshes every 15 s" />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <KPICard label="Total Orders"   value={stats.total || 0}                   sub="all time"        color="text-white" />
        <KPICard label="Pending Review" value={stats.waiting || 0}                 sub="need action"     color="text-[#FACC15]" alert={stats.waiting > 0} />
        <KPICard label="Active Loads"   value={activeLoads}                         sub="in transit"      color="text-[#FF4500]" />
        <KPICard label="Delivered"      value={stats.delivered || 0}               sub="completed"       color="text-[#22C55E]" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <KPICard label="Revenue"        value={`₹${(revenue/1000).toFixed(1)}K`}   sub="from deliveries" color="text-[#22C55E]" />
        <KPICard label="Total Drivers"  value={stats.drivers || 0}                 sub={`${pendingKycCnt} pending KYC`} color="text-white" alert={pendingKycCnt > 0} />
        <KPICard label="Marketplace"    value={stats.listings || 0}                sub={`${pendingListings} pending`} color="text-[#FF4500]" alert={pendingListings > 0} />
        <KPICard label="New Enquiries"  value={newEnqCount}                        sub="unread"          color="text-[#FACC15]" alert={newEnqCount > 0} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
        <div className="card">
          <div className="label mb-4">Orders by Truck Type</div>
          {Object.keys(byTruck).length === 0 && <div className="text-slate-500 text-sm">No data yet.</div>}
          {Object.entries(byTruck).map(([type, count]) => {
            const pct = orders.length > 0 ? Math.round((count / orders.length) * 100) : 0;
            return (
              <div key={type} className="mb-3">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-300">{type}</span>
                  <span className="font-bold">{count} <span className="text-slate-500">({pct}%)</span></span>
                </div>
                <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-[#FF4500] rounded-full" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>

        <div className="card">
          <div className="label mb-4">Customer Activity</div>
          <div className="space-y-3 text-sm">
            {[
              ['Total Customers',       customers.length,                                                           'text-white'],
              ['With Active Orders',    customers.filter(c => (c.activeOrders||0) > 0).length,                     'text-[#FF4500]'],
              ['Avg Orders / Customer', customers.length > 0 ? (orders.length/customers.length).toFixed(1) : 0,    'text-white'],
              ['Highest Spend',         `₹${customers.length > 0 ? Math.max(...customers.map(c=>c.totalSpend||0)).toLocaleString() : 0}`, 'text-[#22C55E]'],
              ['Total Platform Spend',  `₹${customers.reduce((s,c)=>s+(c.totalSpend||0),0).toLocaleString()}`,     'text-[#22C55E]'],
            ].map(([lbl, val, col]) => (
              <div key={lbl} className="flex justify-between">
                <span className="text-slate-400">{lbl}</span>
                <span className={`font-bold ${col}`}>{val}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="label mb-4">Recent Activity</div>
        {orders.slice(0,6).map(o => (
          <div key={o._id} className="flex justify-between items-center py-2 border-b border-white/5 last:border-0 text-sm">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[#FF4500] text-xs">{o.awb}</span>
              <span>{o.pickup?.city} → {o.drop?.city}</span>
              <span className="text-slate-500 text-xs hidden md:inline">{o.truckType}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-display font-bold text-[#FF4500] text-sm">₹{(o.finalPrice||o.estimatedPrice||0).toLocaleString()}</span>
              <span className={`chip text-xs ${o.status==='delivered'?'chip-ok':o.status==='rejected'?'chip-err':'chip-warn'}`}>{o.status.replace(/_/g,' ')}</span>
            </div>
          </div>
        ))}
        {orders.length === 0 && <div className="text-slate-500 text-sm">No orders yet.</div>}
      </div>
    </div>
  );
}

/* ── ORDERS ── */
const STATUS_ALL = ['all','waiting_verification','verified','accepted','picked_up','on_the_way','delivered','rejected'];

function OrdersSection({ orders, verify }) {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = orders
    .filter(o => filter === 'all' || o.status === filter)
    .filter(o => !search || o.awb?.includes(search.toUpperCase()) ||
      o.pickup?.city?.toLowerCase().includes(search.toLowerCase()) ||
      o.drop?.city?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <SectionHeader chip="ORDERS" title="Order Management" />
      <div className="relative mb-3">
        <MagnifyingGlass size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input className="input pl-9" placeholder="Search AWB, city…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      <FilterBar
        filters={STATUS_ALL.map(f => ({ value: f, label: f === 'all' ? `All (${orders.length})` : f.replace(/_/g,' ') }))}
        active={filter} onSelect={setFilter} />

      <div className="space-y-3">
        {filtered.map(o => (
          <div key={o._id} className="card">
            <div className="flex flex-wrap justify-between gap-4">
              <div className="flex-1 min-w-[200px]">
                <div className="flex items-center gap-3 flex-wrap mb-1">
                  <span className="font-mono text-xs text-[#FF4500]">{o.awb}</span>
                  <span className={`chip ${o.status==='delivered'?'chip-ok':o.status==='rejected'?'chip-err':'chip-warn'}`}>{o.status.replace(/_/g,' ')}</span>
                </div>
                <div className="font-display text-lg font-bold">{o.pickup?.city} → {o.drop?.city}</div>
                <div className="text-xs text-slate-400 mt-1">{o.truckType} · {o.goodsType} · {o.goodsWeight} · {o.distanceKm} km</div>
                <div className="text-xs text-slate-500">Shift: {o.shiftDate} at {o.shiftTime}</div>
              </div>
              <div className="text-right">
                <div className="font-display text-xl font-bold text-[#FF4500]">₹{(o.finalPrice||o.estimatedPrice||0).toLocaleString()}</div>
                {o.status === 'waiting_verification' && (
                  <div className="flex gap-2 mt-2 justify-end">
                    <button onClick={() => verify(o._id,'accept')} className="btn-primary text-xs"><Check size={13}/> Approve</button>
                    <button onClick={() => { const r=prompt('Reason?')||'Not genuine'; verify(o._id,'reject',r); }} className="btn-ghost text-xs"><X size={13}/> Reject</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <Empty text="No orders match the filter." />}
      </div>
    </div>
  );
}

/* ── LIVE MAP ── */
function LiveMapSection({ orders }) {
  const active = orders.filter(o => ['accepted','picked_up','on_the_way','verified'].includes(o.status));
  const [selId, setSelId] = useState('');
  useEffect(() => { if (active.length && !selId) setSelId(active[0]._id); }, [active.length, selId]);

  const sel = active.find(o => o._id === selId) || active[0];
  const mapUrl = sel?.pickup?.lat
    ? `https://www.google.com/maps/embed/v1/directions?key=AIzaSyAOgOTGP9tOFMAQIKuwWB-PFNyqz58rcyk&origin=${sel.pickup.lat},${sel.pickup.lng}&destination=${sel.drop.lat},${sel.drop.lng}&mode=driving`
    : `https://www.google.com/maps/embed/v1/place?key=AIzaSyAOgOTGP9tOFMAQIKuwWB-PFNyqz58rcyk&q=India&zoom=4`;

  return (
    <div>
      <SectionHeader chip="LIVE MAP" title="Route Monitor" sub="View active load routes · select a load below" />
      
      <div className="flex gap-3 mb-4 items-center flex-wrap">
        <span className="text-sm text-slate-400">Select Load:</span>
        {active.length > 0 ? (
          <select className="input max-w-sm" value={selId} onChange={e => setSelId(e.target.value)}>
            {active.map(o => (
              <option key={o._id} value={o._id}>{o.awb} — {o.pickup?.city} → {o.drop?.city} [{o.status.replace(/_/g,' ')}]</option>
            ))}
          </select>
        ) : (
          <div className="text-sm text-slate-500 italic">No active loads currently</div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 card p-0 overflow-hidden" style={{height:460}}>
          <iframe title="routemap" width="100%" height="100%" style={{border:0,filter:'invert(0.9) hue-rotate(180deg)'}} loading="lazy" allowFullScreen src={mapUrl}/>
        </div>
        
        <div className="space-y-3">
          {sel ? (
            <>
              <div className="card">
                <div className="label mb-2">Load Details</div>
                <div className="font-mono text-sm text-[#FF4500] mb-1">{sel.awb}</div>
                <div className="font-display text-lg font-bold">{sel.pickup?.city} → {sel.drop?.city}</div>
                <div className="text-xs text-slate-400 mt-1">{sel.truckType} · {sel.goodsType} · {sel.goodsWeight}</div>
                <div className="text-xs text-slate-400">{sel.distanceKm} km</div>
                <span className={`chip mt-3 ${sel.status==='on_the_way'?'chip-primary':sel.status==='delivered'?'chip-ok':'chip-warn'}`}>{sel.status.replace(/_/g,' ')}</span>
                <div className="font-display text-2xl font-bold text-[#FF4500] mt-3">₹{(sel.finalPrice||sel.estimatedPrice||0).toLocaleString()}</div>
              </div>
              <div className="card">
                <div className="label mb-2">Route</div>
                <div className="text-sm flex items-start gap-2"><MapPin size={14} className="text-[#FF4500] mt-0.5 flex-shrink-0"/><div><div>{sel.pickup?.address}</div><div className="text-xs text-slate-400">{sel.pickup?.city}</div></div></div>
                <div className="border-l border-dashed border-white/20 ml-[7px] my-1 h-4"/>
                <div className="text-sm flex items-start gap-2"><MapPin size={14} className="text-[#FACC15] mt-0.5 flex-shrink-0"/><div><div>{sel.drop?.address}</div><div className="text-xs text-slate-400">{sel.drop?.city}</div></div></div>
              </div>
            </>
          ) : (
            <div className="card text-center text-slate-500 py-12">
              Select a load to view its details.
            </div>
          )}
          <div className="card border-dashed border-white/10 bg-transparent">
            <div className="text-xs text-slate-500">🛰️ Real-time GPS tracking will be enabled once driver mobile app integration is available.</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── DRIVERS ── */
function DriversSection({ drivers, verifyDriver }) {
  const [filter, setFilter] = useState('all');
  const filtered = drivers.filter(d => filter==='all' || d.driverProfile?.verificationStatus===filter);

  return (
    <div>
      <SectionHeader chip="DRIVERS" title="Driver KYC & Profiles" sub={`${drivers.length} total registered drivers`} />
      <FilterBar
        filters={['all','pending','approved','rejected'].map(f=>({value:f,label:`${f} (${f==='all'?drivers.length:drivers.filter(d=>d.driverProfile?.verificationStatus===f).length})`}))}
        active={filter} onSelect={setFilter} />
      <div className="space-y-3">
        {filtered.map(d => (
          <div key={d._id} className="card">
            <div className="flex flex-wrap justify-between gap-4">
              <div>
                <div className="font-display text-lg font-bold">{d.name}</div>
                <div className="text-xs text-slate-400 mt-1">{d.email} · {d.phone}</div>
                <div className="grid grid-cols-2 gap-x-10 gap-y-1.5 mt-3 text-sm">
                  <div><span className="text-slate-500">License: </span>{d.driverProfile?.licenseNumber||'—'}</div>
                  <div><span className="text-slate-500">Experience: </span>{d.driverProfile?.experienceYears||0} yrs</div>
                  <div><span className="text-slate-500">Vehicle: </span>{d.driverProfile?.vehicleType||'—'}</div>
                  <div><span className="text-slate-500">Plate: </span>{d.driverProfile?.vehicleNumber||'—'}</div>
                  <div><span className="text-slate-500">Capacity: </span>{d.driverProfile?.vehicleCapacity||'—'}</div>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className={`chip ${d.driverProfile?.verificationStatus==='approved'?'chip-ok':d.driverProfile?.verificationStatus==='rejected'?'chip-err':'chip-warn'}`}>
                  {d.driverProfile?.verificationStatus||'pending'}
                </span>
                {d.driverProfile?.verificationStatus !== 'approved' && <button onClick={()=>verifyDriver(d._id,'approve')} className="btn-primary text-xs"><Check size={13}/> Approve</button>}
                {d.driverProfile?.verificationStatus !== 'rejected' && <button onClick={()=>verifyDriver(d._id,'reject','Documents unclear')} className="btn-ghost text-xs"><X size={13}/> Reject</button>}
              </div>
            </div>
          </div>
        ))}
        {filtered.length===0 && <Empty text="No drivers in this category." />}
      </div>
    </div>
  );
}

/* ── MARKETPLACE ── */
function MarketplaceSection({ listings, verifyListing }) {
  const [filter, setFilter] = useState('pending');
  const filtered = listings.filter(l => filter==='all' || l.status===filter);

  return (
    <div>
      <SectionHeader chip="MARKETPLACE" title="Listing Approvals" sub={`${listings.length} total listings`} />
      <FilterBar
        filters={['pending','active','rejected','all'].map(f=>({value:f,label:`${f} (${f==='all'?listings.length:listings.filter(l=>l.status===f).length})`}))}
        active={filter} onSelect={setFilter} />
      <div className="space-y-4">
        {filtered.map(l => (
          <div key={l._id} className="card">
            <div className="flex flex-wrap justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 flex-wrap mb-2">
                  <span className={`chip ${l.status==='active'?'chip-ok':l.status==='rejected'?'chip-err':'chip-warn'}`}>{l.status}</span>
                  <span className="font-display font-bold text-lg">{l.make} {l.model} ({l.year})</span>
                  <span className="chip chip-info text-xs">{l.vehicleType}</span>
                </div>
                <div className="text-sm text-slate-300">Seller: <span className="text-white">{l.sellerName}</span> · {l.sellerPhone}</div>
                <div className="text-xs text-slate-400 mt-1">₹{l.price?.toLocaleString()} · {l.kmDriven?.toLocaleString()} km · RC: {l.rcNumber}</div>
                {l.description && <div className="text-sm text-slate-400 mt-2 max-w-lg">{l.description}</div>}
                {l.imageUrls?.length > 0 && (
                  <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
                    {l.imageUrls.map((u,i)=><img key={i} src={u} alt="" className="w-20 h-20 object-cover rounded border border-white/10"/>)}
                  </div>
                )}
              </div>
              {l.status === 'pending' && (
                <div className="flex gap-2 items-start">
                  <button onClick={()=>verifyListing(l._id,'approve')} className="btn-primary text-xs"><Check size={13}/> Approve</button>
                  <button onClick={()=>verifyListing(l._id,'reject')}  className="btn-ghost text-xs"><X size={13}/> Reject</button>
                </div>
              )}
            </div>
          </div>
        ))}
        {filtered.length===0 && <Empty text="No listings in this category." />}
      </div>
    </div>
  );
}

/* ── FINANCE & INSURANCE ── */
function FinanceSection({ enquiries, updateEnquiry }) {
  const [filter, setFilter] = useState('all');
  const filtered = enquiries.filter(e => filter==='all'||e.type===filter||e.status===filter);

  return (
    <div>
      <SectionHeader chip="FINANCE & INSURANCE" title="Enquiry Management" sub={`${enquiries.length} total enquiries`} />
      <FilterBar
        filters={['all','finance','insurance','new','contacted','closed'].map(f=>({value:f,label:f}))}
        active={filter} onSelect={setFilter} />
      <div className="space-y-3">
        {filtered.map(e => (
          <div key={e._id} className="card">
            <div className="flex flex-wrap justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="chip chip-info uppercase text-xs">{e.type}</span>
                  <span className={`chip text-xs ${e.status==='new'?'chip-warn':e.status==='contacted'?'chip-info':'chip-ok'}`}>{e.status}</span>
                </div>
                <div className="font-semibold">{e.name}</div>
                <div className="text-sm text-slate-400">{e.phone}{e.email?` · ${e.email}`:''}</div>
                {e.vehicleType && <div className="text-sm text-slate-400">{e.vehicleType}{e.rcNumber?` · ${e.rcNumber}`:''}</div>}
                {e.message && <div className="text-sm text-slate-300 mt-2 max-w-lg">{e.message}</div>}
                <div className="text-xs text-slate-500 mt-1">{new Date(e.createdAt).toLocaleString()}</div>
              </div>
              <div className="flex flex-col gap-2">
                {e.status==='new' && <button onClick={()=>updateEnquiry(e._id,'contacted')} className="btn-primary text-xs">Mark Contacted</button>}
                {e.status!=='closed' && <button onClick={()=>updateEnquiry(e._id,'closed')} className="btn-ghost text-xs">Close</button>}
              </div>
            </div>
          </div>
        ))}
        {filtered.length===0 && <Empty text="No enquiries found." />}
      </div>
    </div>
  );
}

/* ── TRACKING HISTORY ── */
const TRACK_STEPS = ['waiting_verification','verified','accepted','picked_up','on_the_way','delivered'];

function TrackingSection({ orders }) {
  const [search, setSearch]     = useState('');
  const [expanded, setExpanded] = useState(null);

  const filtered = orders.filter(o =>
    !search ||
    o.awb?.toUpperCase().includes(search.toUpperCase()) ||
    o.pickup?.city?.toLowerCase().includes(search.toLowerCase()) ||
    o.drop?.city?.toLowerCase().includes(search.toLowerCase()) ||
    o.goodsType?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <SectionHeader chip="TRACKING HISTORY" title="Full Order History" sub={`${orders.length} total orders`} />
      <div className="relative mb-5">
        <MagnifyingGlass size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
        <input className="input pl-9" placeholder="Search AWB, city, goods type…" value={search} onChange={e=>setSearch(e.target.value)}/>
      </div>
      <div className="space-y-2">
        {filtered.map(o => (
          <div key={o._id} className="card cursor-pointer hover:border-[#FF4500]/30 transition"
            onClick={()=>setExpanded(expanded===o._id?null:o._id)}>
            <div className="flex flex-wrap justify-between gap-2">
              <div>
                <span className="font-mono text-xs text-[#FF4500] mr-3">{o.awb}</span>
                <span className="font-semibold">{o.pickup?.city} → {o.drop?.city}</span>
                <div className="text-xs text-slate-400 mt-1">{o.truckType} · {o.goodsType} · {o.shiftDate}</div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`chip text-xs ${o.status==='delivered'?'chip-ok':o.status==='rejected'?'chip-err':'chip-warn'}`}>{o.status.replace(/_/g,' ')}</span>
                <span className="font-display font-bold text-[#FF4500]">₹{(o.finalPrice||o.estimatedPrice||0).toLocaleString()}</span>
              </div>
            </div>

            {expanded===o._id && (
              <div className="mt-4 pt-4 border-t border-white/10">
                <div className="flex gap-1 flex-wrap mb-3 items-center">
                  {TRACK_STEPS.map((s,i)=>{
                    const idx=TRACK_STEPS.indexOf(o.status);
                    const done=idx>=i&&o.status!=='rejected';
                    return (
                      <React.Fragment key={s}>
                        <div className="flex items-center gap-1">
                          <div className={`w-2.5 h-2.5 rounded-full ${done?'bg-[#FF4500]':'bg-white/10'}`}/>
                          <span className={`text-xs ${done?'text-white':'text-slate-500'}`}>{s.replace(/_/g,' ')}</span>
                        </div>
                        {i<TRACK_STEPS.length-1&&<div className="w-3 h-px bg-white/10 self-center mx-1"/>}
                      </React.Fragment>
                    );
                  })}
                </div>
                {o.timeline?.map((t,i)=>(
                  <div key={i} className="text-xs text-slate-400 mt-1.5">
                    • <span className="text-white">{t.status.replace(/_/g,' ')}</span> — {new Date(t.at).toLocaleString()}
                    {t.by?` · by ${t.by}`:''}{t.note?` · ${t.note}`:''}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
        {filtered.length===0 && <Empty text="No orders found." />}
      </div>
    </div>
  );
}

/* ── CUSTOMERS ── */
function CustomersSection({ customers }) {
  const [search, setSearch] = useState('');
  const filtered = customers.filter(c =>
    !search ||
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.email?.toLowerCase().includes(search.toLowerCase()) ||
    c.phone?.includes(search)
  );

  const totalRevenue = customers.reduce((s,c)=>s+(c.totalSpend||0),0);

  return (
    <div>
      <SectionHeader chip="CUSTOMERS" title="Customer Records"
        sub={`${customers.length} registered customers · ₹${totalRevenue.toLocaleString()} total platform spend`} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <KPICard label="Total Customers"    value={customers.length}                                                                                  sub="registered"    color="text-white"/>
        <KPICard label="With Active Orders" value={customers.filter(c=>(c.activeOrders||0)>0).length}                                                 sub="in transit"    color="text-[#FF4500]"/>
        <KPICard label="Total Spend"        value={`₹${(totalRevenue/1000).toFixed(1)}K`}                                                             sub="all orders"    color="text-[#22C55E]"/>
        <KPICard label="Avg per Customer"   value={`₹${customers.length>0?Math.round(totalRevenue/customers.length).toLocaleString():0}`}             sub="average spend" color="text-white"/>
      </div>

      <div className="relative mb-5">
        <MagnifyingGlass size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
        <input className="input pl-9" placeholder="Search by name, email, phone…" value={search} onChange={e=>setSearch(e.target.value)}/>
      </div>

      <div className="space-y-3">
        {filtered.map(c=>(
          <Link to={`/staff/customers/${c._id}`} key={c._id}
            className="card block hover:border-[#FF4500]/40 transition cursor-pointer">
            <div className="flex flex-wrap justify-between gap-4">
              <div>
                <div className="font-display text-lg font-bold">{c.name}</div>
                <div className="text-sm text-slate-400 mt-1">{c.email} · {c.phone}</div>
                <div className="flex gap-5 mt-3 text-sm">
                  <div><span className="text-slate-500">Orders: </span><span className="text-white font-bold">{c.orderCount||0}</span></div>
                  <div><span className="text-slate-500">Active: </span><span className="text-[#FF4500] font-bold">{c.activeOrders||0}</span></div>
                  <div><span className="text-slate-500">Delivered: </span><span className="text-[#22C55E] font-bold">{c.deliveredOrders||0}</span></div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-display text-2xl font-bold text-[#22C55E]">₹{(c.totalSpend||0).toLocaleString()}</div>
                <div className="text-xs text-slate-400 mt-1">total spend</div>
                <div className="text-xs text-[#FF4500] mt-2 flex items-center gap-1 justify-end">View Profile <ArrowRight size={12}/></div>
              </div>
            </div>
          </Link>
        ))}
        {filtered.length===0 && <Empty text="No customers found." />}
      </div>
    </div>
  );
}

/* ── ENQUIRIES (listing interest) ── */
function EnquiriesSection({ enquiries, updateEnquiry }) {
  return (
    <div>
      <SectionHeader chip="ENQUIRIES" title="Listing Interest Enquiries" sub={`${enquiries.length} total`} />
      <div className="space-y-3">
        {enquiries.map(e=>(
          <div key={e._id} className="card">
            <div className="flex flex-wrap justify-between gap-4">
              <div>
                <div className="flex gap-2 mb-2">
                  <span className="chip chip-info text-xs">listing interest</span>
                  <span className={`chip text-xs ${e.status==='new'?'chip-warn':e.status==='contacted'?'chip-info':'chip-ok'}`}>{e.status}</span>
                </div>
                <div className="font-semibold">{e.name}</div>
                <div className="text-sm text-slate-400">{e.phone}{e.email?` · ${e.email}`:''}</div>
                {e.message && <div className="text-sm text-slate-300 mt-2">{e.message}</div>}
                <div className="text-xs text-slate-500 mt-1">{new Date(e.createdAt).toLocaleString()}</div>
              </div>
              <div className="flex flex-col gap-2">
                {e.status==='new' && <button onClick={()=>updateEnquiry(e._id,'contacted')} className="btn-primary text-xs">Mark Contacted</button>}
                {e.status!=='closed' && <button onClick={()=>updateEnquiry(e._id,'closed')} className="btn-ghost text-xs">Close</button>}
              </div>
            </div>
          </div>
        ))}
        {enquiries.length===0 && <Empty text="No listing enquiries." />}
      </div>
    </div>
  );
}
