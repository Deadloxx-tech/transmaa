import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform, useSpring, useInView, AnimatePresence } from 'framer-motion';
import Marquee from 'react-fast-marquee';
import { ArrowRight, ArrowUpRight, MapPin, ShieldCheck, Lightning, Truck, Package, Clock, CheckCircle, GoogleLogo, EnvelopeSimple, Star, Compass, Path } from '@phosphor-icons/react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import api from '@/lib/api';
import { useQuery } from '@tanstack/react-query';

// ---- Data ----
const TRUCKS = [
  { name: 'Mini Truck', cap: '750kg – 1.5T', img: 'https://images.unsplash.com/photo-1614976523626-d598aafd4fda?w=1000&q=80' },
  { name: 'Tempo', cap: '1.5T – 3T', img: 'https://images.unsplash.com/photo-1592805144716-feeccccef5ac?w=1000&q=80' },
  { name: 'LCV', cap: '3T – 7T', img: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=1000&q=80' },
  { name: 'Container', cap: '7T – 15T', img: 'https://images.unsplash.com/photo-1580654712603-eb43273aff33?w=1000&q=80' },
  { name: 'Trailer', cap: '15T – 25T', img: 'https://images.unsplash.com/photo-1519003722824-194d4455a60c?w=1000&q=80' },
];

const CHAPTERS = [
  {
    tag: 'Chapter 01',
    heading: 'You have a load.',
    serif: 'a load',
    body: 'Type where. Type when. Choose the truck. It takes sixty seconds.',
    img: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=1600&q=80',
  },
  {
    tag: 'Chapter 02',
    heading: 'We verify every detail.',
    serif: 'verify',
    body: 'Our operations team confirms authenticity before a single kilometer is driven.',
    img: 'https://images.unsplash.com/photo-1592805144716-feeccccef5ac?w=1600&q=80',
  },
  {
    tag: 'Chapter 03',
    heading: 'A verified driver accepts.',
    serif: 'accepts',
    body: 'KYC-verified fleet owners on your route. No middlemen. No surprise pricing.',
    img: 'https://images.unsplash.com/photo-1580654712603-eb43273aff33?w=1600&q=80',
  },
  {
    tag: 'Chapter 04',
    heading: 'The goods reach home.',
    serif: 'home',
    body: 'Live timeline updates from pickup to delivery. Full audit trail on every parcel.',
    img: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1600&q=80',
  },
];

const STATS = [
  { n: '12,400+', l: 'Shipments Delivered' },
  { n: '2,400', l: 'Verified Drivers' },
  { n: '340', l: 'Cities Covered' },
  { n: '98.7%', l: 'On-time Rate' },
];

const TESTIMONIALS = [
  { name: 'Priya Sharma', role: 'Ops Lead · Bengaluru', quote: 'The verification alone cut our claim rate to zero. Every driver felt handpicked.' },
  { name: 'Ramesh N.', role: 'Fleet Owner · Hyderabad', quote: 'Steady loads directly on my dashboard. The most professional onboarding I have ever seen.' },
  { name: 'Anita Rao', role: 'E-commerce Ops · Chennai', quote: 'Timeline tracking plus SMS alerts equal zero support calls. Beautiful product.' },
  { name: 'Manoj Iyer', role: 'Cargo · Mumbai', quote: 'Booked a container in under a minute. Delivered next morning. Unreal.' },
];

// ---- Helpers ----
function useAnimatedNumber(target, active) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!active) return;
    const parsed = parseFloat(String(target).replace(/[^\d.]/g, '')) || 0;
    let raf; const start = performance.now(); const dur = 1600;
    const tick = (t) => {
      const p = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(parsed * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, active]);
  const suffix = String(target).replace(/[\d.,]/g, '');
  const display = target.includes('.') ? val.toFixed(1) : Math.round(val).toLocaleString();
  return display + suffix;
}

// ---- Components ----

