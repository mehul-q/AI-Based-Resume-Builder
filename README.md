# 🚀 AI-Powered Resume Builder

A full-stack web application that helps users create professional, ATS-optimized resumes with the help of AI. Built with the **MERN stack** and powered by **Groq/LLaMA 3** for intelligent content generation.

![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)

---

## ✨ Features

### 🔐 Authentication
- Email & Password registration and login
- Google OAuth sign-in
- JWT-based secure authentication (7-day expiry)
- Protected routes for authenticated users only

### 📄 Resume Builder
- **Personal Info** — Name, title, email, phone, location, LinkedIn
- **Work Experience** — Company, role, duration, bullet points
- **Education** — Institution, degree, year
- **Skills** — Add manually or via AI suggestions

### 🤖 AI Features (Groq / LLaMA 3)
- **✦ Generate Summary** — AI writes a professional summary from your job title
- **✦ Improve Bullets** — Rewrites experience points to be action-oriented and impactful
- **✦ Suggest Skills** — Suggests 10 relevant skills based on your role
- **✦ Tailor to Job** — Extracts ATS keywords from a job description

### 💾 Data Management
- **Auto-Save** — Saves automatically every 2 seconds while you type
- **Version History** — Save named snapshots, restore any previous version (up to 20)
- **Multiple Resumes** — Create and manage unlimited resumes per account

### 🎨 Templates
- **Classic** — Traditional single-column layout with serif fonts
- **Modern** — Two-column layout with dark sidebar
- Switch templates in real time with live preview

### 🔗 Sharing
- Generate a unique public link for your resume
- Anyone can view it without logging in
- Enable or disable the link anytime

### 👑 Admin Dashboard
- View total users and resumes
- See recent signups
- Browse all resumes with owner details

### 📥 PDF Export
- Download your resume as a PDF using browser print

---
## How it looks
![not found](image.png) ![not found](image-1.png)
![not found](image-2.png)
## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js 18, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas (Mongoose) |
| Authentication | JWT, bcryptjs, Google OAuth 2.0 |
| AI | Groq API (LLaMA 3 — llama-3.1-8b-instant) |
| Security | express-rate-limit, JWT middleware |

---

## 📁 Project Structure

```
resume-builder/
├── backend/
│   ├── models/
│   │   ├── User.js          # User schema (email/password + Google OAuth)
│   │   └── Resume.js        # Resume schema with version history
│   ├── routes/
│   │   ├── auth.js          # /api/auth — register, login, Google OAuth
│   │   ├── resumes.js       # /api/resumes — CRUD, auto-save, versions, share
│   │   ├── public.js        # /api/r — public resume access (no auth)
│   │   └── admin.js         # /api/admin — stats and management
│   ├── middleware/
│   │   └── auth.js          # JWT verification middleware
│   ├── server.js            # Express app entry point
│   ├── makeAdmin.js         # Script to promote user to admin
│   ├── .env.example         # Environment variable template
│   └── package.json
└── frontend/
    ├── src/
    │   ├── context/
    │   │   └── AuthContext.jsx    # Global auth state
    │   ├── services/
    │   │   └── api.js             # All API calls
    │   ├── pages/
    │   │   ├── AuthPage.jsx       # Login + Register
    │   │   ├── Dashboard.jsx      # Resume listing
    │   │   ├── BuilderPage.jsx    # Resume editor
    │   │   ├── AdminDashboard.jsx # Admin panel
    │   │   └── PublicResume.jsx   # Public share view
    │   ├── App.jsx                # Routes and guards
    │   ├── main.jsx               # React entry point
    │   └── index.css              # Tailwind imports
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── .env.example
    └── package.json
```

---

## ⚙️ Setup & Installation

### Prerequisites
- Node.js v18 or higher
- MongoDB Atlas account (free M0 cluster) or local MongoDB
- Groq API key — free at https://console.groq.com
- Google OAuth Client ID — free at https://console.cloud.google.com

