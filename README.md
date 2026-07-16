# QuizArena — Live Gamified Quiz Competition Platform

QuizArena is a premium, real-time gamified Quiz Competition Platform designed for solo players and group battles. The application features elegant dark-mode glassmorphic visuals, progressive level progression, achievement badge milestones, custom downloadable diplomas, and time-synchronized multiplayer rooms.

---

## Technical Stack

- **Frontend**: React.js, Vite, Tailwind CSS, Framer Motion, Axios, Recharts, Canvas Confetti, jsPDF, html2canvas, and Lucide Icons.
- **Backend**: Node.js, Express.js, Socket.io, JWT Authentication, bcryptjs, Helmet, Express Rate Limit, Multer, and CSV Parser.
- **Database**: MongoDB & Mongoose.

---

## Folder Structure

```
/
├── server/
│   ├── config/             # MongoDB connection config
│   ├── controllers/        # Express handlers (Auth, Teams, Users, Quizzes, Admins)
│   ├── middleware/         # Auth checkers, route shields, global error catchers
│   ├── models/             # Mongoose Schemas (User, Team, Question, Category, Result)
│   ├── routes/             # Route mappings for REST APIs
│   ├── scripts/            # Database seed scripts
│   ├── utils/              # Token signers and code generators
│   └── server.js           # Server runner & Socket.io events logic
│
├── client/
│   ├── public/             # Static vectors
│   ├── src/
│   │   ├── components/     # UI Panels (GlassCard, Skeletons, Navbar, Sidebar, guards)
│   │   ├── context/        # Global React Contexts (AuthContext, SocketContext)
│   │   ├── hooks/          # Custom hooks (useTimer, browser-native useAudio synth)
│   │   ├── pages/          # Core Screens (Dashboard, Leaderboards, Quizzes, Lobbies)
│   │   ├── utils/          # Axios config wrapper
│   │   ├── App.jsx         # App router coordinates
│   │   └── main.jsx        # Mount point
│   ├── tailwind.config.js  # Color tokens and extensions
│   ├── vercel.json         # Rewrites for Vercel deployment
│   └── vite.config.js      # Vite compilation configurations
│
└── README.md               # Main instructions manual
```

---

## Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB (Running locally or an Atlas connection URI)

### Local Configuration
1. Open `server/.env` and verify the values:
   ```env
   PORT=5001
   MONGODB_URI=mongodb://127.0.0.1:27017/quizarena
   JWT_SECRET=supersecretjwtkey12345
   JWT_EXPIRE=30d
   CLIENT_URL=http://localhost:5173
   NODE_ENV=development
   ```

2. Open `client/` and make sure it redirects request calls to port `5001`. (Vite automatically falls back to `http://localhost:5001/api` if no `VITE_API_URL` env variable is set).

---

### Installation & Run

#### 1. Setup Backend Server
```bash
cd server
npm install
npm run seed     # Populates default quiz questions, categories, and Admin account
npm run dev      # Starts nodemon development server on Port 5001
```
> [!NOTE]
> Default Admin credentials seeded by the script:
> **Email**: `admin@quizarena.com`
> **Password**: `adminpassword123`

#### 2. Setup Client Frontend
```bash
cd client
npm install
npm run dev      # Starts Vite React dev server on Port 5173
```

---

## Multiplayer Socket Event Protocol

Lobbies and sync gameplay are powered by Socket.io:
- `join_room` / `leave_room`: Syncs active players lists inside a room code (e.g. `QA84XK`).
- `start_game`: Initiated by room Host; pulls 10 random questions in the category and starts synchronized game state.
- `new_question` / `timer_tick`: Syncs question delivery and handles synchronized countdown updates.
- `submit_answer`: Captures answers, calculates scores based on remaining time (speed bonus), and registers completion.
- `question_ended` / `game_over`: Displays round rankings, reveals correct options/explanations, and draws final podium positions.

---

## Production Deployments

### Backend (Render)
1. Link your GitHub repository to Render.
2. Select **Web Service** with runtime environment **Node**.
3. Build Command: `cd server && npm install`
4. Start Command: `cd server && npm start`
5. Configure Environment Variables in the Render dashboard:
   - `MONGODB_URI` (MongoDB Atlas URI)
   - `JWT_SECRET` (Secure key string)
   - `CLIENT_URL` (Your Vercel client URL)

### Frontend (Vercel)
1. Import your repository into Vercel.
2. Set Build Command to: `npm run build` (or Vercel auto-configures it for Vite).
3. Set Output Directory to: `dist`
4. Set Root Directory to: `client`
5. Add Environment Variables:
   - `VITE_API_URL` = `https://your-render-backend-url.onrender.com/api`
   - `VITE_SOCKET_URL` = `https://your-render-backend-url.onrender.com`
