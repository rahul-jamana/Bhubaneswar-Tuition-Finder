const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Student = require('./models/Student');
const Tutor = require('./models/Tutor');
const Subject = require('./models/Subject');
const Review = require('./models/Review');
const DemoBooking = require('./models/DemoBooking');

const subjects = [
  { name: 'Mathematics', category: 'Secondary' },
  { name: 'Physics', category: 'Higher Secondary' },
  { name: 'Chemistry', category: 'Higher Secondary' },
  { name: 'Biology', category: 'Higher Secondary' },
  { name: 'Computer Science', category: 'Secondary' },
  { name: 'English', category: 'Secondary' },
  { name: 'Odia', category: 'Languages' },
  { name: 'Sanskrit', category: 'Languages' },
  { name: 'History & Civics', category: 'Secondary' },
  { name: 'Geography', category: 'Secondary' },
  { name: 'Science', category: 'Primary' },
  { name: 'Social Studies', category: 'Primary' }
];

const seedData = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/tuition-finder');
    console.log('Database connected for seeding...');

    // Clear existing data
    await User.deleteMany();
    await Student.deleteMany();
    await Tutor.deleteMany();
    await Subject.deleteMany();
    await Review.deleteMany();
    await DemoBooking.deleteMany();
    console.log('Cleared existing collections...');

    // Insert Subjects
    const createdSubjects = await Subject.insertMany(subjects);
    console.log(`Seeded ${createdSubjects.length} subjects.`);

    // Salt for passwords
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);
    const studentPassword = await bcrypt.hash('student123', salt);
    const tutorPassword = await bcrypt.hash('tutor123', salt);

    // Create Admin User
    const adminUser = await User.create({
      email: 'admin@tuitionfinder.com',
      password: 'admin123', // hooks will trigger pre-save hashing
      role: 'admin'
    });
    console.log('Admin account created: admin@tuitionfinder.com / admin123');

    // Create Student User
    const studentUser = await User.create({
      email: 'student@tuitionfinder.com',
      password: 'student123',
      role: 'student'
    });

    const studentProfile = await Student.create({
      user: studentUser._id,
      name: 'Aditya Mohanty',
      phone: '9876543210',
      parentName: 'Ramesh Mohanty',
      class: 'Class X',
      board: 'CBSE',
      area: 'Saheed Nagar'
    });
    console.log('Student account created: student@tuitionfinder.com / student123');

    // Create a Primary Tutor User
    const mainTutorUser = await User.create({
      email: 'tutor@tuitionfinder.com',
      password: 'tutor123',
      role: 'tutor'
    });

    const mainTutorProfile = await Tutor.create({
      user: mainTutorUser._id,
      name: 'Dr. Smruti Ranjan',
      phone: '8765432109',
      qualification: 'M.Sc, Ph.D in Mathematics (Utkal University)',
      experience: 12,
      subjects: ['Mathematics', 'Physics'],
      classes: ['Class IX', 'Class X', 'Class XI', 'Class XII'],
      boards: ['CBSE', 'ICSE', 'State Board'],
      fees: 2500,
      availability: ['Weekdays Evening', 'Weekends Morning'],
      teachingMode: ['offline', 'home'],
      area: 'Patia',
      latitude: 20.3533,
      longitude: 85.8189,
      bio: 'Providing conceptual mathematics classes for secondary and higher secondary students. Specialized in CBSE and ICSE boards with track record of top scores.',
      rating: 4.8,
      reviewsCount: 1,
      isVerified: true
    });
    console.log('Primary Tutor account created: tutor@tuitionfinder.com / tutor123');

    // Seed additional Tutors in key Bhubaneswar areas
    const tutorsData = [
      {
        email: 'soumya@tuitionfinder.com',
        password: 'tutor123',
        name: 'Soumya Ranjan Nayak',
        phone: '9439123456',
        qualification: 'B.Tech in Computer Science, IIT Bhubaneswar',
        experience: 4,
        subjects: ['Computer Science', 'Mathematics'],
        classes: ['Class VIII', 'Class IX', 'Class X'],
        boards: ['CBSE', 'ICSE'],
        fees: 1800,
        availability: ['Weekends Morning', 'Weekends Evening'],
        teachingMode: ['online', 'offline'],
        area: 'Jayadev Vihar',
        latitude: 20.3086,
        longitude: 85.8242,
        bio: 'Coding enthusiast and experienced computer instructor. I teach python, java, and secondary maths using interactive visual tools.',
        rating: 4.5,
        reviewsCount: 1,
        isVerified: true
      },
      {
        email: 'priyanka@tuitionfinder.com',
        password: 'tutor123',
        name: 'Priyanka Das',
        phone: '9040778899',
        qualification: 'M.Sc in Biology (Ravenshaw University)',
        experience: 7,
        subjects: ['Biology', 'Science'],
        classes: ['Class VI', 'Class VII', 'Class VIII', 'Class IX', 'Class X'],
        boards: ['CBSE', 'State Board'],
        fees: 1500,
        availability: ['Weekdays Evening'],
        teachingMode: ['home', 'offline'],
        area: 'Nayapalli',
        latitude: 20.3004,
        longitude: 85.8080,
        bio: 'Passionate biologist who believes in understanding nature. Specialized in tutoring biology and general sciences with easy-to-remember notes and visual flowcharts.',
        rating: 5.0,
        reviewsCount: 1,
        isVerified: true
      },
      {
        email: 'alok@tuitionfinder.com',
        password: 'tutor123',
        name: 'Prof. Alok Mishra',
        phone: '9937112233',
        qualification: 'M.Sc in Physics, Former DAV School Teacher',
        experience: 20,
        subjects: ['Physics', 'Chemistry'],
        classes: ['Class XI', 'Class XII'],
        boards: ['CBSE', 'ICSE', 'State Board'],
        fees: 3500,
        availability: ['Weekdays Evening', 'Weekends Evening'],
        teachingMode: ['offline'],
        area: 'Khandagiri',
        latitude: 20.2642,
        longitude: 85.7876,
        bio: 'Ex-DAV teacher with 20+ years of physics classroom lecturing experience. Offering conceptual clarity and target training for board and competitive exams.',
        rating: 4.9,
        reviewsCount: 2,
        isVerified: true
      },
      {
        email: 'lipika@tuitionfinder.com',
        password: 'tutor123',
        name: 'Lipika Mohapatra',
        phone: '7008123456',
        qualification: 'B.A in English Literature, B.Ed',
        experience: 5,
        subjects: ['English', 'Odia'],
        classes: ['Class VI', 'Class VII', 'Class VIII', 'Class IX', 'Class X'],
        boards: ['CBSE', 'ICSE', 'State Board'],
        fees: 1200,
        availability: ['Weekdays Evening', 'Weekends Morning'],
        teachingMode: ['online', 'home'],
        area: 'Saheed Nagar',
        latitude: 20.2892,
        longitude: 85.8441,
        bio: 'English literature graduate specializing in communication, language comprehension, and grammar lessons. Focuses on individual student reading and writing skills.',
        rating: 0,
        reviewsCount: 0,
        isVerified: false // Unverified tutor for testing Admin approval dashboard!
      }
    ];

    const seededTutors = [];
    for (const t of tutorsData) {
      const u = await User.create({
        email: t.email,
        password: t.password,
        role: 'tutor'
      });

      const p = await Tutor.create({
        user: u._id,
        name: t.name,
        phone: t.phone,
        qualification: t.qualification,
        experience: t.experience,
        subjects: t.subjects,
        classes: t.classes,
        boards: t.boards,
        fees: t.fees,
        availability: t.availability,
        teachingMode: t.teachingMode,
        area: t.area,
        latitude: t.latitude,
        longitude: t.longitude,
        bio: t.bio,
        rating: t.rating,
        reviewsCount: t.reviewsCount,
        isVerified: t.isVerified
      });
      seededTutors.push(p);
    }
    console.log(`Seeded ${seededTutors.length} additional tutors (including 1 unverified for testing approval flow).`);

    // Seed some reviews
    await Review.create({
      student: studentProfile._id,
      tutor: mainTutorProfile._id,
      rating: 5,
      reviewText: 'Excellent math tutor. Explains complex calculus topics using real-world models. Highly recommended!'
    });

    await Review.create({
      student: studentProfile._id,
      tutor: seededTutors[0]._id, // Soumya
      rating: 4,
      reviewText: 'Great teaching style. Helped me score 95% in my Python computer project.'
    });

    await Review.create({
      student: studentProfile._id,
      tutor: seededTutors[1]._id, // Priyanka
      rating: 5,
      reviewText: 'Very detailed notes, and biology diagrams are made extremely simple. Best class experience.'
    });

    await Review.create({
      student: studentProfile._id,
      tutor: seededTutors[2]._id, // Alok
      rating: 5,
      reviewText: 'Professor Alok is legendary in physics. Mechanics lectures are super clear.'
    });

    // Seed a booking
    await DemoBooking.create({
      student: studentProfile._id,
      tutor: mainTutorProfile._id,
      subject: 'Mathematics',
      class: 'Class X',
      preferredDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days later
      preferredTime: '05:00 PM',
      status: 'pending',
      studentNotes: 'I need help with trigonometry and algebra chapters.'
    });

    console.log('Seeding finished successfully!');
    mongoose.connection.close();
  } catch (error) {
    console.error(`Seeding error: ${error.message}`);
    process.exit(1);
  }
};

seedData();
