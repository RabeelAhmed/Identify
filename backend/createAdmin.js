const mongoose = require('mongoose');
const User = require('./models/User');
const dotenv = require('dotenv');

dotenv.config();

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/identify');
    
    const email = 'admin@identify.com';
    const existing = await User.findOne({ email });
    
    if (existing) {
      console.log('Admin user already exists!');
      process.exit(0);
    }
    
    const admin = new User({
      name: 'Admin User',
      email: email,
      password: 'adminpassword123',
      role: 'Admin'
    });
    
    await admin.save();
    console.log('Admin user created successfully!');
    console.log('Email: admin@identify.com');
    console.log('Password: adminpassword123');
    process.exit(0);
  } catch (err) {
    console.error('Error creating admin:', err);
    process.exit(1);
  }
};

createAdmin();
