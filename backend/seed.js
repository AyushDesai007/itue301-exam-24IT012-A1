require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Doctor = require('./models/Doctor');
const User = require('./models/User');
const Appointment = require('./models/Appointment');

const SEED_DOCTORS = [
  {
    name: 'Dr. Aarav Mehta',
    specialization: 'Cardiology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Riya Shah',
    specialization: 'Dermatology',
    consultationFee: 400,
    isAvailable: true,
  },
  {
    name: 'Dr. Nikhil Patel',
    specialization: 'Orthopedics',
    consultationFee: 600,
    isAvailable: false,
  },
];

async function seed() {
  await connectDB();

  for (const docData of SEED_DOCTORS) {
    await Doctor.findOneAndUpdate(
      { name: docData.name, specialization: docData.specialization },
      docData,
      { upsert: true, returnDocument: 'after', runValidators: true }
    );
  }

  const doctorPassword = await bcrypt.hash('doctor123', 10);
  await User.findOneAndUpdate(
    { email: 'doctor@medislot.com' },
    {
      name: 'Dr. Aarav Mehta',
      email: 'doctor@medislot.com',
      password: doctorPassword,
      phone: '9876543210',
      role: 'doctor',
    },
    { upsert: true, new: true, runValidators: true }
  );

  const patientPassword = await bcrypt.hash('patient123', 10);
  await User.findOneAndUpdate(
    { email: 'patient@medislot.com' },
    {
      name: 'Ayush Desai',
      email: 'patient@medislot.com',
      password: patientPassword,
      phone: '9876543211',
      role: 'patient',
    },
    { upsert: true, new: true, runValidators: true }
  );

  await Appointment.syncIndexes();

  const doctors = await Doctor.find().sort({ name: 1 }).lean();
  console.log('Seeded doctors:');
  doctors.forEach((d) => {
    console.log(
      `  - ${d._id} | ${d.name} (${d.specialization}) | ₹${d.consultationFee} | isAvailable=${d.isAvailable}`
    );
  });
  console.log('Seeded users:');
  console.log('  - Doctor login: doctor@medislot.com / doctor123 (role: doctor)');
  console.log('  - Patient login: patient@medislot.com / patient123 (role: patient)');

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
