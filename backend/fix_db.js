require('dotenv').config({ path: '.env' });
const mongoose = require('mongoose');
const { User } = require('./models');

async function run() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb+srv://papun:papun123@cluster0.e7m7t.mongodb.net/transma-logistic?retryWrites=true&w=majority');
  
  const res = await User.updateMany(
    { role: 'driver', 'driverProfile.verificationStatus': 'pending' },
    { $set: { 'driverProfile.verificationStatus': 'incomplete' } }
  );
  
  console.log(`Updated ${res.modifiedCount} drivers from pending to incomplete.`);
  process.exit(0);
}

run();
