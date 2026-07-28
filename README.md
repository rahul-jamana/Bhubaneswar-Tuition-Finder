# Bhubaneswar Tuition Finder

A production-ready full-stack tuition matching platform tailored for Bhubaneswar. It allows students and parents to search and connect with verified tutors nearby, book demo sessions, leave reviews, and manage profiles via interactive glassmorphism dashboards.

---

## Technical Stack

- **Frontend**: React.js (Vite) + Tailwind CSS v3 + Framer Motion (Transitions)
- **Backend**: Node.js + Express.js + REST APIs
- **Database**: MongoDB (Mongoose)
- **Authentication**: JSON Web Tokens (JWT) + Bcrypt password hashing
- **Mapping**: Leaflet Maps (React-Leaflet) - Open-source, responsive, and does not require paid API keys. Contains pre-loaded coordinates for key Bhubaneswar neighborhoods (Patia, Nayapalli, Jayadev Vihar, Saheed Nagar, Khandagiri).
- **File Uploads**: Multer disk-storage pipeline

---

## Directory Structure

```text
Tuition Finder/
├── client/                 # React frontend application
│   ├── src/
│   │   ├── components/     # Route guards, Navbar, Footer, Toast alerts
│   │   ├── context/        # AuthContext and AppContext state providers
│   │   ├── pages/          # 15 React view pages
│   │   ├── utils/          # API fetch utility client
│   │   ├── index.css       # Tailwind directives & glassmorphic styles
│   │   └── App.jsx         # Global routing definitions
│   └── package.json
│
├── server/                 # Express backend server
│   ├── config/             # Database connection setups
│   ├── middleware/         # Auth verify & image uploading scripts
│   ├── models/             # MongoDB schemas (User, Student, Tutor, Bookings)
│   ├── routes/             # Router mappings
│   ├── controllers/        # Business logic controllers
│   ├── public/uploads/     # Profile pictures directory
│   ├── server.js           # Server boot entry point
│   ├── seed.js             # Bhubaneswar dataset seed script
│   └── package.json
│
└── package.json            # Orchestrating scripts config
```

---

## Features Built

1. **Interactive Split-Screen Search**: Match tutors by Area, Subjects, Classes, Boards (CBSE/ICSE/State), Fees, and Experience. Parallel interactive map displays locations with pins.
2. **AI Recommendation System**: Tutors are scored dynamically based on credentials match strength, experience weight, and aggregate reviews.
3. **Demo Booking flow**: Student requests demo class with subject, grade, date, and timeslots. Tutor accepts/rejects from their panel.
4. **Verified Listings Dashboard**: Admins verify registered tutor profiles. Tutors only appear in searches after admin authorization.
5. **Secure Authentication Guards**: Role-based access protects pages. Password hashing protects databases.
6. **Dark/Light visual mode**: Glassmorphic color palette adjusts to system theme.

---

## Pre-Loaded Accounts (For Instant Testing)

Before registering new accounts, use these pre-loaded records (seeded via `npm run seed`):

| Role | Username / Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@tuitionfinder.com` | `admin123` | Can approve/reject tutors and moderate reviews. |
| **Student** | `student@tuitionfinder.com` | `student123` | Registered student in Saheed Nagar. |
| **Tutor** | `tutor@tuitionfinder.com` | `tutor123` | Verified Mathematics Ph.D tutor in Patia. |

*Additional realistic tutors are pre-seeded in Jayadev Vihar, Nayapalli, and Khandagiri to visualize map locations immediately.*

---

## Installation & Setup Guide

### 1. Prerequisites
Ensure you have the following installed on your machine:
- [Node.js](https://nodejs.org/) (v16 or higher)
- [MongoDB Community Server](https://www.mongodb.com/try/download/community) running locally on port `27017` (default URI: `mongodb://localhost:27017/tuition-finder`)

### 2. Install Dependencies
Open a terminal in the root workspace folder (`Tuition Finder/`) and install both frontend and backend modules:
```bash
npm run install-all
```

### 3. Seed Database
Seeding populates initial subjects, test accounts (admin, tutor, student), reviews, and mock booking entries:
```bash
npm run seed
```

### 4. Run the Application
You need to start both the backend server and React client:

1. **Start the Express API Server** (runs on `http://localhost:5000`):
   ```bash
   npm run server
   ```

2. **Start the React Vite Client** (runs on `http://localhost:5173`):
   Open a separate terminal and run:
   ```bash
   npm run client
   ```

Open your browser and navigate to `http://localhost:5173` to explore the platform!