function CinematicCursor() {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [size, setSize] = useState(12);
  useEffect(() => {
    const move = (e) => setPos({ x: e.clientX, y: e.clientY });
    const enter = () => setSize(48);
    const leave = () => setSize(12);
    window.addEventListener('mousemove', move);
    document.querySelectorAll('a, button, .cursor-lg').forEach((el) => {
      el.addEventListener('mouseenter', enter);
      el.addEventListener('mouseleave', leave);
    });
    return () => window.removeEventListener('mousemove', move);
  }, []);
  return <div className="cinema-cursor hidden md:block" style={{ left: pos.x, top: pos.y, width: size, height: size }} />;
}

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const width = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);
  return <motion.div className="scroll-progress" style={{ width }} />;
}

function RevealText({ children, delay = 0, className = '' }) {
  return (
    <span className={`reveal-mask ${className}`}>
      <motion.span
        className="reveal-line"
        initial={{ y: '110%', opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1], delay }}
      >
        {children}
      </motion.span>
    </span>
  );
}

// Hero
function Hero() {
  const nav = useNavigate();
  const [phone, setPhone] = useState('');
  const [track, setTrack] = useState({ mode: 'awb', value: '' });
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const opacity = useTransform(scrollYProgress, [0, 1], [1, 0]);

  const move = (e) => {
    const r = heroRef.current?.getBoundingClientRect();
    if (!r) return;
    heroRef.current.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
    heroRef.current.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  const doTrack = () => track.value && nav(`/track?mode=${track.mode}&value=${encodeURIComponent(track.value)}`);

  return (
    <section ref={heroRef} onMouseMove={move} className="relative min-h-[100vh] pt-24 pb-16 overflow-hidden">
      <div className="aurora" />
      <div className="spotlight" />
      <div className="absolute inset-0 grid-bg opacity-40" />

      {/* Vertical marquee left */}
      <div className="marquee-v hidden lg:flex left-4">
        <div className="marquee-v-track">
          <span>Transmaa · Move · Ship · Deliver</span>
          <span>Verified · Trusted · On-Time</span>
          <span>Transmaa · Move · Ship · Deliver</span>
          <span>Verified · Trusted · On-Time</span>
        </div>
      </div>

      <motion.div style={{ y, opacity }} className="relative max-w-[1400px] mx-auto px-6 lg:px-16 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">

          {/* LEFT — cinematic headline */}
          <div className="lg:col-span-7">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}
              className="divider-tag mb-8">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF4500] animate-pulse" />
              India's Trust-First Logistics
            </motion.div>

            <h1 className="font-display font-extrabold leading-[0.88] tracking-tighter" style={{ fontSize: 'clamp(3.5rem, 8vw, 8rem)' }}>
              <RevealText delay={0.1}>Move</RevealText>{' '}
              <RevealText delay={0.2} className="serif-accent text-[#FF4500]">anything.</RevealText>
              <br />
              <RevealText delay={0.35}>Anywhere in</RevealText>
              <br />
              <RevealText delay={0.5}>the country.</RevealText>
            </h1>

            <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85, duration: 0.6 }}
              className="mt-8 text-lg md:text-xl text-slate-300 max-w-xl leading-relaxed">
              A cinematic SaaS logistics platform that connects customers, staff, and drivers —
              built with the calm precision of the world's best products.
            </motion.p>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.6 }}
              className="mt-10 flex flex-wrap gap-4">
              <Link to="/auth?mode=register" className="btn-primary magnetic cursor-lg" data-testid="hero-cta-book">
                Start shipping <ArrowRight size={18} weight="bold" />
              </Link>
              <Link to="/auth?mode=register&role=driver" className="btn-ghost magnetic cursor-lg" data-testid="hero-cta-driver">
                Drive with us <ArrowUpRight size={16} />
              </Link>
            </motion.div>

            {/* Featured pill row */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }} className="mt-12 flex flex-wrap gap-4">
              {['12,400+ trips', '2,400 drivers', '340 cities', '98.7% on-time'].map((t, i) => (
                <div key={i} className="divider-tag">{t}</div>
              ))}
            </motion.div>
          </div>

          {/* RIGHT — Two-panel auth card, elevated */}
          <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6, duration: 0.8 }}
            className="lg:col-span-5">
            <div className="card bg-[#111]/90 backdrop-blur-xl border-white/10 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)]">
              <div>
                <div className="label mb-3">FOR ORDER TRACKING</div>
                <div className="font-display text-lg font-semibold">Know when your order will arrive</div>
                <div className="text-sm text-slate-400 mb-4">Enter details to track order</div>
                <div className="flex gap-4 mb-4 text-sm">
                  {['awb', 'order', 'phone'].map((m) => (
                    <label key={m} className="flex items-center gap-2 cursor-pointer">
                      <input data-testid={`hero-track-${m}`} type="radio" checked={track.mode === m}
                        onChange={() => setTrack((t) => ({ ...t, mode: m }))} className="accent-[#FF4500]" />
                      <span>{m === 'awb' ? 'AWB' : m === 'order' ? 'Order Id' : 'Mobile Number'}</span>
                    </label>
                  ))}
                </div>
                <input data-testid="hero-track-value" className="input mb-3"
                  placeholder={track.mode === 'awb' ? 'e.g. TRMXXXXX' : track.mode === 'order' ? 'Order ID' : '+91 XXXXXXXXXX'}
                  value={track.value} onChange={(e) => setTrack((t) => ({ ...t, value: e.target.value }))} />
                <button data-testid="hero-track-btn" onClick={doTrack}
                  className="btn-primary w-full justify-center cursor-lg">Track Now</button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }}
          className="mt-24 flex items-center gap-4 text-xs text-slate-500 font-mono uppercase tracking-[0.3em]">
          <div className="w-8 h-px bg-white/20" />
          Scroll to explore
          <motion.div animate={{ y: [0, 4, 0] }} transition={{ repeat: Infinity, duration: 1.5 }}>↓</motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
}

