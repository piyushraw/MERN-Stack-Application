// backend/scripts/createAdmin.js
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const connectDB = require('../config/db');

async function createAdmin() {
  try {
    await connectDB(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/teeth_report_app');

    const defaultEmail = 'kunal@gmail.com';
    const defaultPassword = 'qwerty';

    // Check if an admin already exists
    const existingAdmin = await User.findOne({ role: 'admin' });
    if (existingAdmin) {
      console.log(`✅ Admin already exists: ${existingAdmin.email}`);
      process.exit(0);
    }

    // Check if user with same email exists
    const existingUser = await User.findOne({ email: defaultEmail });
    if (existingUser) {
      console.log(`⚠️ User with email ${defaultEmail} already exists but is not admin. Please update manually.`);
      process.exit(1);
    }

    // Create new admin
    const hash = await bcrypt.hash(defaultPassword, 10);
    const admin = await User.create({
      name: 'Admin',
      email: defaultEmail,
      passwordHash: hash,
      role: 'admin'
    });

    console.log(`🎉 Admin created: ${admin.email} / ${defaultPassword}`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Error creating admin:', err);
    process.exit(1);
  }
}

createAdmin();
