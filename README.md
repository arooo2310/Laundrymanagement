# RinseFlow Block C – Smart Laundry Portal 🧺

A full-stack hostel laundry management web application built for **Kaveri Hostel Block C** to eliminate 300+ WhatsApp messages, forgotten clothes sitting idle in machines, lost ₹20 paper tokens, and double-booking disputes across 240 residents and 5 washing machines.

---

## 🌟 Key Features

- **Real-Time Machine Schedule Grid**: Visual timeline of machines across Ground Floor (M1, M2, M3) and Terrace (M4, M5). Auto-polls every 20 seconds.
- **Strict Server-Side Overlap Engine**: Enforces laundry hours (06:00 – 23:00) and executes atomic database transactions to reject overlapping bookings with **HTTP 409 Conflict**.
- **Calculated Wash Cycles & Pricing**: Durations and pricing are computed exclusively by the server:
  - **Quick Wash**: 30 min • ₹15 (1 Token)
  - **Normal Wash**: 45 min • ₹20 (1 Token)
  - **Heavy Wash**: 60 min • ₹25 (Deep Clean)
- **Hostel Grievance & Ticket Tracker**: Residents log issues directly (e.g. Machine 3 drum faults, clothes left idle); increments machine fault counters and displays real-time updates.
- **Warden Administration Console**: Protected admin dashboard for Warden K. Ramanathan to toggle machine states (`active`, `out_of_order`, `clothes_inside`), resolve tickets with official notes, and publish hostel notices.
- **JWT & Identifier Flexibility**: Residents can sign in using either their registered **Email** or their **Room Number** (e.g., `C-105`).

---

## 🛠️ Tech Stack

### Frontend
- **React 18** with **Vite**
- **Tailwind CSS** for responsive hostel-grade UI styling
- **Lucide React** icons
- **Native `fetch` API** with centralized error and JWT token handling (`src/api/client.js`)

### Backend
- **Node.js** & **Express** REST API (`backend/src/`)
- **Prisma ORM** with **SQLite** (`dev.db`), architected for 1-line switch to PostgreSQL via `datasource`
- **Authentication**: JWT (`jsonwebtoken`) + **bcryptjs** password hashing (passwords never exposed)
- **Validation**: Strict schema validation with **Zod**
- **Security & Reliability**: `cors`, `helmet`, `express-rate-limit`, central error handling

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v18.0.0 or later recommended)
- npm or pnpm

### 1. Backend Setup & Run

Open a terminal in the project directory:

```bash
# Navigate to backend directory
cd backend

# Install backend dependencies
npm install

# Run database migrations (generates SQLite dev.db)
npx prisma migrate dev

# Seed initial database records (demo accounts, machines, bookings, issues, notices)
npm run seed

# Start backend server in development mode (nodemon)
npm run dev
```

The backend server will run at: **`http://localhost:5000`**

### 2. Frontend Setup & Run

Open a second terminal at the root repository directory:

```bash
# In the root propel/ directory
npm install

# Start Vite development server
npm run dev
```

The frontend will be accessible at: **`http://localhost:3000`**

---

## 🔑 Sign-In Credentials

All seed accounts are pre-configured with secure bcrypt password hashes. Instant demo shortcuts have been removed; users sign in by entering their credentials.

### 🛡️ Administrator Account
| Role | Name | Email | Password | Room Number |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | Warden K. Ramanathan | `admin@hostel.edu` (or `warden@hostel.edu`) | `admin123` | Warden Office |

---

### 🎓 30 Student Residents (Block C • Floors 1–4)
*All student accounts use the password:* **`password123`**  
*Students can sign in using either their **Email** OR their **Room Number** (e.g. `C-101`).*

