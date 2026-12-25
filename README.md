# KaiZen

**KaiZen** is a personalised productivity, planning, and life-management web application designed to help users organise their daily schedules, academics, habits, goals, finances, notes, and vision boards inside one of **21 handcrafted visual worlds**.

---

## Features

- **21 Handcrafted Visual Themes ("Choose Your World")**: Distinct visual identities across three categories (*Lifestyle & Personality*, *Distinctive Aesthetics*, and *Original KaiZen Collection*) featuring custom palettes, Google Fonts, bespoke SVG ornaments, theme-tailored loading screens, ambient motion, completion animations, and a full-screen interactive **Live Theme Preview** modal. Users can switch themes anytime in **Settings → Appearance & Themes** without affecting any data.
- **Multi-User Authentication & Local Browser Mode**: Email/password registration, login, password reset, and Supabase Row Level Security (`auth.uid() = user_id`), plus an instant **Local Browser Mode** fallback when Supabase environment variables are not yet configured.
- **Customisable Main Dashboard & Daily Glow**: Personalised welcome sanctuary, live **Daily Glow** progress ring and milestones, priority focus, upcoming tasks, weekly overview, habit check-ins, monthly preview, upcoming deadlines, goals overview, recent notes, and widget show/hide/reorder customisation.
- **Daily, Weekly & Monthly Planning**: Time-blocked daily planner, 7-day weekly planner with `@dnd-kit/core` drag-and-drop rescheduling, monthly calendar with quick events and deadlines, and a contextual **Quick-Edit Task Drawer** with subtasks, recurrence, categories, and linked goals.
- **Habit Tracker & Customisable Life Modules**: Habit matrix with weekly/30-day rates and streaks, plus **College & Academics**, **Social Media & Content**, **Career & Skills**, **Finance & Budgets**, **Reading & Learning**, **Goals & Projects**, and user-defined custom modules with custom fields.
- **Manifesting Vision Board**: Multi-board free-form draggable canvas and mood grid supporting image uploads, affirmations, quotes, custom categories, and links to actionable goals and tasks.
- **Brain Dump & Notes**: Categorised notes, pinned thoughts, optional browser voice-to-text input, search/filtering, and one-click **Turn into Task** conversion.
- **Focus Mode & Productivity Analytics**: Custom focus/break timer with theme ambiences and Recharts analytics computed directly from workspace records, paired with XP and unlockable achievements.
- **AI Planning Assistant & Tomorrow's Blueprint**: Server-side `/api/ai/plan` integration (Gemini or OpenAI) providing workload/conflict analysis and editable schedule suggestions that always require explicit user approval.
- **Global Autosave, Offline Queue & Cross-Device Sync**: Debounced and immediate persistence with live `Saving...` / `Saved` / `Offline` indicators, persistent offline mutation queueing, conflict resolution, and Supabase Realtime sync.

---

## Technologies Used

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Framer Motion, Lucide React
- **Data Visualisation & Drag-and-Drop**: Recharts, `@dnd-kit/core`, `@dnd-kit/sortable`, `date-fns`
- **Backend & Database**: Supabase (Authentication, PostgreSQL, Row Level Security, Realtime, Storage)
- **Server-Side AI Endpoint**: Vercel Serverless Function (`api/ai/plan.ts`) & Vite dev middleware (`vite.config.ts`) supporting Gemini and OpenAI APIs

---

## Installation Instructions

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd kaizen
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables (optional for Local Browser Mode; required for Cloud Sync & AI)**
   ```bash
   cp .env.example .env
   ```
   Fill in `.env`:
   - `VITE_SUPABASE_URL` — Your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY` — Your Supabase anon/public key
   - `GEMINI_API_KEY` or `OPENAI_API_KEY` — Server-side AI API key (never prefixed with `VITE_`)

4. **Provision the Supabase database (for cloud accounts & sync)**
   - Open your Supabase project's **SQL Editor** and execute [`supabase/schema.sql`](supabase/schema.sql).

---

## Running the Project Locally

Start the development server:

```bash
npm run dev
```

Then open **http://localhost:5173/** in your browser.

To create and verify a production build:

```bash
npm run build
npm run preview
```

---

## Deployment (Vercel)

1. Push this repository to GitHub and import it into Vercel.
2. Add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `GEMINI_API_KEY` (or `OPENAI_API_KEY`) in Vercel **Project Settings → Environment Variables**.
3. `vercel.json` routes SPA paths to `/index.html` while preserving `/api/ai/plan` as a Vercel Serverless Function.
