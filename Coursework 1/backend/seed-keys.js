const mongoose = require('mongoose');
const dotenv = require('dotenv');
const ApiKey = require('./models/ApiKey');

dotenv.config();

const seedKeys = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');

    await ApiKey.deleteMany();
    
    await ApiKey.create([
      {
        key: 'dashboard-key-12345',
        clientName: 'Analytics Dashboard',
        permissions: ['read:analytics', 'read:alumni']
      },
      {
        key: 'ar-app-key-98765',
        clientName: 'Mobile AR App',
        permissions: ['read:alumni_of_day']
      }
    ]);

    console.log('API Keys Seeded...');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedKeys();