---

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/resume-builder.git
cd resume-builder
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```

Fill in `backend/.env`:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=any_long_random_string_here
JWT_EXPIRES_IN=7d
GOOGLE_CLIENT_ID=your_google_client_id
CLIENT_URL=http://localhost:5173
```

Start backend:
```bash
npm run dev
# ✅ MongoDB connected
# 🚀 Server running on http://localhost:5000
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
cp .env.example .env
```

Fill in `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_GROQ_API_KEY=your_groq_api_key
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

Start frontend:
```bash
npm run dev
# ➜ Local: http://localhost:5173/
```

### 4. Open in Browser
Visit: **http://localhost:5173**

---

## 🔑 Getting API Keys

### MongoDB Atlas (Free)
1. Go to https://cloud.mongodb.com
2. Create a free M0 cluster
3. Go to **Connect → Drivers** and copy the connection string
4. Replace `<password>` with your database password

### Groq API Key (Free)
1. Go to https://console.groq.com
2. Sign up → **API Keys → Create API Key**
3. Copy to `frontend/.env`

### Google OAuth Client ID (Free)
1. Go to https://console.cloud.google.com
2. **APIs & Services → Credentials → Create OAuth 2.0 Client ID**
3. Add `http://localhost:5173` to Authorized JavaScript origins
4. Copy Client ID to both `.env` files

---

## 👑 Making Yourself Admin

After registering, run once:
```bash
cd backend
node makeAdmin.js your@email.com
```
Refresh the app — **Admin Panel** button will appear in your dashboard.

---

## 🌐 API Endpoints

### Auth (No JWT required)
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register with email/password |
| POST | /api/auth/login | Login with email/password |
| POST | /api/auth/google | Login with Google OAuth |
| GET | /api/auth/me | Get current user (JWT required) |

### Resumes (JWT required)
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/resumes | Get all your resumes |
| POST | /api/resumes | Create new resume |
| GET | /api/resumes/:id | Get single resume |
| PATCH | /api/resumes/:id/autosave | Auto-save resume |
| POST | /api/resumes/:id/versions | Save named version |
| GET | /api/resumes/:id/versions | Get version history |
| POST | /api/resumes/:id/versions/:idx/restore | Restore a version |
| POST | /api/resumes/:id/share | Generate share link |
| DELETE | /api/resumes/:id/share | Disable share link |
| DELETE | /api/resumes/:id | Delete resume |

### Public (No auth)
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/r/:publicId | View public resume |

### Admin (JWT + isAdmin)
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/admin/stats | Dashboard statistics |
| GET | /api/admin/resumes | All resumes |
| GET | /api/admin/users | All users |

---

## 🔒 Security
- Passwords hashed with **bcryptjs** (salt factor 12)
- JWT tokens expire after **7 days**
- All resume operations verify **user ownership** (IDOR prevention)
- Auth routes rate limited to **20 requests per 15 minutes**
- Google OAuth credentials verified **server-side**
- Public share IDs are **cryptographically random** hex strings

---

## 🚀 Future Enhancements
- [ ] Cover letter generator
- [ ] LinkedIn profile import
- [ ] PDF/Word resume import
- [ ] More resume templates
- [ ] Resume score and ATS feedback
- [ ] Email verification on register
- [ ] Mobile app (React Native)
- [ ] Interview preparation module

---

## 📄 License
This project is open source and available under the [MIT License](LICENSE).

---

## 🙏 Acknowledgements
- [Groq](https://groq.com) — Ultra-fast LLaMA 3 inference
- [MongoDB Atlas](https://www.mongodb.com/atlas) — Free cloud database
- [React](https://react.dev) — Frontend framework
- [Tailwind CSS](https://tailwindcss.com) — Utility-first styling
- [Google Identity Services](https://developers.google.com/identity) — OAuth 2.0

---

> Made with ❤️ using the MERN Stack + Groq AI