// Kinetic type divider
function KineticStrip() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const x1 = useTransform(scrollYProgress, [0, 1], ['5%', '-30%']);
  const x2 = useTransform(scrollYProgress, [0, 1], ['-20%', '10%']);
  return (
    <section ref={ref} className="relative py-24 md:py-32 overflow-hidden border-y border-white/5 bg-[#0A0A0A]">
      <motion.div style={{ x: x1 }} className="kinetic">
        MOVE · SHIP · DELIVER · MOVE · SHIP · DELIVER
      </motion.div>
      <motion.div style={{ x: x2 }} className="kinetic kinetic-primary mt-6">
        <span className="serif-accent">verified.</span> tracked. on-time. <span className="serif-accent">verified.</span>
      </motion.div>
    </section>
  );
}

// Pinned story-driven chapters
function StoryPinned() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const N = CHAPTERS.length;
  const active = useTransform(scrollYProgress, [0, 1], [0, N - 0.001]);
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const unsub = active.on('change', (v) => setIdx(Math.max(0, Math.min(N - 1, Math.floor(v)))));
    return () => unsub();
  }, [active, N]);

  return (
    <section ref={ref} className="relative" style={{ height: `${N * 100}vh` }}>
      <div className="sticky top-0 h-screen flex items-center overflow-hidden bg-[#050505]">
        <div className="absolute inset-0">
          {CHAPTERS.map((c, i) => (
            <motion.div
              key={i}
              className="absolute inset-0"
              animate={{ opacity: i === idx ? 1 : 0, scale: i === idx ? 1 : 1.06 }}
              transition={{ duration: 1.2, ease: [0.4, 0, 0.2, 1] }}
            >
              <img src={c.img} alt="" className="w-full h-full object-cover opacity-80" loading="eager" />
              <div className="absolute inset-0 bg-gradient-to-r from-black via-black/40 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
            </motion.div>
          ))}
        </div>

        <div className="relative max-w-[1400px] mx-auto px-6 lg:px-16 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                <motion.div key={idx}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.6 }}>
                  <div className="divider-tag mb-6">{CHAPTERS[idx].tag}</div>
                  <h2 className="font-display font-extrabold leading-[0.9] tracking-tight text-white"
                    style={{ fontSize: 'clamp(2.5rem, 6vw, 6rem)' }}>
                    {CHAPTERS[idx].heading.split(CHAPTERS[idx].serif).map((part, i) => (
                      <React.Fragment key={i}>
                        {part}
                        {i === 0 && <span className="serif-accent text-[#FF4500]">{CHAPTERS[idx].serif}</span>}
                      </React.Fragment>
                    ))}
                  </h2>
                  <p className="mt-6 text-lg md:text-xl text-slate-300 max-w-lg">{CHAPTERS[idx].body}</p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Chapter progress rail */}
            <div className="lg:col-span-5 flex justify-end">
              <div className="w-full max-w-xs">
                <div className="text-xs text-slate-500 font-mono uppercase tracking-[0.3em] mb-4">Progress</div>
                <div className="space-y-3">
                  {CHAPTERS.map((c, i) => (
                    <div key={i} className={`flex items-center gap-4 transition-opacity duration-500 ${i === idx ? 'opacity-100' : 'opacity-40'}`}>
                      <div className={`h-px flex-1 ${i <= idx ? 'bg-[#FF4500]' : 'bg-white/20'}`} />
                      <span className="font-mono text-xs w-8">{String(i + 1).padStart(2, '0')}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// Sliding truck showroom with parallax
function TruckShowroom() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const x = useTransform(scrollYProgress, [0, 1], ['5%', '-50%']);

  return (
    <section ref={ref} className="relative py-32 overflow-hidden bg-[#0A0A0A]">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-16 mb-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-end">
          <div>
            <div className="divider-tag mb-6">The Fleet</div>
            <h2 className="font-display font-extrabold leading-[0.95] tracking-tight" style={{ fontSize: 'clamp(2.5rem, 5vw, 5rem)' }}>
              Every truck. <br /><span className="serif-accent text-[#FF4500]">Every load.</span>
            </h2>
          </div>
          <p className="text-slate-400 text-lg max-w-md">
            From mini pickups to twenty-five-ton trailers — one platform, transparent per-kilometer pricing, verified capacity.
          </p>
        </div>
      </div>

      <motion.div style={{ x }} className="flex gap-8 pl-6 lg:pl-16">
        {[...TRUCKS, ...TRUCKS].map((t, i) => (
          <div key={i} className="flex-shrink-0 w-[380px] md:w-[520px] group cursor-lg">
            <div className="relative overflow-hidden rounded-2xl border border-white/10 aspect-[4/5]">
              <img src={t.img} alt={t.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 lg:p-8">
                <div className="text-xs font-mono uppercase tracking-[0.3em] text-[#FF4500] mb-2">{String(i % TRUCKS.length + 1).padStart(2, '0')} · Fleet</div>
                <div className="font-display text-3xl md:text-4xl font-extrabold">{t.name}</div>
                <div className="mt-1 text-sm text-slate-400 flex items-center gap-2">
                  <Truck size={14} /> {t.cap}
                </div>
              </div>
            </div>
          </div>
        ))}
      </motion.div>
    </section>
  );
}

// Stats with animated counters
function StatsBlock() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });
  return (
    <section ref={ref} className="relative py-32 border-y border-white/5 bg-[#0A0A0A] overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-16">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-4">
          {STATS.map((s, i) => (
            <Counter key={i} data={s} active={inView} idx={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Counter({ data, active, idx }) {
  const display = useAnimatedNumber(data.n, active);
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={active ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: idx * 0.1 }}
      className="border-l border-white/10 pl-4 lg:pl-6">
      <div className="ticker text-4xl md:text-6xl lg:text-7xl leading-none">{display}</div>
      <div className="mt-3 text-xs md:text-sm text-slate-400 font-mono uppercase tracking-[0.2em]">{data.l}</div>
    </motion.div>
  );
}

// Features with a rich layout
function FeatureManifesto() {
  const items = [
    { icon: MapPin, label: 'Live Route Mapping', desc: 'Google Maps embedded — accurate pickup, drop and ETA.' },
    { icon: ShieldCheck, label: 'Trust & Verification', desc: 'Every driver KYC-verified. Every load reviewed.' },
    { icon: Clock, label: 'On-time Guarantee', desc: 'Real-time timeline updates end-to-end.' },
    { icon: Truck, label: 'Full Fleet Coverage', desc: 'Mini truck to trailer — one platform.' },
    { icon: Package, label: 'Marketplace', desc: 'Buy or sell used commercial vehicles.' },
    { icon: Lightning, label: 'Finance & Insurance', desc: 'Vehicle finance and insurance in one click.' },
  ];
  return (
    <section className="relative py-32 bg-[#050505]">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mb-16">
          <div className="lg:col-span-5">
            <div className="divider-tag mb-6">Manifesto</div>
            <h2 className="font-display font-extrabold leading-[0.9] tracking-tight" style={{ fontSize: 'clamp(2.5rem, 5vw, 5rem)' }}>
              Built for the <span className="serif-accent text-[#FF4500]">pace</span> of Indian logistics.
            </h2>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <p className="text-slate-300 text-lg leading-relaxed">
              We designed Transmaa the way filmmakers cut a scene — every screen has a purpose, every second is intentional.
              Because logistics doesn't wait, and neither does your business.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((f, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.05 }}
              className="card glow-card card-hover bg-[#0F0F0F]">
              <div className="flex items-start justify-between mb-6">
                <div className="w-12 h-12 border border-white/10 rounded-lg flex items-center justify-center">
                  <f.icon size={22} weight="duotone" className="text-[#FF4500]" />
                </div>
                <div className="text-xs text-slate-600 font-mono">{String(i + 1).padStart(2, '0')}</div>
              </div>
              <div className="font-display text-xl font-bold">{f.label}</div>
              <div className="text-sm text-slate-400 mt-2">{f.desc}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Testimonials — magazine style
function TestimonialsBlock() {
  return (
    <section className="relative py-32 bg-[#0A0A0A] overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-16 mb-16">
        <div className="divider-tag mb-4">Voices</div>
        <h2 className="font-display font-extrabold leading-[0.95] tracking-tight" style={{ fontSize: 'clamp(2.5rem, 5vw, 5rem)' }}>
          Trusted by <span className="serif-accent text-[#FF4500]">businesses</span> across India.
        </h2>
      </div>

      <Marquee gradient gradientColor="#0A0A0A" speed={30} pauseOnHover>
        {[...TESTIMONIALS, ...TESTIMONIALS].map((t, i) => (
          <div key={i} className="mx-4 w-[420px]">
            <div className="card glow-card bg-[#0F0F0F] h-full">
              <div className="flex gap-0.5 text-[#FACC15] mb-3">
                {Array.from({ length: 5 }).map((_, k) => <Star key={k} size={16} weight="fill" />)}
              </div>
              <div className="font-serif italic text-lg text-slate-200 leading-relaxed">"{t.quote}"</div>
              <div className="mt-6 border-t border-white/5 pt-4">
                <div className="font-semibold text-sm">{t.name}</div>
                <div className="text-xs text-slate-400 font-mono uppercase tracking-[0.15em] mt-1">{t.role}</div>
              </div>
            </div>
          </div>
        ))}
      </Marquee>
    </section>
  );
}

// Final CTA
function BigCTA() {
  return (
    <section className="relative py-32 overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-16">
        <div className="relative rounded-[24px] border border-white/10 bg-gradient-to-br from-[#FF4500] via-[#e33f00] to-[#8a2500] p-12 lg:p-20 overflow-hidden">
          <div className="grid-bg absolute inset-0 opacity-30" />
          <div className="relative">
            <div className="divider-tag mb-6 bg-black/20 border-white/20 text-white">Ready to ship?</div>
            <h2 className="font-display font-black leading-[0.9] tracking-tighter text-white" style={{ fontSize: 'clamp(3rem, 8vw, 8rem)' }}>
              Move it. <br />
              <span className="serif-accent">Move it now.</span>
            </h2>
            <p className="mt-8 text-white/85 text-xl max-w-2xl">
              Sixty seconds to book. Sixty minutes to verify. On the road today.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link to="/auth?mode=register" data-testid="cta-signup"
                className="bg-black text-white px-8 py-4 rounded-md font-semibold hover:bg-neutral-900 transition magnetic cursor-lg inline-flex items-center gap-2">
                Get started free <ArrowRight size={18} weight="bold" />
              </Link>
              <Link to="/marketplace" data-testid="cta-marketplace"
                className="bg-white/15 backdrop-blur px-8 py-4 rounded-md font-semibold hover:bg-white/25 transition magnetic cursor-lg text-white">
                Browse marketplace
              </Link>
            </div>
          </div>
          <Truck size={340} weight="fill" className="absolute right-[-60px] bottom-[-60px] text-black/20" />
        </div>
      </div>
    </section>
  );
}

// Reel marquee
function ReelBanner() {
  return (
    <section className="py-10 border-y border-white/5 bg-[#0A0A0A] overflow-hidden">
      <div className="mask-fade-x">
        <div className="reel-track">
          {[...Array(2)].map((_, k) => (
            <React.Fragment key={k}>
              <span className="reel-item"><span className="serif-accent text-[#FF4500]">live</span> tracking<span className="dot" /></span>
              <span className="reel-item muted">verified drivers</span>
              <span className="reel-item"><span className="serif-accent text-[#FF4500]">instant</span> booking<span className="dot" /></span>
              <span className="reel-item muted">pan-india coverage</span>
              <span className="reel-item">marketplace<span className="dot" /></span>
              <span className="reel-item muted"><span className="serif-accent">finance</span> · insurance</span>
              <span className="reel-item">real-time updates<span className="dot" /></span>
              <span className="reel-item muted">24/7 support</span>
            </React.Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}

function LiveLoadBoard() {
  const { data: loads = [], isLoading } = useQuery({
    queryKey: ['public-loads'],
    queryFn: async () => (await api.get('/orders/public')).data
  });

  return (
    <section className="relative py-32 bg-[#0A0A0A]">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-16 mb-12">
        <div className="divider-tag mb-4">Live Load Board</div>
        <h2 className="font-display font-extrabold text-4xl md:text-5xl">Available <span className="text-[#FF4500]">Freight</span></h2>
      </div>
      {isLoading ? (
        <div className="text-slate-500 py-12 text-center">Loading live freight...</div>
      ) : (
        <div className="max-w-[1400px] mx-auto px-6 lg:px-16 overflow-x-auto">
          <div className="flex gap-6 pb-6">
            {loads.map(load => (
              <div key={load._id} className="min-w-[320px] bg-[#111] p-6 rounded-2xl border border-white/5 shadow-xl">
                <div className="flex justify-between items-center mb-4 text-xs font-mono text-slate-400">
                  <span>{load.shiftDate}</span>
                  <span className="text-[#FF4500] bg-[#FF4500]/10 px-2 py-1 rounded">{load.truckType}</span>
                </div>
                <div className="flex flex-col gap-3 relative mb-6">
                  <div className="flex gap-4 items-start">
                    <div className="mt-1 w-2 h-2 rounded-full bg-slate-500" />
                    <div>
                      <div className="font-bold text-sm">{load.pickup.city}</div>
                      <div className="text-xs text-slate-500">{load.pickup.address}</div>
                    </div>
                  </div>
                  <div className="absolute left-[3px] top-4 bottom-4 w-px bg-white/10" />
                  <div className="flex gap-4 items-start">
                    <div className="mt-1 w-2 h-2 rounded-full bg-[#FF4500]" />
                    <div>
                      <div className="font-bold text-sm">{load.drop.city}</div>
                      <div className="text-xs text-slate-500">{load.drop.address}</div>
                    </div>
                  </div>
                </div>
                <div className="flex justify-between items-end border-t border-white/5 pt-4">
                  <div>
                    <div className="text-xs text-slate-500">{load.goodsType} · {load.goodsWeight}</div>
                  </div>
                  <div className="font-display font-bold text-lg">₹{load.estimatedPrice?.toLocaleString()}</div>
                </div>
              </div>
            ))}
            {loads.length === 0 && <div className="text-slate-500 py-4">No public loads available right now.</div>}
          </div>
        </div>
      )}
    </section>
  );
}

function LiveMarketplace() {
  const { data: listings = [], isLoading } = useQuery({
    queryKey: ['marketplace-preview'],
    queryFn: async () => (await api.get('/marketplace/listings')).data
  });
  const preview = listings.slice(0, 4);

  return (
    <section className="relative py-32 bg-[#050505]">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-16 mb-12 flex justify-between items-end flex-wrap gap-4">
        <div>
          <div className="divider-tag mb-4">Marketplace Preview</div>
          <h2 className="font-display font-extrabold text-4xl md:text-5xl">Buy <span className="text-[#FF4500]">Vehicles</span></h2>
        </div>
        <Link to="/marketplace" className="text-sm font-semibold hover:text-[#FF4500] transition">View all vehicles →</Link>
      </div>
      {isLoading ? (
        <div className="text-slate-500 py-12 text-center">Loading vehicles...</div>
      ) : (
        <div className="max-w-[1400px] mx-auto px-6 lg:px-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {preview.map(l => (
            <Link to={`/marketplace/${l._id}`} key={l._id} className="card card-hover p-0 overflow-hidden bg-[#111]">
              <div className="h-40 bg-neutral-900 flex items-center justify-center">
                {l.imageUrls?.[0] ? <img src={l.imageUrls[0]} alt={l.make} className="w-full h-full object-cover" /> : <Truck size={48} className="text-[#FF4500]" weight="fill" />}
              </div>
              <div className="p-4">
                <div className="font-display text-lg font-bold">{l.make} {l.model}</div>
                <div className="text-xs text-slate-400 mt-1">{l.year} · {l.kmDriven?.toLocaleString()} km</div>
                <div className="mt-3 font-display text-xl font-bold text-[#FF4500]">₹{l.price?.toLocaleString()}</div>
              </div>
            </Link>
          ))}
          {preview.length === 0 && <div className="text-slate-500 py-4 col-span-full text-center">No vehicles listed.</div>}
        </div>
      )}
    </section>
  );
}

export default function Landing() {
  useEffect(() => {
    document.body.style.background = '#050505';
    // Preload chapter images so they're cached before user scrolls into pinned section
    CHAPTERS.forEach((c) => { const img = new Image(); img.src = c.img; });
    TRUCKS.forEach((t) => { const img = new Image(); img.src = t.img; });
    return () => { document.body.style.background = ''; };
  }, []);

  return (
    <div className="min-h-screen bg-[#050505] text-white relative">
      <div className="grain" />
      <ScrollProgress />
      <CinematicCursor />
      <Navbar />

      <Hero />
      <ReelBanner />
      <KineticStrip />
      <StoryPinned />
      <LiveLoadBoard />
      <LiveMarketplace />
      <StatsBlock />
      <TruckShowroom />
      <FeatureManifesto />
      <TestimonialsBlock />
      <BigCTA />

      <Footer />
    </div>
  );
}
