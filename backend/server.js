require('dns').setServers(['8.8.8.8']);
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { v4: uuid } = require('uuid');
const twilio = require('twilio');
const sgMail = require('@sendgrid/mail');

const { User, Order, MarketplaceListing, Enquiry, Otp } = require('./models');
const { signToken, authRequired, roleRequired } = require('./auth');

const app = express();
const allowedOrigins = (process.env.CORS_ORIGINS || '*').split(',');
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) cb(null, true);
    else cb(new Error('Not allowed by CORS'));
  },
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));

// ---- Init external services (best-effort) ----
let twilioClient = null;
try {
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  }
} catch (e) { console.warn('Twilio init failed', e.message); }
try {
  if (process.env.SENDGRID_API_KEY) sgMail.setApiKey(process.env.SENDGRID_API_KEY);
} catch (e) { console.warn('SendGrid init failed', e.message); }

// ---- Utility ----
function awbCode() {
  const s = uuid().replace(/-/g, '').slice(0, 10).toUpperCase();
  return `TRM${s}`;
}
function hav(a, b) {
  if (!a || !b || a.lat == null || b.lat == null) return 100;
  const R = 6371;
  const dLat = (b.lat - a.lat) * Math.PI / 180;
  const dLng = (b.lng - a.lng) * Math.PI / 180;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(x)));
}
function priceFor(distanceKm, truckType) {
  const base = { 'Mini Truck': 15, 'Tempo': 22, 'LCV': 28, 'Container': 45, 'Trailer': 65 };
  const rate = base[truckType] || 20;
  return Math.max(500, Math.round(distanceKm * rate));
}

// ---- Health ----
app.get('/api/', (req, res) => res.json({ ok: true, service: 'Transmaa Node API' }));
app.get('/api/health', (req, res) => res.json({ ok: true }));

// ============= AUTH =============
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, phone, password, role } = req.body;
    if (!name || !email || !password || !role) return res.status(400).json({ error: 'Missing fields' });
    if (!['customer', 'driver', 'staff'].includes(role)) return res.status(400).json({ error: 'Invalid role' });
    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ error: 'Email already registered' });
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      _id: uuid(),
      name, email, phone, passwordHash, role,
      driverProfile: role === 'driver' ? { verificationStatus: 'incomplete' } : undefined,
    });
    const token = signToken(user);
    res.json({ token, user: { id: user._id, name, email, phone, role, driverProfile: user.driverProfile } });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !user.passwordHash) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    const token = signToken(user);
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, driverProfile: user.driverProfile } });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/auth/me', authRequired, async (req, res) => {
  const u = req.user;
  res.json({ id: u._id, name: u.name, email: u.email, phone: u.phone, role: u.role, driverProfile: u.driverProfile });
});

