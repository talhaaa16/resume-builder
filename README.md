# YuvaNaukri — AI-Powered Resume Builder & Career Platform

> A full-stack MERN platform that helps students and professionals build ATS-optimized resumes, find jobs, and accelerate their careers.

🌐 **Live:** [yuvanaukri.onrender.com](https://yuvanaukri.onrender.com)

---

## ✨ Features

### 📄 Resume Builder
- **Real-Time Live Preview** — side-by-side dual-pane layout, see every change instantly
- **4 Premium Templates** — Professional, Modern, Creative Top, Creative Split
- **Live Theme Color Picker** — customize accent colors on any template
- **Instant PDF Export** — full A4 quality, single click
- **AI Content Improve** — Gemini AI rewrites any section with strong action verbs and professional tone (3 free uses)
- **🔗 Resume Share Link** — generate a public, read-only shareable URL for any saved resume
  - One-click share from the Resume Builder toolbar
  - One-click share from the **My Resumes** modal in the Navbar
  - Anyone with the link can view the resume in its original template (no login required)
  - Toggle sharing on/off at any time from the same button

### 🤖 AI ATS Checker *(New)*
- **Upload Resume PDF** — Gemini reads the actual PDF directly (no text extraction)
- **Full Score Analysis** — Overall score, ATS Compatibility, Content Quality, Formatting
- **Keyword Match** — matched vs missing keywords when job description is provided
- **Section-by-Section Feedback** — Contact Info, Summary, Skills, Experience, Education with individual scores
- **Top 5 Actionable Suggestions** — specific improvements ranked by impact
- **Daily Limit** — 2 free analyses per day per user, resets daily at 5:30 AM IST (00:00 UTC)

### 🎤 Interview Prep *(New)*
- **Role-Based Questions** — Enter target job role and experience level (Fresher to Senior)
- **AI-Generated Q&A** — 10 tailored interview questions with professional model answers and actionable tips
- **Categorized** — Questions tagged as Behavioral, Technical, Situational, HR, or Role-Specific
- **History & Revision** — Automatically saves past generated preps for easy review without spending limits
- **Daily Limit** — 2 free generations per day (including regenerations), resets daily at 5:30 AM IST (00:00 UTC)

### 🌐 LinkedIn About Optimizer *(New)*
- **AI-Powered Optimization** — Paste your LinkedIn "About" summary and get a keyword-rich version tailored for visibility and engagement
- **Professional Tone** — Rewrites content to be more professional and appealing to recruiters
- **Daily Limit** — 2 free optimizations per day per user, resets daily at 5:30 AM IST (00:00 UTC)

### 💬 Yuva Assistant — AI Chatbot *(New)*
- **Personal AI Helper** — Floating chat button on every page; guests are invited to log in
- **Knows Your Profile** — Answers questions about your account, saved resumes (skills, experience, education, projects), interview prep history, and today's feature usage
- **💼 Job Search in Chat** — Ask "find React jobs in Pune" or "find jobs for me" and live Adzuna listings appear as cards with Apply buttons. Uses Gemini function calling; with no role given, it searches using your resume's designation and skills. Supports location, job type, and "posted this week" filters, plus a "View all on Jobs page" link
- **Career Guidance** — Gives resume improvement tips, suitable job roles, and interview advice based on your own data
- **Grounded Answers** — Only uses facts from your saved data; never invents resume details or job listings
- **Chat History Saved in DB** — Every message is stored in MongoDB (`ChatConversation` + `ChatMessage`); reopen, continue, or delete past chats from the history panel
- **Chat Functions** — quick-action cards, job follow-up chips, copy reply, 👍/👎 feedback (saved), retry on failure, new chat, message timestamps, remaining-messages counter
- **Animations** — spring open/close panel, launcher wiggle + greeting bubble on first visit each session, pulse ring until first open, animated messages, staggered job cards, typing indicator (respects the OS "reduce motion" setting)
- **Secure** — User data and chat history are loaded server-side from the JWT, so users can only access their own data
- **Daily Limit** — 30 messages per day per user, resets daily at 5:30 AM IST (00:00 UTC)

### 📊 User Dashboard *(New)*
- **Centralized Hub** — Replaces basic navbar profile with a full dashboard page
- **Quick Stats** — Track total resumes, shared links, ATS daily checks, and AI improvements
- **My Resumes Grid** — View all saved resumes with template badges, plus inline Edit and Share buttons
- **✨ For You: Smart Job Feed** — Pick any saved resume; the server searches with its designation + city (falling back to broader searches if needed), then ranks listings by how many of your designation words and skills they mention. Each card shows a match %, your matching skills, salary, job type and posting age. Uses no AI tokens; results are cached for 30 minutes. Sample listings are clearly labelled when live job search isn't configured.
- **Full Usage Overview** — Daily usage meters for ATS checks, Interview Prep, LinkedIn Optimizer, AI Job Match and Assistant messages, plus lifetime AI Content Improve credits
- **Quick Actions** — One-click access to Build Resume, ATS Checker, LinkedIn Optimizer, Interview Prep, and Jobs

### 💼 Jobs Board
- Live job listings powered by **Adzuna API**
- Search by keyword, location, category filters
- **✨ AI Job Match Score *(New)***
  - Instantly compares your latest saved resume against any job description
  - Generates a Match Percentage (e.g. 🔥 85% Match)
  - Provides a 1-sentence personalized recommendation on how to improve your fit (e.g., "Add AWS to your skills.")
  - **Daily Limit** — 5 free match checks per day per user, resets daily at 5:30 AM IST (00:00 UTC)

### 🎓 Career Guidance
- Curated career path recommendations
- Skill roadmaps and industry insights

### 🔐 Authentication & Security
- **LinkedIn Social Login & Account Linking *(New)*** — 1-click seamless signup/login using LinkedIn OAuth (fetches name, email, and profile picture). Existing email/password users can securely link their LinkedIn account from the Dashboard to enable 1-click logins.
- JWT-based secure login, signup, and session management
- **Password Policy**: min. 6 characters, must contain letters + numbers
- Enforced on both signup and password change (frontend + backend)
- Profile picture upload with 5MB limit handled gracefully
- Secure session invalidation on logout

### 🛡️ Admin Panel *(New)*
- Password-protected admin dashboard at `/admin`
- **Live Stats**: total users, new users today/this week
- **Traffic Analytics**: unique visitors + page views (tracked per day)
- **7-day Bar Chart**: page views vs unique visitors
- **Resume & ATS Stats**: total resumes created, total ATS checks done
- Auto-refresh every 60 seconds

### 🎨 UI/UX
- Fully responsive across mobile, tablet, desktop
- Premium Navbar with gradient branding and smooth hover animations
- **My Account Sidebar** — edit username, email, password, and profile photo; close with the ✕ button, by clicking outside, or with the `Esc` key
- `Esc` key also closes the profile dropdown, notifications panel, My Resumes modal, and chatbot
- GSAP animations throughout (ATS Checker, 404 page)
- Modern glassmorphism and gradient design language
- Toast notification system

### ℹ️ About Us
- Story, mission, and what makes YuvaNaukri different
- Features showcase panel with iconography
- Direct CTA into the Resume Builder

### ❓ FAQ
- 40 questions across 8 categories: General, Resume Builder, ATS Checker, AI Tools, Yuva Assistant, Account, Jobs & Career, Pricing & Limits
- Live search across all questions and categories
- Category tab filter with icons
- Accordion UI (one question open at a time) with smooth expand animation
- Result counter showing matches
- "Still have questions?" support CTA banner
- Accessible from the Footer (Support column)

---

## 🚀 Tech Stack

### Frontend
| Tech | Purpose |
|---|---|
| **React.js** (CRA) | SPA framework |
| **Tailwind CSS** | Styling |
| **React Router v6** | Client-side routing |
| **GSAP** | Animations |
| **Axios** | API requests |
| **html2canvas + jsPDF** | PDF generation |
| **Lucide React** | Iconography |

### Backend
| Tech | Purpose |
|---|---|
| **Node.js + Express.js** | Server framework |
| **MongoDB + Mongoose** | Database |
| **JWT** | Authentication |
| **bcrypt.js** | Password hashing |
| **Multer** | File upload (PDF) |
| **@google/generative-ai** | Gemini AI integration |
| **body-parser** | Large payload handling (10MB) |

---

## 🛠️ Local Development Setup

### Prerequisites
- Node.js v18+
- MongoDB connection string
- Google Gemini API key

### 1. Clone the repository
```bash
git clone https://github.com/talhaaa16/resume-builder.git
cd resume-builder
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in `backend/`:
```env
PORT=6001
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
GEMINI_API_KEY=your_gemini_api_key
ADMIN_SECRET=your_admin_panel_password
LINKEDIN_CLIENT_ID=your_linkedin_client_id
LINKEDIN_CLIENT_SECRET=your_linkedin_client_secret
ADZUNA_APP_ID=your_adzuna_app_id      # used for Jobs page, Dashboard feed, and Chatbot (optional; demo jobs shown if omitted)
ADZUNA_APP_KEY=your_adzuna_app_key
```

Start the backend:
```bash
npm run dev
```
*Runs on `http://localhost:6001`*

### 3. Frontend Setup
```bash
cd frontend
npm install
```

Create a `.env` file in `frontend/`:
```env
REACT_APP_API_URL=http://localhost:6001
REACT_APP_LINKEDIN_CLIENT_ID=your_linkedin_client_id
```

Start the frontend:
```bash
npm start
```
*Runs on `http://localhost:3000`*

### 4. Access Admin Panel
Visit `http://localhost:3000/admin` and enter your `ADMIN_SECRET` password.

---

## 📁 Project Structure

```
resume-builder/
├── backend/
│   ├── models/
│   │   ├── user.js          # User schema (with daily usage tracking for AI features)
│   │   ├── resume.js        # Resume schema
│   │   ├── interviewPrep.js # Interview Prep history schema
│   │   ├── chatConversation.js # Chatbot conversation (thread) schema
│   │   ├── chatMessage.js   # Chatbot messages (text, job results, feedback)
│   │   ├── token.js         # JWT session tokens
│   │   └── pageVisit.js     # Daily site traffic tracking
│   ├── routes/
│   │   ├── auth.js          # Signup, login, password change
│   │   ├── resume.js        # Resume CRUD
│   │   ├── ai.js            # Gemini AI: improve text, ATS analysis, job matching
│   │   ├── chat.js          # Yuva Assistant chatbot: messages, job search, history, feedback
│   │   └── admin.js         # Admin stats, login, visit tracking
│   ├── middleware/
│   │   └── auth.js          # JWT verification middleware
│   ├── utils/
│   │   ├── gemini.js        # Shared Gemini client with fallback model
│   │   └── jobSearch.js     # Server-side Adzuna job search
│   └── App.js               # Express app, routes, visit middleware
│
└── frontend/src/
    ├── pages/
    │   ├── Home.jsx
    │   ├── ResumeBuilder.jsx
    │   ├── ResumeView.jsx     # Public read-only resume view (shareable link)
    │   ├── ATSChecker.jsx    # Full AI resume analysis with file upload
    │   ├── InterviewPrep.jsx # AI-generated interview questions and answers
    │   ├── LinkedInOptimizer.jsx # AI-powered LinkedIn About optimizer
    │   ├── Dashboard.jsx     # User dashboard with stats and saved resumes
    │   ├── Jobs.jsx
    │   ├── About.jsx
    │   ├── FAQ.jsx
    │   ├── AdminLogin.jsx
    │   ├── AdminDashboard.jsx
    │   └── NotFound.jsx      # GSAP animated 404
    ├── components/
    │   ├── Navbar.jsx        # Navbar, profile dropdown, My Account sidebar
    │   └── chatbot/          # Yuva Assistant: ChatBot, ChatMessage, ChatJobCard, ChatHistory, chatApi
    └── hooks/
        └── usePageTracker.js  # Client-side visit tracking hook
```

---

## 🔑 API Endpoints

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/adduser` | — | Register new user |
| POST | `/api/auth/userlogin` | — | Login |
| POST | `/api/auth/linkedin` | — | LinkedIn Social Login / Signup |
| POST | `/api/auth/logout` | ✅ | Logout |
| POST | `/api/auth/change-password` | ✅ | Change password |
| GET | `/api/auth/dashboard` | ✅ | Fetch user profile, usage stats, and resumes |
| GET | `/api/resume/my-resumes` | ✅ | Get all user resumes |
| POST | `/api/resume/save` | ✅ | Save/update resume |
| DELETE | `/api/resume/:id` | ✅ | Delete resume |
| POST | `/api/resume/share/:id` | ✅ | Toggle public sharing (returns shareId) |
| GET | `/api/resume/public/:shareId` | — | Fetch a public shared resume (no auth) |
| POST | `/api/ai/improve` | ✅ | AI improve resume text (3 uses) |
| POST | `/api/ai/analyze-resume` | ✅ | Upload PDF + AI full analysis (2/day) |
| POST | `/api/ai/job-match` | ✅ | AI checks resume vs job description (5/day) |
| POST | `/api/ai/interview-prep` | ✅ | AI generate interview questions (2/day) |
| POST | `/api/ai/linkedin-optimizer` | ✅ | AI optimize LinkedIn About section (2/day) |
| GET | `/api/ai/my-interview-preps` | ✅ | Fetch past interview prep history |
| POST | `/api/chat/message` | ✅ | Send a message to Yuva Assistant; may return job cards (30/day) |
| GET | `/api/chat/status` | ✅ | Messages left today, job search availability |
| GET | `/api/chat/conversations` | ✅ | List your saved chats |
| GET | `/api/chat/conversations/:id` | ✅ | Load all messages of a chat |
| DELETE | `/api/chat/conversations/:id` | ✅ | Delete a chat and its messages |
| PATCH | `/api/chat/messages/:id/feedback` | ✅ | 👍/👎 feedback on a reply (`up`, `down`, or `null`) |
| POST | `/api/admin/login` | — | Admin login |
| GET | `/api/admin/stats` | Admin | Dashboard statistics |
| POST | `/api/admin/track` | — | Record page visit |

---

## License
MIT License — © 2026 YuvaNaukri
