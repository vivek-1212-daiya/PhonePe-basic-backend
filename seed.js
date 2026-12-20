require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dns = require('dns');
const User = require('./src/models/user.model');
const Transaction = require('./src/models/transactions.model');

async function seed() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not set in the environment');
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);
  } catch (error) {
    if (error.code !== 'ECONNREFUSED' || error.syscall !== 'querySrv') {
      throw error;
    }

    console.warn('Atlas SRV lookup failed; retrying with public DNS resolvers');
    dns.setServers(['1.1.1.1', '8.8.8.8']);
    await mongoose.connect(process.env.MONGO_URI);
  }

  console.log('MongoDB connected');

  await Promise.all([
    User.deleteMany({}),
    Transaction.deleteMany({})
  ]);

  const [passwordHash, mpinHash] = await Promise.all([
    bcrypt.hash('password123', 10),
    bcrypt.hash('1234', 10)
  ]);

  const [alice, bob, charlie] = await User.insertMany([
    {
      name: 'Alice Kumar',
      email: 'alice@example.com',
      password: passwordHash,
      phone: '9876543210',
      upiId: 'alice@phonepe',
      balance: 650,
      mpin: mpinHash
    },
    {
      name: 'Bob Sharma',
      email: 'bob@example.com',
      password: passwordHash,
      phone: '9876543211',
      upiId: 'bob@phonepe',
      balance: 750,
      mpin: mpinHash
    },
    {
      name: 'Charlie Singh',
      email: 'charlie@example.com',
      password: passwordHash,
      phone: '9876543212',
      upiId: 'charlie@phonepe',
      balance: 600,
      mpin: mpinHash
    }
  ]);

  await Transaction.insertMany([
    {
      sender: alice._id,
      receiver: alice._id,
      amount: 1000,
      types: 'ADD_MONEY',
      status: 'SUCCESS'
    },
    {
      sender: alice._id,
      receiver: bob._id,
      amount: 250,
      types: 'TRANSFER',
      status: 'SUCCESS'
    },
    {
      sender: alice._id,
      receiver: alice._id,
      amount: 100,
      billerName: 'Electricity Board',
      types: 'BILL_PAYMENT',
      status: 'SUCCESS'
    },
    {
      sender: bob._id,
      receiver: bob._id,
      amount: 600,
      types: 'ADD_MONEY',
      status: 'SUCCESS'
    },
    {
      sender: bob._id,
      receiver: charlie._id,
      amount: 100,
      types: 'TRANSFER',
      status: 'SUCCESS'
    },
    {
      sender: charlie._id,
      receiver: charlie._id,
      amount: 500,
      types: 'ADD_MONEY',
      status: 'SUCCESS'
    },
    {
      sender: charlie._id,
      receiver: charlie._id,
      amount: 50,
      types: 'WITHDRAW',
      status: 'PENDING'
    }
  ]);

  console.log(`Seeded ${3} users and ${7} transactions`);
}

seed()
  .then(async () => {
    await mongoose.disconnect();
  })
  .catch(async (error) => {
    console.error('Seed failed:', error.message);
    await mongoose.disconnect();
    process.exitCode = 1;
  });
