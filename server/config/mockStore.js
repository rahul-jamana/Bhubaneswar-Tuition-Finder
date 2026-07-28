// Bhubaneswar Tuition Finder - In-Memory Mock Datastore Fallback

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

const users = [
  { _id: 'u-admin', email: 'admin@tuitionfinder.com', role: 'admin', isActive: true },
  { _id: 'u-student', email: 'student@tuitionfinder.com', role: 'student', isActive: true },
  { _id: 'u-tutor1', email: 'tutor@tuitionfinder.com', role: 'tutor', isActive: true },
  { _id: 'u-tutor2', email: 'soumya@tuitionfinder.com', role: 'tutor', isActive: true },
  { _id: 'u-tutor3', email: 'priyanka@tuitionfinder.com', role: 'tutor', isActive: true },
  { _id: 'u-tutor4', email: 'alok@tuitionfinder.com', role: 'tutor', isActive: true },
  { _id: 'u-tutor5', email: 'lipika@tuitionfinder.com', role: 'tutor', isActive: true }
];

const students = [
  {
    _id: 's-profile',
    user: 'u-student',
    name: 'Aditya Mohanty',
    phone: '9876543210',
    parentName: 'Ramesh Mohanty',
    class: 'Class X',
    board: 'CBSE',
    area: 'Saheed Nagar',
    favourites: ['t-profile1', 't-profile3'],
    searchHistory: ['Mathematics', 'Patia']
  }
];

const tutors = [
  {
    _id: 't-profile1',
    user: 'u-tutor1',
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
  },
  {
    _id: 't-profile2',
    user: 'u-tutor2',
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
    _id: 't-profile3',
    user: 'u-tutor3',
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
    _id: 't-profile4',
    user: 'u-tutor4',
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
    reviewsCount: 1,
    isVerified: true
  },
  {
    _id: 't-profile5',
    user: 'u-tutor5',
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
    isVerified: false // Unverified tutor for approval testing
  }
];

const reviews = [
  {
    _id: 'r-1',
    student: { _id: 's-profile', name: 'Aditya Mohanty', class: 'Class X' },
    tutor: 't-profile1',
    rating: 5,
    reviewText: 'Excellent math tutor. Explains complex calculus topics using real-world models. Highly recommended!',
    createdAt: new Date().toISOString()
  },
  {
    _id: 'r-2',
    student: { _id: 's-profile', name: 'Aditya Mohanty', class: 'Class X' },
    tutor: 't-profile2',
    rating: 4,
    reviewText: 'Great teaching style. Helped me score 95% in my Python computer project.',
    createdAt: new Date().toISOString()
  },
  {
    _id: 'r-3',
    student: { _id: 's-profile', name: 'Aditya Mohanty', class: 'Class X' },
    tutor: 't-profile3',
    rating: 5,
    reviewText: 'Very detailed notes, and biology diagrams are made extremely simple. Best class experience.',
    createdAt: new Date().toISOString()
  }
];

const bookings = [
  {
    _id: 'b-1',
    student: { _id: 's-profile', name: 'Aditya Mohanty', phone: '9876543210', class: 'Class X', area: 'Saheed Nagar' },
    tutor: 't-profile1',
    subject: 'Mathematics',
    class: 'Class X',
    preferredDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    preferredTime: '05:00 PM',
    status: 'pending',
    studentNotes: 'I need help with trigonometry and algebra chapters.',
    tutorNotes: '',
    createdAt: new Date().toISOString()
  }
];

module.exports = {
  subjects,
  users,
  students,
  tutors,
  reviews,
  bookings
};