| Room | Resident Name | Email | Phone | Starter Tokens |
| :--- | :--- | :--- | :--- | :--- |
| **C-101** | Aarav Sharma | `aarav@hostel.edu` | 9876500101 | 4 Tokens |
| **C-102** | Rahul S | `rahul102@hostel.edu` | 9876500102 | 3 Tokens |
| **C-103** | Rohan Verma | `rohan@hostel.edu` | 9876500103 | 3 Tokens |
| **C-104** | Kunal Patel | `kunal@hostel.edu` | 9876500104 | 5 Tokens |
| **C-105** | Sneha Kapur | `sneha@hostel.edu` | 9876500105 | 4 Tokens |
| **C-106** | Divya Mohan | `divya@hostel.edu` | 9876500106 | 3 Tokens |
| **C-107** | Aditya Joshi | `aditya@hostel.edu` | 9876500107 | 2 Tokens |
| **C-108** | Vikram Nair | `vikram@hostel.edu` | 9876500108 | 3 Tokens |
| **C-109** | Kavya Reddy | `kavya@hostel.edu` | 9876500109 | 4 Tokens |
| **C-110** | Shreya Bansal | `shreya@hostel.edu` | 9876500110 | 3 Tokens |
| **C-201** | Neha Gupta | `neha@hostel.edu` | 9876500201 | 3 Tokens |
| **C-202** | Arjun Menon | `arjun@hostel.edu` | 9876500202 | 4 Tokens |
| **C-203** | Ishita Sen | `ishita@hostel.edu` | 9876500203 | 2 Tokens |
| **C-204** | Tanvi Deshmukh | `tanvi@hostel.edu` | 9876500204 | 3 Tokens |
| **C-205** | Siddharth Jain | `siddharth@hostel.edu` | 9876500205 | 5 Tokens |
| **C-206** | Ananya Iyer | `ananya@hostel.edu` | 9876500206 | 3 Tokens |
| **C-207** | Rohit Verma | `rohit@hostel.edu` | 9876500207 | 4 Tokens |
| **C-208** | Priya Rao | `priya@hostel.edu` | 9876500208 | 3 Tokens |
| **C-209** | Karthik Sundaram | `karthik@hostel.edu` | 9876500209 | 3 Tokens |
| **C-210** | Manish Tiwari | `manish@hostel.edu` | 9876500210 | 3 Tokens |
| **C-301** | Harsh Vardhan | `harsh@hostel.edu` | 9876500301 | 2 Tokens |
| **C-302** | Ritu Choudhary | `ritu@hostel.edu` | 9876500302 | 4 Tokens |
| **C-303** | Deepak Mishra | `deepak@hostel.edu` | 9876500303 | 3 Tokens |
| **C-304** | Meera Nambiar | `meera@hostel.edu` | 9876500304 | 5 Tokens |
| **C-308** | Rahul S | `rahul308@hostel.edu` | 9876500308 | 2 Tokens |
| **C-309** | Pooja Hegde | `pooja@hostel.edu` | 9876500309 | 3 Tokens |
| **C-401** | Amit Saxena | `amit@hostel.edu` | 9876500401 | 4 Tokens |
| **C-402** | Varun Chawla | `varun@hostel.edu` | 9876500402 | 3 Tokens |
| **C-403** | Swati Bhatt | `swati@hostel.edu` | 9876500403 | 3 Tokens |
| **C-404** | Nikhil Agarwal | `nikhil@hostel.edu` | 9876500404 | 2 Tokens |

---

## ⚙️ Environment Variables

### Backend (`backend/.env`)
```env
PORT=5000
DATABASE_URL="file:./dev.db"
JWT_SECRET="super-secret-rinseflow-jwt-key-change-in-production"
CLIENT_ORIGIN="http://localhost:3000"
```

### Frontend (`.env`)
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 📡 API Endpoints Reference

All endpoints are prefixed with `/api`.

### Authentication (`/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | Register new resident account with 3 starter tokens |
| `POST` | `/auth/login` | Public | Login via Email OR Room Number (Rate limited) |
| `GET` | `/auth/me` | Authenticated | Retrieve current user profile and remaining tokens |

### Machines (`/machines`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/machines` | Public | List all 5 machines with live operational status & issues count |
| `PATCH` | `/machines/:id` | Admin Only | Update machine status (`active`, `out_of_order`, `clothes_inside`) and maintenance note |

### Bookings (`/bookings`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/bookings?date=&machineId=` | Public | Query scheduled bookings (defaults to today) |
| `GET` | `/bookings/mine` | Authenticated | Retrieve current authenticated user's bookings |
| `POST` | `/bookings` | Authenticated | Create booking inside DB transaction (checks 06:00-23:00 hours & returns `409 Conflict` on overlap) |
| `PATCH` | `/bookings/:id/cancel` | Owner / Admin | Cancel a booking and restore slot |

### Grievances & Issues (`/issues`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/issues` | Authenticated | List all reported issues and warden progress updates |
| `POST` | `/issues` | Authenticated | Report an issue and automatically increment machine fault counter |
| `PATCH` | `/issues/:id` | Admin Only | Update ticket status (`Reported`, `In Progress`, `Resolved`) with official note |

### Notice Board (`/notices`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/notices` | Public | Retrieve hostel laundry notices |
| `POST` | `/notices` | Admin Only | Publish a new administrative notice |
| `DELETE` | `/notices/:id` | Admin Only | Delete an outdated notice |

---

## 🧪 Testing

### Automated Full-Stack Flow Test
Run the automated end-to-end verification script which exercises registration, room number login, booking creation, double-booking rejection with HTTP 409, cancellation, issue reporting, warden login, ticket updates, machine toggling, and notice management:

```bash
node backend/test-end-to-end.js
```

### Manual REST Client Testing
Open `backend/requests.http` in VS Code with the REST Client extension to test every endpoint with pre-configured request payloads.
#   L a u n d r y _ M a n a g e m e n t  
 