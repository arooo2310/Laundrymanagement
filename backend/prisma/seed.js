import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Clearing existing data...');
  await prisma.booking.deleteMany();
  await prisma.issue.deleteMany();
  await prisma.notice.deleteMany();
  await prisma.machine.deleteMany();
  await prisma.user.deleteMany();

  console.log('Seeding users with hashed passwords...');
  const studentPasswordHash = await bcrypt.hash('password123', 10);
  const adminPasswordHash = await bcrypt.hash('admin123', 10);

  // 1. ADMIN PROFILES (admin@hostel.edu and warden@hostel.edu with password 'admin123')
  const adminUser = await prisma.user.create({
    data: {
      name: 'Warden K. Ramanathan',
      phone: '9876599999',
      email: 'admin@hostel.edu',
      roomNumber: 'Warden Office',
      passwordHash: adminPasswordHash,
      role: 'admin',
      tokens: 99
    }
  });

  const wardenUser = await prisma.user.create({
    data: {
      name: 'Warden K. Ramanathan',
      phone: '9876599998',
      email: 'warden@hostel.edu',
      roomNumber: 'Warden Office (Ground Floor)',
      passwordHash: adminPasswordHash,
      role: 'admin',
      tokens: 99
    }
  });

  // 2. 30 STUDENT RESIDENTS ACROSS FLOORS 1-4
  const studentDataList = [
    // --- Floor 1 ---
    { name: 'Aarav Sharma', phone: '9876500101', email: 'aarav@hostel.edu', roomNumber: 'C-101', tokens: 4 },
    { name: 'Rahul S', phone: '9876500102', email: 'rahul102@hostel.edu', roomNumber: 'C-102', tokens: 3 },
    { name: 'Rohan Verma', phone: '9876500103', email: 'rohan@hostel.edu', roomNumber: 'C-103', tokens: 3 },
    { name: 'Kunal Patel', phone: '9876500104', email: 'kunal@hostel.edu', roomNumber: 'C-104', tokens: 5 },
    { name: 'Sneha Kapur', phone: '9876500105', email: 'sneha@hostel.edu', roomNumber: 'C-105', tokens: 4 },
    { name: 'Divya Mohan', phone: '9876500106', email: 'divya@hostel.edu', roomNumber: 'C-106', tokens: 3 },
    { name: 'Aditya Joshi', phone: '9876500107', email: 'aditya@hostel.edu', roomNumber: 'C-107', tokens: 2 },
    { name: 'Vikram Nair', phone: '9876500108', email: 'vikram@hostel.edu', roomNumber: 'C-108', tokens: 3 },
    { name: 'Kavya Reddy', phone: '9876500109', email: 'kavya@hostel.edu', roomNumber: 'C-109', tokens: 4 },
    { name: 'Shreya Bansal', phone: '9876500110', email: 'shreya@hostel.edu', roomNumber: 'C-110', tokens: 3 },

    // --- Floor 2 ---
    { name: 'Neha Gupta', phone: '9876500201', email: 'neha@hostel.edu', roomNumber: 'C-201', tokens: 3 },
    { name: 'Arjun Menon', phone: '9876500202', email: 'arjun@hostel.edu', roomNumber: 'C-202', tokens: 4 },
    { name: 'Ishita Sen', phone: '9876500203', email: 'ishita@hostel.edu', roomNumber: 'C-203', tokens: 2 },
    { name: 'Tanvi Deshmukh', phone: '9876500204', email: 'tanvi@hostel.edu', roomNumber: 'C-204', tokens: 3 },
    { name: 'Siddharth Jain', phone: '9876500205', email: 'siddharth@hostel.edu', roomNumber: 'C-205', tokens: 5 },
    { name: 'Ananya Iyer', phone: '9876500206', email: 'ananya@hostel.edu', roomNumber: 'C-206', tokens: 3 },
    { name: 'Rohit Verma', phone: '9876500207', email: 'rohit@hostel.edu', roomNumber: 'C-207', tokens: 4 },
    { name: 'Priya Rao', phone: '9876500208', email: 'priya@hostel.edu', roomNumber: 'C-208', tokens: 3 },
    { name: 'Karthik Sundaram', phone: '9876500209', email: 'karthik@hostel.edu', roomNumber: 'C-209', tokens: 3 },
    { name: 'Manish Tiwari', phone: '9876500210', email: 'manish@hostel.edu', roomNumber: 'C-210', tokens: 3 },

    // --- Floor 3 ---
    { name: 'Harsh Vardhan', phone: '9876500301', email: 'harsh@hostel.edu', roomNumber: 'C-301', tokens: 2 },
    { name: 'Ritu Choudhary', phone: '9876500302', email: 'ritu@hostel.edu', roomNumber: 'C-302', tokens: 4 },
    { name: 'Deepak Mishra', phone: '9876500303', email: 'deepak@hostel.edu', roomNumber: 'C-303', tokens: 3 },
    { name: 'Meera Nambiar', phone: '9876500304', email: 'meera@hostel.edu', roomNumber: 'C-304', tokens: 5 },
    { name: 'Rahul S', phone: '9876500308', email: 'rahul308@hostel.edu', roomNumber: 'C-308', tokens: 2 },
    { name: 'Pooja Hegde', phone: '9876500309', email: 'pooja@hostel.edu', roomNumber: 'C-309', tokens: 3 },

    // --- Floor 4 ---
    { name: 'Amit Saxena', phone: '9876500401', email: 'amit@hostel.edu', roomNumber: 'C-401', tokens: 4 },
    { name: 'Varun Chawla', phone: '9876500402', email: 'varun@hostel.edu', roomNumber: 'C-402', tokens: 3 },
    { name: 'Swati Bhatt', phone: '9876500403', email: 'swati@hostel.edu', roomNumber: 'C-403', tokens: 3 },
    { name: 'Nikhil Agarwal', phone: '9876500404', email: 'nikhil@hostel.edu', roomNumber: 'C-404', tokens: 2 }
  ];

  const createdStudents = [];
  for (const s of studentDataList) {
    const student = await prisma.user.create({
      data: {
        name: s.name,
        phone: s.phone,
        email: s.email,
        roomNumber: s.roomNumber,
        passwordHash: studentPasswordHash,
        role: 'student',
        tokens: s.tokens
      }
    });
    createdStudents.push(student);
  }

  console.log(`Created ${createdStudents.length} student users across 4 floors.`);

  // 3. MACHINES M1 - M5
  console.log('Seeding machines M1 - M5...');
  await prisma.machine.createMany({
    data: [
      { id: 'M1', name: 'Machine 1', location: 'Ground Floor', capacity: '7.0 kg Front Load', status: 'active', issues: 0 },
      { id: 'M2', name: 'Machine 2', location: 'Ground Floor', capacity: '7.0 kg Front Load', status: 'active', issues: 0 },
      { id: 'M3', name: 'Machine 3', location: 'Ground Floor', capacity: '8.0 kg Front Load', status: 'out_of_order', issueNote: 'Drum stopped spinning 9 days ago. Technician visit scheduled.', issues: 1 },
      { id: 'M4', name: 'Machine 4', location: 'Terrace (4th Floor)', capacity: '7.5 kg Top Load', status: 'clothes_inside', issueNote: 'Wash finished at 07:15 AM. Clothes still sitting inside idle.', issues: 1 },
      { id: 'M5', name: 'Machine 5', location: 'Terrace (4th Floor)', capacity: '7.5 kg Top Load', status: 'active', issues: 0 }
    ]
  });

  const today = new Date().toISOString().split('T')[0];
  console.log(`Seeding Sunday schedule bookings for today (${today})...`);
  await prisma.booking.createMany({
    data: [
      {
        machineId: 'M1',
        userId: createdStudents[0].id, // Aarav C-101
        washType: 'normal',
        startTime: '07:00',
        endTime: '07:45',
        status: 'completed',
        date: today,
        paidAmount: 20
      },
      {
        machineId: 'M1',
        userId: createdStudents[8].id, // Kavya C-109
        washType: 'heavy',
        startTime: '07:45',
        endTime: '08:45',
        status: 'completed',
        date: today,
        paidAmount: 25
      },
      {
        machineId: 'M1',
        userId: createdStudents[10].id, // Neha C-201
        washType: 'quick',
        startTime: '22:15',
        endTime: '22:45',
        status: 'confirmed',
        date: today,
        paidAmount: 15
      },
      {
        machineId: 'M2',
        userId: createdStudents[1].id, // Rahul S C-102
        washType: 'quick',
        startTime: '07:00',
        endTime: '07:30',
        status: 'completed',
        date: today,
        paidAmount: 15
      },
      {
        machineId: 'M2',
        userId: createdStudents[24].id, // Rahul S C-308
        washType: 'normal',
        startTime: '07:30',
        endTime: '08:15',
        status: 'completed',
        date: today,
        paidAmount: 20
      },
      {
        machineId: 'M4',
        userId: createdStudents[5].id, // Divya C-106
        washType: 'normal',
        startTime: '06:30',
        endTime: '07:15',
        status: 'clothes_left',
        date: today,
        paidAmount: 20
      },
      {
        machineId: 'M5',
        userId: createdStudents[9].id, // Shreya C-110
        washType: 'heavy',
        startTime: '09:00',
        endTime: '10:00',
        status: 'confirmed',
        date: today,
        paidAmount: 25
      },
      {
        machineId: 'M5',
        userId: createdStudents[0].id, // Aarav C-101
        washType: 'quick',
        startTime: '10:00',
        endTime: '10:30',
        status: 'confirmed',
        date: today,
        paidAmount: 15
      }
    ]
  });

  console.log('Seeding issues / grievances...');
  await prisma.issue.createMany({
    data: [
      {
        machineId: 'M3',
        userId: createdStudents[4].id, // Sneha C-105
        category: 'Broken Drum / Motor Stuck',
        title: 'Drum has not spun for 9 days',
        description: 'Six people reported this in WhatsApp but nobody filed an official ticket. Machine fills water then stops spinning completely. Loud humming sound.',
        urgency: 'high',
        status: 'In Progress',
        adminNote: 'Motor replacement ordered. Technician scheduled for Monday morning.'
      },
      {
        machineId: 'M4',
        userId: createdStudents[1].id, // Rahul S C-102
        category: 'Clothes Left Behind',
        title: 'Divya wet laundry left inside for 50+ minutes',
        description: 'Wash finished at 7:15 AM. Resident is not in room. Machine 4 is locked with clothes inside, holding up next resident waiting with bucket on terrace.',
        urgency: 'medium',
        status: 'Reported',
        adminNote: 'Hostel attendant dispatched with laundry bin.'
      },
      {
        machineId: 'M1',
        userId: createdStudents[0].id, // Aarav C-101
        category: 'Water Leakage',
        title: 'Minor puddle underneath the drain pipe',
        description: 'During high speed spin, water seeps from the lower hose joint onto the tiled floor.',
        urgency: 'low',
        status: 'Resolved',
        adminNote: 'Drain clamp tightened by plumber at 09:40 AM. Now dry and safe.'
      }
    ]
  });

  console.log('Seeding official notices...');
  await prisma.notice.createMany({
    data: [
      {
        title: '⚠️ Machine 3 (Ground Floor) Drum Fault - Under Repair',
        message: 'Machine 3 has a motor failure. Technician Mr. Murugan has been officially notified and is scheduled to replace the belt on Monday 10:00 AM. Please do not insert tokens or force open the door.',
        priority: 'urgent',
        badge: 'Urgent Maintenance',
        authorId: adminUser.id
      },
      {
        title: '🧺 Prompt Clothes Collection Reminder (50 min Idle Issue)',
        message: 'Multiple complaints received about finished loads remaining in machines for over 50 minutes (e.g. M4). Residents must collect clothes within 10 minutes of cycle completion. Otherwise clothes will be placed in the hostel laundry trolley.',
        priority: 'high',
        badge: 'Hostel Rule',
        authorId: adminUser.id
      },
      {
        title: '🕒 Sunday Morning Rush Protocol (7:00 AM - 11:00 AM)',
        message: 'Over 40 residents wash clothes every Sunday morning. Please book your time slot in advance on this portal before carrying full buckets down from the 3rd and 4th floors. Unbooked walk-ins will lose their turn.',
        priority: 'normal',
        badge: 'Sunday Guidelines',
        authorId: adminUser.id
      },
      {
        title: '🪙 No More Lost Paper Tokens - Digital Token Booking is Live!',
        message: 'Residents no longer need to buy ₹20 physical paper tokens that get washed or lost in pockets. Booking a slot on this app automatically accounts for your laundry tokens with direct confirmation.',
        priority: 'info',
        badge: 'New Feature',
        authorId: adminUser.id
      }
    ]
  });

  console.log('✅ Seeding completed successfully with Admin and 30 Students!');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
