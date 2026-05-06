require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');
    
    const User = require('./models/User');
    
    // Delete existing admin if any
    await User.deleteMany({ email: 'admin@foodlens.com' });
    
    // Create new admin with properly hashed password
    const admin = new User({
      fullName: 'Admin',
      email: 'admin@foodlens.com',
      phone: '03000000000',
      password: 'admin123',  // Will be hashed by the pre-save hook
      role: 'admin'
    });
    
    await admin.save();
    console.log('✅ Admin user created successfully!');
    console.log('Email: admin@foodlens.com');
    console.log('Password: admin123');
    console.log('Hashed password:', admin.password.substring(0, 20) + '...');
    
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

createAdmin();