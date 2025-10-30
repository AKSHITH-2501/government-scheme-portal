// Run this script with: node backend/data/sampleUsers.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/government_scheme_portal';

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'viewer'], default: 'viewer' }
});
const User = mongoose.model('User', userSchema);

async function createSampleUsers() {
  await mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });

  const users = [
    {
      username: 'admin1',
      password: await bcrypt.hash('adminpass', 10),
      role: 'admin'
    },
    {
      username: 'viewer1',
      password: await bcrypt.hash('viewerpass', 10),
      role: 'viewer'
    }
  ];

  for (const user of users) {
    const exists = await User.findOne({ username: user.username });
    if (!exists) {
      await User.create(user);
      console.log(`Created user: ${user.username} (${user.role})`);
    } else {
      console.log(`User already exists: ${user.username}`);
    }
  }
  await mongoose.disconnect();
  console.log('Done.');
}

createSampleUsers().catch(err => { console.error(err); process.exit(1); });