// ============= OTP =============
app.post('/api/otp/send', async (req, res) => {
  try {
    const { phone } = req.body;
    if (!phone) return res.status(400).json({ error: 'phone required' });
    const code = ('' + Math.floor(100000 + Math.random() * 900000));
    await Otp.create({ _id: uuid(), phone, code, expiresAt: new Date(Date.now() + 5 * 60 * 1000) });
    let sent = false;
    if (twilioClient) {
      try {
        await twilioClient.messages.create({
          body: `Your Transmaa OTP is ${code}. Valid for 5 mins.`,
          from: process.env.TWILIO_PHONE_NUMBER,
          to: phone.startsWith('+') ? phone : `+91${phone}`,
        });
        sent = true;
      } catch (e) { console.warn('twilio sms failed:', e.message); }
    }
    res.json({ ok: true, sent, devCode: sent ? undefined : code });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/otp/verify', async (req, res) => {
  const { phone, code } = req.body;
  const rec = await Otp.findOne({ phone, code, used: false }).sort({ expiresAt: -1 });
  if (!rec || rec.expiresAt < new Date()) return res.status(400).json({ error: 'Invalid or expired OTP' });
  rec.used = true; await rec.save();
  res.json({ ok: true });
});

// ============= ORDERS =============
app.post('/api/orders', authRequired, roleRequired('customer'), async (req, res) => {
  try {
    const { pickup, drop, goodsType, goodsWeight, truckType, shiftDate, shiftTime } = req.body;
    const distanceKm = hav(pickup, drop);
    const estimatedPrice = priceFor(distanceKm, truckType);
    const order = await Order.create({
      _id: uuid(),
      awb: awbCode(),
      customerId: req.user._id,
      pickup, drop, goodsType, goodsWeight, truckType, shiftDate, shiftTime,
      distanceKm, estimatedPrice,
      timeline: [{ status: 'waiting_verification', by: req.user.name, note: 'Order created' }],
    });
    res.json(order);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/orders', authRequired, async (req, res) => {
  const q = {};
  if (req.user.role === 'customer') q.customerId = req.user._id;
  if (req.user.role === 'driver') q.driverId = req.user._id;
  const orders = await Order.find(q).sort({ createdAt: -1 }).lean();
  res.json(orders);
});

app.get('/api/orders/public', async (req, res) => {
  // Public endpoint for the landing page load board
  const orders = await Order.find({ status: 'verified', driverId: null }).sort({ createdAt: -1 }).limit(6).lean();
  res.json(orders);
});

app.get('/api/orders/available', authRequired, roleRequired('driver'), async (req, res) => {
  const orders = await Order.find({ status: 'verified', driverId: null }).sort({ createdAt: -1 }).lean();
  res.json(orders);
});

app.get('/api/orders/all', authRequired, roleRequired('staff'), async (req, res) => {
  const orders = await Order.find({}).sort({ createdAt: -1 }).lean();
  res.json(orders);
});

app.get('/api/orders/:id', authRequired, async (req, res) => {
  const o = await Order.findById(req.params.id).lean();
  if (!o) return res.status(404).json({ error: 'Not found' });
  res.json(o);
});

app.patch('/api/orders/:id/verify', authRequired, roleRequired('staff'), async (req, res) => {
  const { decision, reason } = req.body; // accept | reject
  const o = await Order.findById(req.params.id);
  if (!o) return res.status(404).json({ error: 'Not found' });
  if (decision === 'accept') {
    o.status = 'verified';
    o.timeline.push({ status: 'verified', by: req.user.name, note: 'Load verified by staff' });
  } else {
    o.status = 'rejected';
    o.rejectionReason = reason;
    o.timeline.push({ status: 'rejected', by: req.user.name, note: reason || 'Rejected' });
  }
  await o.save();
  // notify customer via email (best-effort)
  notifyOrder(o, req.user.name).catch(() => { });
  res.json(o);
});

app.patch('/api/orders/:id/accept', authRequired, roleRequired('driver'), async (req, res) => {
  // Atomic single-document update: only succeeds when status='verified' AND no driverId set yet.
  // This prevents two drivers from accepting the same load simultaneously.
  const o = await Order.findOneAndUpdate(
    { _id: req.params.id, status: 'verified', driverId: null },
    {
      $set: {
        driverId: req.user._id,
        status: 'accepted',
      },
      $push: {
        timeline: { status: 'accepted', by: req.user.name, note: 'Driver accepted the load', at: new Date() }
      }
    },
    { new: true }
  );
  if (!o) {
    // Either order doesn't exist or was already taken by another driver
    return res.status(409).json({ error: 'Order is no longer available — another driver may have taken it.' });
  }
  // Set finalPrice if not already set
  if (!o.finalPrice) { o.finalPrice = o.estimatedPrice; await o.save(); }
  res.json(o);
});


app.patch('/api/orders/:id/status', authRequired, roleRequired('driver'), async (req, res) => {
  const { status } = req.body; // picked_up | on_the_way | delivered
  const o = await Order.findById(req.params.id);
  if (!o || o.driverId !== req.user._id) return res.status(403).json({ error: 'Forbidden' });
  if (!['picked_up', 'on_the_way', 'delivered'].includes(status)) return res.status(400).json({ error: 'Bad status' });
  o.status = status;
  o.timeline.push({ status, by: req.user.name });
  await o.save();
  res.json(o);
});

// ============= PUBLIC TRACKING =============
app.post('/api/track', async (req, res) => {
  const { mode, value } = req.body; // mode: awb|phone|order
  let orders = [];
  if (mode === 'awb') orders = await Order.find({ awb: value }).lean();
  else if (mode === 'order') orders = await Order.find({ _id: value }).lean();
  else if (mode === 'phone') {
    const users = await User.find({ phone: value }).select('_id').lean();
    orders = await Order.find({ customerId: { $in: users.map(u => u._id) } }).lean();
  }
  res.json(orders);
});

// ============= // ── DRIVER ROUTES ──
app.post('/api/drivers/profile', authRequired, roleRequired('driver'), async (req, res) => {
  const {
    dob, gender, bio, panNumber, vehicleModel, profilePic,
    licenseNumber, experienceYears, vehicleType, vehicleNumber, vehicleCapacity, documents
  } = req.body;
  const u = await User.findById(req.user._id);
  u.driverProfile = {
    ...u.driverProfile,
    dob, gender, bio, panNumber, vehicleModel, profilePic,
    licenseNumber, experienceYears, vehicleType, vehicleNumber, vehicleCapacity, documents,
    verificationStatus: 'pending'
  };
  await u.save();
  res.json({ token: req.headers.authorization?.split(' ')[1], user: { id: u._id, name: u.name, email: u.email, phone: u.phone, role: u.role, driverProfile: u.driverProfile } });
});

app.patch('/api/drivers/dev-reset-status', authRequired, roleRequired('driver'), async (req, res) => {
  const u = await User.findById(req.user._id);
  if (u.driverProfile) {
    u.driverProfile.verificationStatus = 'incomplete';
    await u.save();
  }
  res.json({ ok: true });
});

app.get('/api/drivers/me', authRequired, roleRequired('driver'), async (req, res) => {
  try {
    const u = await User.findById(req.user._id).select('-passwordHash').lean();
    const orders = await Order.find({ driverId: req.user._id }).sort({ createdAt: -1 }).lean();
    const total = orders.length;
    const delivered = orders.filter(o => o.status === 'delivered').length;
    const active = orders.filter(o => ['accepted', 'picked_up', 'on_the_way'].includes(o.status)).length;
    const pickedUp = orders.filter(o => o.status === 'picked_up' || o.status === 'on_the_way' || o.status === 'delivered').length;
    const totalEarnings = orders.filter(o => o.status === 'delivered').reduce((sum, o) => sum + (o.finalPrice || 0), 0);
    res.json({ user: u, orders, stats: { total, delivered, active, pickedUp, totalEarnings } });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/drivers', authRequired, roleRequired('staff'), async (req, res) => {
  const drivers = await User.find({ role: 'driver' }).select('-passwordHash').lean();
  res.json(drivers);
});

app.patch('/api/drivers/:id/verify', authRequired, roleRequired('staff'), async (req, res) => {
  const { decision, reason } = req.body;
  const u = await User.findById(req.params.id);
  if (!u || u.role !== 'driver') return res.status(404).json({ error: 'Not found' });
  u.driverProfile.verificationStatus = decision === 'approve' ? 'approved' : 'rejected';
  if (decision !== 'approve') u.driverProfile.rejectionReason = reason;
  await u.save();
  res.json(u.driverProfile);
});

// ============= MARKETPLACE =============
app.post('/api/marketplace/listings', authRequired, async (req, res) => {
  const l = await MarketplaceListing.create({
    _id: uuid(), sellerId: req.user._id, sellerName: req.user.name, sellerPhone: req.user.phone,
    ...req.body,
  });
  res.json(l);
});

app.get('/api/marketplace/listings', async (req, res) => {
  const list = await MarketplaceListing.find({ status: 'active' }).sort({ createdAt: -1 }).lean();
  res.json(list);
});

app.get('/api/marketplace/listings/all', authRequired, roleRequired('staff'), async (req, res) => {
  const list = await MarketplaceListing.find({}).sort({ createdAt: -1 }).lean();
  res.json(list);
});

app.patch('/api/marketplace/listings/:id/verify', authRequired, roleRequired('staff'), async (req, res) => {
  const { decision } = req.body;
  const l = await MarketplaceListing.findById(req.params.id);
  if (!l) return res.status(404).json({ error: 'Not found' });
  l.status = decision === 'approve' ? 'active' : 'rejected';
  await l.save();
  res.json(l);
});

app.get('/api/marketplace/listings/:id', async (req, res) => {
  const l = await MarketplaceListing.findById(req.params.id).lean();
  if (!l) return res.status(404).json({ error: 'Not found' });
  res.json(l);
});

app.post('/api/marketplace/listings/:id/interest', async (req, res) => {
  const { name, phone, email, message } = req.body;
  const e = await Enquiry.create({ _id: uuid(), type: 'listing_interest', listingId: req.params.id, name, phone, email, message });
  res.json(e);
});

// ============= ENQUIRIES (Finance / Insurance) =============
app.post('/api/enquiries', async (req, res) => {
  const { type, name, phone, email, vehicleType, rcNumber, message } = req.body;
  if (!['finance', 'insurance'].includes(type)) return res.status(400).json({ error: 'Invalid type' });
  const e = await Enquiry.create({ _id: uuid(), type, name, phone, email, vehicleType, rcNumber, message });
  res.json(e);
});

app.get('/api/enquiries', authRequired, roleRequired('staff'), async (req, res) => {
  const list = await Enquiry.find({}).sort({ createdAt: -1 }).lean();
  res.json(list);
});

app.patch('/api/enquiries/:id', authRequired, roleRequired('staff'), async (req, res) => {
  const { status } = req.body;
  const e = await Enquiry.findById(req.params.id);
  if (!e) return res.status(404).json({ error: 'Not found' });
  e.status = status; await e.save();
  res.json(e);
});

// ============= STATS =============
app.get('/api/stats/dashboard', authRequired, async (req, res) => {
  const role = req.user.role;
  if (role === 'staff') {
    const [total, waiting, verified, delivered, drivers, listings] = await Promise.all([
      Order.countDocuments({}),
      Order.countDocuments({ status: 'waiting_verification' }),
      Order.countDocuments({ status: 'verified' }),
      Order.countDocuments({ status: 'delivered' }),
      User.countDocuments({ role: 'driver' }),
      MarketplaceListing.countDocuments({}),
    ]);
    return res.json({ total, waiting, verified, delivered, drivers, listings });
  }
  if (role === 'customer') {
    const [total, active, delivered] = await Promise.all([
      Order.countDocuments({ customerId: req.user._id }),
      Order.countDocuments({ customerId: req.user._id, status: { $in: ['accepted', 'picked_up', 'on_the_way'] } }),
      Order.countDocuments({ customerId: req.user._id, status: 'delivered' }),
    ]);
    return res.json({ total, active, delivered });
  }
  if (role === 'driver') {
    const [total, active, delivered, available] = await Promise.all([
      Order.countDocuments({ driverId: req.user._id }),
      Order.countDocuments({ driverId: req.user._id, status: { $in: ['accepted', 'picked_up', 'on_the_way'] } }),
      Order.countDocuments({ driverId: req.user._id, status: 'delivered' }),
      Order.countDocuments({ status: 'verified', driverId: null }),
    ]);
    return res.json({ total, active, delivered, available });
  }
  res.json({});
});

// ============= CUSTOMERS (staff) =============
app.get('/api/customers', authRequired, roleRequired('staff'), async (req, res) => {
  try {
    const customers = await User.find({ role: 'customer' }).select('-passwordHash').lean();
    const customerIds = customers.map(c => c._id);
    const orders = await Order.find({ customerId: { $in: customerIds } }).lean();
    const result = customers.map(c => {
      const cOrders = orders.filter(o => o.customerId === c._id);
      const totalSpend = cOrders.reduce((sum, o) => sum + (o.finalPrice || o.estimatedPrice || 0), 0);
      return {
        ...c,
        orderCount: cOrders.length,
        totalSpend,
        activeOrders: cOrders.filter(o => ['accepted', 'picked_up', 'on_the_way'].includes(o.status)).length,
        deliveredOrders: cOrders.filter(o => o.status === 'delivered').length,
      };
    });
    res.json(result);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/customers/:id', authRequired, roleRequired('staff'), async (req, res) => {
  try {
    const customer = await User.findById(req.params.id).select('-passwordHash').lean();
    if (!customer || customer.role !== 'customer') return res.status(404).json({ error: 'Not found' });
    const orders = await Order.find({ customerId: req.params.id }).sort({ createdAt: -1 }).lean();
    const totalSpend = orders.reduce((sum, o) => sum + (o.finalPrice || o.estimatedPrice || 0), 0);
    res.json({ ...customer, orders, totalSpend });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============= NOTIFY =============
async function notifyOrder(order, staffName) {
  if (!process.env.SENDGRID_API_KEY) return;
  const customer = await User.findById(order.customerId).lean();
  if (!customer || !customer.email) return;
  try {
    await sgMail.send({
      to: customer.email,
      from: process.env.NOTIFICATION_FROM_EMAIL,
      subject: `Transmaa Order ${order.awb} - ${order.status}`,
      text: `Your order ${order.awb} is now: ${order.status}. Updated by ${staffName}.`,
    });
  } catch (e) { console.warn('sendgrid failed', e.message); }
}

// ============= SEED =============
async function seed() {
  const count = await User.countDocuments({});
  if (count > 0) return;
  console.log('Seeding demo data...');
  const passwordHash = await bcrypt.hash('Password@123', 10);
  const staff = await User.create({ _id: uuid(), name: 'Admin Staff', email: 'staff@transmaa.com', phone: '+919999900001', passwordHash, role: 'staff' });
  const customer = await User.create({ _id: uuid(), name: 'Ravi Kumar', email: 'customer@transmaa.com', phone: '+919999900002', passwordHash, role: 'customer' });
  const driver = await User.create({
    _id: uuid(), name: 'Suresh Yadav', email: 'driver@transmaa.com', phone: '+919999900003', passwordHash, role: 'driver',
    driverProfile: {
      licenseNumber: 'DL-1420110012345', experienceYears: 8,
      vehicleType: 'LCV', vehicleNumber: 'TS09AB1234', vehicleCapacity: '2 Ton',
      verificationStatus: 'approved', isAvailable: true, currentLocation: 'Hyderabad',
    },
  });
  const listings = [
    {
      make: 'Tata', model: 'Ace Gold', year: 2021, price: 425000, vehicleType: 'Mini Truck', rcNumber: 'TS09AB2211', kmDriven: 45000,
      description: 'Well maintained mini truck, single owner, all papers clear.',
      imageUrls: ['https://images.unsplash.com/photo-1614976523626-d598aafd4fda?crop=entropy&cs=srgb&fm=jpg&w=800']
    },
    {
      make: 'Mahindra', model: 'Bolero Pickup', year: 2020, price: 650000, vehicleType: 'LCV', rcNumber: 'TS10CD3344', kmDriven: 62000,
      description: 'Diesel, excellent condition, ready to work.',
      imageUrls: ['https://images.unsplash.com/photo-1592805144716-feeccccef5ac?crop=entropy&cs=srgb&fm=jpg&w=800']
    },
    {
      make: 'Ashok Leyland', model: 'Dost+', year: 2022, price: 780000, vehicleType: 'LCV', rcNumber: 'AP28EF5566', kmDriven: 28000,
      description: 'Almost new, all-India permit.', imageUrls: []
    },
    {
      make: 'Tata', model: 'Intra V30', year: 2022, price: 550000, vehicleType: 'Pickup', rcNumber: 'MH12PQ8899', kmDriven: 15000,
      description: 'New tyres, valid insurance.', imageUrls: ['https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?crop=entropy&cs=srgb&fm=jpg&w=800']
    },
    {
      make: 'Eicher', model: 'Pro 2049', year: 2019, price: 920000, vehicleType: 'Container', rcNumber: 'KA01AB4455', kmDriven: 85000,
      description: 'Fully closed container, National permit.', imageUrls: ['https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?crop=entropy&cs=srgb&fm=jpg&w=800']
    },
  ];
  for (const l of listings) {
    await MarketplaceListing.create({ _id: uuid(), sellerId: driver._id, sellerName: driver.name, sellerPhone: driver.phone, status: 'active', ...l });
  }

  const loads = [
    {
      pickup: { address: 'Sircilla', city: 'Sircilla', lat: 18.3866, lng: 78.8103 },
      drop: { address: 'Hitech City, Hyderabad', city: 'Hyderabad', lat: 17.4483, lng: 78.3915 },
      goodsType: 'Household Items', goodsWeight: '1 Ton', truckType: 'Mini Truck',
      distanceKm: 150, estimatedPrice: 2500
    },
    {
      pickup: { address: 'Bhiwandi', city: 'Mumbai', lat: 19.2966, lng: 73.0569 },
      drop: { address: 'Whitefield', city: 'Bengaluru', lat: 12.9698, lng: 77.7499 },
      goodsType: 'Textiles', goodsWeight: '6 Ton', truckType: 'Container',
      distanceKm: 980, estimatedPrice: 44100
    },
    {
      pickup: { address: 'Peenya', city: 'Bengaluru', lat: 13.0285, lng: 77.5197 },
      drop: { address: 'Guindy', city: 'Chennai', lat: 13.0067, lng: 80.2206 },
      goodsType: 'Machinery Parts', goodsWeight: '3 Ton', truckType: 'LCV',
      distanceKm: 340, estimatedPrice: 9520
    }
  ];

  for (const l of loads) {
    await Order.create({
      _id: uuid(), awb: awbCode(), customerId: customer._id,
      pickup: l.pickup, drop: l.drop, goodsType: l.goodsType, goodsWeight: l.goodsWeight, truckType: l.truckType,
      shiftDate: '2026-02-01', shiftTime: '10:00', distanceKm: l.distanceKm, estimatedPrice: l.estimatedPrice,
      status: 'verified',
      timeline: [{ status: 'verified', by: staff.name, note: 'Order verified and ready for pickup' }],
    });
  }

  console.log('Seed complete.');
}

// ============= START =============
const PORT = process.env.PORT || process.env.NODE_PORT || 8002;
mongoose.connect(process.env.MONGO_URL, { dbName: process.env.DB_NAME })
  .then(async () => {
    console.log('MongoDB connected:', process.env.DB_NAME);
    await seed();
    app.listen(PORT, '0.0.0.0', () => console.log(`Transmaa Node API on ${PORT}`));
  })
  .catch(err => { console.error('Mongo error', err); process.exit(1); });
