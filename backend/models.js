const mongoose = require('mongoose');
const { Schema } = mongoose;

const UserSchema = new Schema({
  _id: { type: String },
  name: String,
  email: { type: String, unique: true, sparse: true },
  phone: String,
  passwordHash: String,
  role: { type: String, enum: ['customer', 'driver', 'staff'], required: true },
  // driver-only fields
  driverProfile: {
    dob: Date,
    gender: String,
    bio: String,
    panNumber: String,
    vehicleModel: String,
    profilePic: String, // base64 string
    licenseNumber: String,
    experienceYears: Number,
    vehicleType: String,
    vehicleNumber: String,
    vehicleCapacity: String,
    documents: [String],
    verificationStatus: { type: String, enum: ['incomplete', 'pending', 'approved', 'rejected'], default: 'incomplete' },
    rejectionReason: String,
    isAvailable: { type: Boolean, default: true },
    currentLocation: String,
  },
  createdAt: { type: Date, default: Date.now },
}, { _id: false });

const OrderSchema = new Schema({
  _id: { type: String },
  awb: { type: String, unique: true }, // tracking ID
  customerId: { type: String, ref: 'User', required: true },
  driverId: { type: String, ref: 'User', default: null },
  pickup: {
    address: String,
    city: String,
    lat: Number,
    lng: Number,
  },
  drop: {
    address: String,
    city: String,
    lat: Number,
    lng: Number,
  },
  goodsType: String,
  goodsWeight: String,
  truckType: String,
  shiftDate: String,
  shiftTime: String,
  distanceKm: Number,
  estimatedPrice: Number,
  finalPrice: Number,
  status: {
    type: String,
    enum: ['waiting_verification', 'verified', 'rejected', 'accepted', 'picked_up', 'on_the_way', 'delivered', 'cancelled'],
    default: 'waiting_verification',
  },
  rejectionReason: String,
  timeline: [{
    status: String,
    at: { type: Date, default: Date.now },
    by: String,
    note: String,
  }],
  createdAt: { type: Date, default: Date.now },
}, { _id: false });

const MarketplaceListingSchema = new Schema({
  _id: { type: String },
  sellerId: { type: String, ref: 'User' },
  sellerName: String,
  sellerPhone: String,
  vehicleType: String,
  make: String,
  model: String,
  year: Number,
  price: Number,
  rcNumber: String,
  kmDriven: Number,
  description: String,
  imageUrls: [String],
  status: { type: String, enum: ['pending', 'active', 'sold', 'rejected'], default: 'pending' },
  createdAt: { type: Date, default: Date.now },
}, { _id: false });

const EnquirySchema = new Schema({
  _id: { type: String },
  type: { type: String, enum: ['finance', 'insurance', 'listing_interest'], required: true },
  name: String,
  phone: String,
  email: String,
  vehicleType: String,
  rcNumber: String,
  listingId: String,
  message: String,
  status: { type: String, enum: ['new', 'contacted', 'closed'], default: 'new' },
  createdAt: { type: Date, default: Date.now },
}, { _id: false });

const OtpSchema = new Schema({
  _id: { type: String },
  phone: String,
  code: String,
  expiresAt: Date,
  used: { type: Boolean, default: false },
}, { _id: false });

module.exports = {
  User: mongoose.model('User', UserSchema),
  Order: mongoose.model('Order', OrderSchema),
  MarketplaceListing: mongoose.model('MarketplaceListing', MarketplaceListingSchema),
  Enquiry: mongoose.model('Enquiry', EnquirySchema),
  Otp: mongoose.model('Otp', OtpSchema),
};
