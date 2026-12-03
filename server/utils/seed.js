import dns from 'node:dns';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Room from '../models/Room.js';
import Allocation from '../models/Allocation.js';
import Fee from '../models/Fee.js';
import Complaint from '../models/Complaint.js';
import Notice from '../models/Notice.js';

try {
  dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);
} catch {
  // Ignore
}

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB for seeding...');

    // 1. Users
    let admin = await User.findOne({ email: 'admin@hostelhub.com' });
    if (!admin) {
      admin = await User.create({
        name: 'Admin User',
        email: 'admin@hostelhub.com',
        password: 'admin123',
        role: 'admin',
        phone: '9876543210',
        gender: 'Male',
        isActive: true,
      });
      console.log('✅ Admin user created');
    }

    let student1 = await User.findOne({ email: 'student@hostelhub.com' });
    if (!student1) {
      student1 = await User.create({
        name: 'Rahul Sharma',
        email: 'student@hostelhub.com',
        password: 'student123',
        role: 'student',
        phone: '9876543211',
        enrollmentNo: 'EN2024001',
        department: 'Computer Science',
        gender: 'Male',
        guardianName: 'Mr. Sharma',
        guardianPhone: '9876543212',
        isActive: true,
      });
      console.log('✅ Student 1 created: Rahul Sharma');
    }

    let student2 = await User.findOne({ email: 'priya@hostelhub.com' });
    if (!student2) {
      student2 = await User.create({
        name: 'Priya Patel',
        email: 'priya@hostelhub.com',
        password: 'student123',
        role: 'student',
        phone: '9876543213',
        enrollmentNo: 'EN2024002',
        department: 'Information Technology',
        gender: 'Female',
        guardianName: 'Dr. Patel',
        guardianPhone: '9876543214',
        isActive: true,
      });
      console.log('✅ Student 2 created: Priya Patel');
    }

    let student3 = await User.findOne({ email: 'amit@hostelhub.com' });
    if (!student3) {
      student3 = await User.create({
        name: 'Amit Verma',
        email: 'amit@hostelhub.com',
        password: 'student123',
        role: 'student',
        phone: '9876543215',
        enrollmentNo: 'EN2024003',
        department: 'Mechanical Engineering',
        gender: 'Male',
        guardianName: 'S. K. Verma',
        guardianPhone: '9876543216',
        isActive: true,
      });
      console.log('✅ Student 3 created: Amit Verma');
    }

    let student4 = await User.findOne({ email: 'sneha@hostelhub.com' });
    if (!student4) {
      student4 = await User.create({
        name: 'Sneha Reddy',
        email: 'sneha@hostelhub.com',
        password: 'student123',
        role: 'student',
        phone: '9876543217',
        enrollmentNo: 'EN2024004',
        department: 'Electronics',
        gender: 'Female',
        guardianName: 'K. Reddy',
        guardianPhone: '9876543218',
        isActive: true,
      });
      console.log('✅ Student 4 created: Sneha Reddy');
    }

    // 2. Rooms
    const roomDefinitions = [
      {
        roomNumber: 'A-101',
        block: 'A',
        floor: 1,
        roomType: 'Double',
        capacity: 2,
        currentOccupancy: 0,
        feePerSemester: 25000,
        status: 'Available',
        amenities: ['Wi-Fi', 'Attached Bathroom', 'Balcony', 'Study Table', 'Cupboard'],
      },
      {
        roomNumber: 'A-102',
        block: 'A',
        floor: 1,
        roomType: 'Single',
        capacity: 1,
        currentOccupancy: 0,
        feePerSemester: 35000,
        status: 'Available',
        amenities: ['Wi-Fi', 'Attached Bathroom', 'AC', 'Study Table', 'Cupboard'],
      },
      {
        roomNumber: 'A-103',
        block: 'A',
        floor: 1,
        roomType: 'Triple',
        capacity: 3,
        currentOccupancy: 0,
        feePerSemester: 20000,
        status: 'Available',
        amenities: ['Wi-Fi', 'Study Table', 'Cupboard', 'Ceiling Fan'],
      },
      {
        roomNumber: 'B-201',
        block: 'B',
        floor: 2,
        roomType: 'Double',
        capacity: 2,
        currentOccupancy: 0,
        feePerSemester: 26000,
        status: 'Available',
        amenities: ['Wi-Fi', 'Attached Bathroom', 'Study Table', 'Balcony'],
      },
      {
        roomNumber: 'B-202',
        block: 'B',
        floor: 2,
        roomType: 'Double',
        capacity: 2,
        currentOccupancy: 0,
        feePerSemester: 26000,
        status: 'Available',
        amenities: ['Wi-Fi', 'Study Table', 'Cupboard'],
      },
      {
        roomNumber: 'B-203',
        block: 'B',
        floor: 2,
        roomType: 'Quad',
        capacity: 4,
        currentOccupancy: 0,
        feePerSemester: 18000,
        status: 'Available',
        amenities: ['Wi-Fi', 'Study Table', 'Cupboard'],
      },
      {
        roomNumber: 'C-301',
        block: 'C',
        floor: 3,
        roomType: 'Single',
        capacity: 1,
        currentOccupancy: 0,
        feePerSemester: 38000,
        status: 'Maintenance',
        amenities: ['Wi-Fi', 'Attached Bathroom', 'AC'],
      },
      {
        roomNumber: 'C-302',
        block: 'C',
        floor: 3,
        roomType: 'Double',
        capacity: 2,
        currentOccupancy: 0,
        feePerSemester: 27000,
        status: 'Available',
        amenities: ['Wi-Fi', 'Balcony', 'Study Table'],
      },
    ];

    const seededRooms = {};
    for (const rDef of roomDefinitions) {
      let room = await Room.findOne({ roomNumber: rDef.roomNumber });
      if (!room) {
        room = await Room.create(rDef);
        console.log(`✅ Room ${room.roomNumber} created`);
      }
      seededRooms[rDef.roomNumber] = room;
    }

    // 3. Allocations
    const roomA101 = seededRooms['A-101'];
    const roomB202 = seededRooms['B-202'];

    // Allocate student1 (Rahul Sharma) to A-101, Bed 1
    const alloc1Exists = await Allocation.findOne({ student: student1._id, status: 'Active' });
    if (!alloc1Exists && roomA101) {
      await Allocation.create({
        student: student1._id,
        room: roomA101._id,
        bedNumber: 1,
        academicYear: '2024-2025',
        startDate: new Date('2024-08-01'),
        status: 'Active',
        remarks: 'Allocated during Fall Semester',
      });
      roomA101.currentOccupancy += 1;
      await roomA101.save();
      console.log('✅ Allocated Rahul Sharma to A-101 (Bed 1)');
    }

    // Allocate student2 (Priya Patel) to A-101, Bed 2 (Roommate of Rahul Sharma)
    const alloc2Exists = await Allocation.findOne({ student: student2._id, status: 'Active' });
    if (!alloc2Exists && roomA101) {
      await Allocation.create({
        student: student2._id,
        room: roomA101._id,
        bedNumber: 2,
        academicYear: '2024-2025',
        startDate: new Date('2024-08-01'),
        status: 'Active',
        remarks: 'Allocated during Fall Semester',
      });
      roomA101.currentOccupancy += 1;
      roomA101.status = roomA101.currentOccupancy >= roomA101.capacity ? 'Occupied' : 'Available';
      await roomA101.save();
      console.log('✅ Allocated Priya Patel to A-101 (Bed 2)');
    }

    // Allocate student3 (Amit Verma) to B-202, Bed 1
    const alloc3Exists = await Allocation.findOne({ student: student3._id, status: 'Active' });
    if (!alloc3Exists && roomB202) {
      await Allocation.create({
        student: student3._id,
        room: roomB202._id,
        bedNumber: 1,
        academicYear: '2024-2025',
        startDate: new Date('2024-08-15'),
        status: 'Active',
        remarks: 'Direct allocation',
      });
      roomB202.currentOccupancy += 1;
      roomB202.status = roomB202.currentOccupancy >= roomB202.capacity ? 'Occupied' : 'Available';
      await roomB202.save();
      console.log('✅ Allocated Amit Verma to B-202 (Bed 1)');
    }

    // 4. Fees
    const alloc1 = await Allocation.findOne({ student: student1._id, status: 'Active' });
    const fee1Exists = await Fee.findOne({ student: student1._id, semester: 'Semester 1' });
    if (!fee1Exists && alloc1) {
      await Fee.create({
        student: student1._id,
        allocation: alloc1._id,
        amount: 25000,
        paidAmount: 25000,
        balance: 0,
        dueDate: new Date('2024-09-01'),
        paidDate: new Date('2024-08-15'),
        semester: 'Semester 1',
        academicYear: '2024-2025',
        paymentStatus: 'Paid',
        paymentMethod: 'UPI',
        transactionId: 'UPI-982341209',
        receiptNumber: 'REC-2024-00101',
      });
      console.log('✅ Fee created for Rahul Sharma (Paid in full - ₹25,000)');
    }

    const alloc2 = await Allocation.findOne({ student: student2._id, status: 'Active' });
    const fee2Exists = await Fee.findOne({ student: student2._id, semester: 'Semester 1' });
    if (!fee2Exists && alloc2) {
      await Fee.create({
        student: student2._id,
        allocation: alloc2._id,
        amount: 25000,
        paidAmount: 15000,
        balance: 10000,
        dueDate: new Date('2024-09-01'),
        paidDate: new Date('2024-08-20'),
        semester: 'Semester 1',
        academicYear: '2024-2025',
        paymentStatus: 'Partial',
        paymentMethod: 'NetBanking',
        transactionId: 'NB-48192348',
        receiptNumber: 'REC-2024-00102',
      });
      console.log('✅ Fee created for Priya Patel (Partial - ₹15,000 / ₹25,000)');
    }

    const alloc3 = await Allocation.findOne({ student: student3._id, status: 'Active' });
    const fee3Exists = await Fee.findOne({ student: student3._id, semester: 'Semester 1' });
    if (!fee3Exists && alloc3) {
      await Fee.create({
        student: student3._id,
        allocation: alloc3._id,
        amount: 26000,
        paidAmount: 0,
        balance: 26000,
        dueDate: new Date('2024-09-01'),
        semester: 'Semester 1',
        academicYear: '2024-2025',
        paymentStatus: 'Pending',
      });
      console.log('✅ Fee created for Amit Verma (Pending - ₹26,000)');
    }

    const fee4Exists = await Fee.findOne({ student: student4._id, semester: 'Semester 1' });
    if (!fee4Exists) {
      await Fee.create({
        student: student4._id,
        amount: 20000,
        paidAmount: 0,
        balance: 20000,
        dueDate: new Date('2024-08-01'),
        semester: 'Semester 1',
        academicYear: '2024-2025',
        paymentStatus: 'Pending',
      });
      console.log('✅ Fee created for Sneha Reddy (Overdue Pending - ₹20,000)');
    }

    // 5. Complaints
    const complaint1Exists = await Complaint.findOne({ title: 'Wi-Fi signal drops frequently in evening' });
    if (!complaint1Exists && alloc1) {
      await Complaint.create({
        student: student1._id,
        room: alloc1.room,
        title: 'Wi-Fi signal drops frequently in evening',
        category: 'Wifi',
        description: 'Between 7 PM and 10 PM, the Wi-Fi signal in Block A Room 101 drops repeatedly, disconnecting online study lectures.',
        priority: 'Medium',
        status: 'In Progress',
        adminRemarks: 'Campus IT technician dispatched to replace router access point on Floor 1.',
      });
      console.log('✅ Complaint created for Rahul Sharma (In Progress - Wi-Fi)');
    }

    const complaint2Exists = await Complaint.findOne({ title: 'Leaking bathroom faucet in Room A-101' });
    if (!complaint2Exists && alloc2) {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 2);
      await Complaint.create({
        student: student2._id,
        room: alloc2.room,
        title: 'Leaking bathroom faucet in Room A-101',
        category: 'Plumbing',
        description: 'The cold water tap in the attached bathroom is dripping continuously.',
        priority: 'High',
        status: 'Resolved',
        adminRemarks: 'Plumber repaired washer and tightened valve.',
        resolvedDate: pastDate,
      });
      console.log('✅ Complaint created for Priya Patel (Resolved - Plumbing)');
    }

    const complaint3Exists = await Complaint.findOne({ title: 'Study table drawer lock broken' });
    if (!complaint3Exists && alloc3) {
      await Complaint.create({
        student: student3._id,
        room: alloc3.room,
        title: 'Study table drawer lock broken',
        category: 'Carpentry',
        description: 'The key does not turn in the study desk drawer lock.',
        priority: 'Low',
        status: 'Pending',
      });
      console.log('✅ Complaint created for Amit Verma (Pending - Carpentry)');
    }

    // 6. Notices
    const notice1Exists = await Notice.findOne({ title: 'Annual Hostel Maintenance & Wi-Fi Speed Upgrade' });
    if (!notice1Exists) {
      await Notice.create({
        postedBy: admin._id,
        title: 'Annual Hostel Maintenance & Wi-Fi Speed Upgrade',
        content: 'Please note that the campus IT team will be upgrading optical fiber cables and Wi-Fi access points this Saturday from 10:00 AM to 2:00 PM. High-speed 5G Wi-Fi coverage will be restored across all residential blocks by 3:00 PM.',
        category: 'Maintenance',
        priority: 'High',
        targetAudience: 'All',
        isPinned: true,
      });
      console.log('✅ Notice 1 created (Maintenance - Pinned)');
    }

    const notice2Exists = await Notice.findOne({ title: 'Hostel Curfew & Quiet Hours Reminder' });
    if (!notice2Exists) {
      await Notice.create({
        postedBy: admin._id,
        title: 'Hostel Curfew & Quiet Hours Reminder',
        content: 'All residents are reminded that main hostel gates close strictly at 10:00 PM. Quiet hours are observed between 8:00 PM and 6:00 AM to support students preparing for upcoming mid-semester examinations. Please adhere to hostel rules.',
        category: 'Rules',
        priority: 'Normal',
        targetAudience: 'Students',
        isPinned: true,
      });
      console.log('✅ Notice 2 created (Rules - Pinned)');
    }

    const notice3Exists = await Notice.findOne({ title: 'Inter-Hostel Table Tennis & Badminton Tournament' });
    if (!notice3Exists) {
      await Notice.create({
        postedBy: admin._id,
        title: 'Inter-Hostel Table Tennis & Badminton Tournament',
        content: 'Registrations are now open for the annual Inter-Hostel sports tournament. Interested participants should sign up at the recreational room notice desk before Friday.',
        category: 'Event',
        priority: 'Normal',
        targetAudience: 'All',
        isPinned: false,
      });
      console.log('✅ Notice 3 created (Event)');
    }

    console.log('\n🎉 Phase 5 Seeding Completed Successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error.message);
    process.exit(1);
  }
};

seedData();
