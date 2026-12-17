import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from './config/db.js';
import { Subscription } from './models/Subscription.js';

function daysFromNow(days) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date;
}

const SAMPLE_SUBSCRIPTIONS = [
  {
    name: 'GitHub Copilot Pro',
    provider: 'GitHub',
    category: 'Cloud & Dev',
    amount: 850,
    billingCycle: 'monthly',
    nextRenewalDate: daysFromNow(3),
    status: 'active',
    notes: 'AI pair-programming license',
  },
  {
    name: 'MongoDB Atlas M2',
    provider: 'MongoDB Inc.',
    category: 'Cloud & Dev',
    amount: 750,
    billingCycle: 'monthly',
    nextRenewalDate: daysFromNow(6),
    status: 'active',
    notes: 'Shared cluster for side projects',
  },
  {
    name: 'Notion Plus',
    provider: 'Notion Labs',
    category: 'Productivity',
    amount: 4800,
    billingCycle: 'yearly',
    nextRenewalDate: daysFromNow(22),
    status: 'active',
    notes: 'Study notes and project wiki',
  },
  {
    name: 'Spotify Premium',
    provider: 'Spotify',
    category: 'Entertainment',
    amount: 119,
    billingCycle: 'monthly',
    nextRenewalDate: daysFromNow(14),
    status: 'active',
    notes: 'Individual plan',
  },
  {
    name: 'Figma Professional',
    provider: 'Figma',
    category: 'Productivity',
    amount: 1000,
    billingCycle: 'monthly',
    nextRenewalDate: daysFromNow(18),
    status: 'paused',
    notes: 'Paused until next UI sprint',
  },
  {
    name: 'Cult.fit Elite',
    provider: 'Cure.fit',
    category: 'Health & Fitness',
    amount: 14999,
    billingCycle: 'yearly',
    nextRenewalDate: daysFromNow(90),
    status: 'cancelled',
    notes: 'Switched to local gym',
  },
];

async function seedDatabase() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/subtrack';
  await connectDatabase(mongoUri);
  await Subscription.deleteMany({});
  await Subscription.insertMany(SAMPLE_SUBSCRIPTIONS);
  console.log(`Seeded ${SAMPLE_SUBSCRIPTIONS.length} sample subscriptions.`);
  await mongoose.disconnect();
}

seedDatabase().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
