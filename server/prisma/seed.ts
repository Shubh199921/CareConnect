import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting CareConnect database seeding...');

  const adminPassword = await bcrypt.hash('AdminPassword123!', 10);
  const patientPassword = await bcrypt.hash('UserPassword123!', 10);

  // 1. Seed Admin User
  const admin = await prisma.user.upsert({
    where: { email: 'admin@careconnect.health' },
    update: {},
    create: {
      email: 'admin@careconnect.health',
      passwordHash: adminPassword,
      role: 'ADMIN',
      profile: {
        create: {
          fullName: 'Dr. System Administrator',
          city: 'Pune',
          state: 'Maharashtra',
        },
      },
    },
  });

  console.log(`👤 Admin user verified: ${admin.email}`);

  // 2. Seed Default Patient User
  const patient = await prisma.user.upsert({
    where: { email: 'user@example.com' },
    update: {},
    create: {
      email: 'user@example.com',
      passwordHash: patientPassword,
      role: 'PATIENT',
      profile: {
        create: {
          fullName: 'Rahul Sharma',
          age: 28,
          gender: 'male',
          city: 'Pune',
          state: 'Maharashtra',
          pincode: '411004',
          bloodGroup: 'B+',
          emergencyContactName: 'Sunita Sharma',
          emergencyContactPhone: '+91 9876543210',
        },
      },
    },
  });

  console.log(`👤 Patient user verified: ${patient.email}`);

  // 3. Seed Symptom Categories
  const categories = [
    { id: 'respiratory', name: 'Respiratory System' },
    { id: 'cardiovascular', name: 'Cardiovascular System' },
    { id: 'gastrointestinal', name: 'Gastrointestinal System' },
    { id: 'neurological', name: 'Nervous System & Brain' },
    { id: 'general', name: 'General & Systemic' },
    { id: 'ent', name: 'Ear, Nose & Throat (ENT)' },
    { id: 'dermatological', name: 'Skin & Dermatology' },
  ];

  for (const cat of categories) {
    await prisma.symptomCategory.upsert({
      where: { id: cat.id },
      update: {},
      create: { id: cat.id, name: cat.name },
    });
  }

  console.log('✅ Database seeding finished successfully.');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
