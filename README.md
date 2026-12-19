# RoomSync – Smart University Hostel & Roommate Matching System

RoomSync is a Next.js 16 App Router university hostel application portal that pairs college students with compatible roommates using structured lifestyle preferences, **Weighted Cosine Similarity**, and an automated **Warden Room Allocation** engine backed by Supabase.

---

## Key Features

- **University Student Portal**
  - Persistent campus header and sidebar navigation across **Dashboard** (`/`), **My Profile** (`/profile`), **Roommate Preferences** (`/preferences`), **Find Roommates** (`/find-roommates`), **My Matches** (`/matches`), **Room Application** (`/room-application`), **My Requests** (`/requests`), **Residency** (`/residency`), **Staff** (`/staff`), and **Settings** (`/settings`).
  - Graceful fallback to realistic in-memory demo data when unauthenticated, and live database sync when signed in via `/login`.
- **6-Section Hostel Lifestyle & Accommodation Preference Form**
  - Multi-step questionnaire with progress tracking, client-side validation, temporary/persistent **Save as Draft**, **Review Summary** before **Submit Preferences**, and a 1,000-character optional description field with a live counter.
  - Strict separation between:
    1. `structured_lifestyle_ml` (Sections 1–4: Daily Lifestyle, Study Habits, Room Environment, Social Preferences)
    2. `accommodation_preferences` (Section 5: Hostel block, room type, floor, bathroom, AC, facilities)
    3. `human_review_notes` (Section 6: optional free-text notes for human housing review only; never used as ML input)
- **Weighted Cosine Similarity & Warden Allocation (`lib/matching/compatibilityEngine.ts`)**
  - Dynamically recalculates candidate compatibility scores (`55%–99%`) and shared habit tags as preferences change.
  - Automated Warden room allocation panel in `/staff` groups students by preferred hostel block and room capacity (`Single = 1`, `Double = 2`, `Triple/Shared = 3`) and runs greedy maximum-compatibility pairing.
- **Supabase Authentication & Row Level Security**
  - Email/password Sign In and Create Account in `app/login/page.tsx` with automatic `student_profiles` initialization.
  - Next.js 16 session refresh in `proxy.ts` using `@supabase/ssr`.
  - PostgreSQL migration (`supabase/migrations/001_roommate_preferences.sql`) with strict RLS policies ensuring students can access only their own profile and preference records (`draft` and `submitted` stored separately).

---

## Tech Stack

- **Framework**: Next.js `16.5.1` (App Router, Turbopack, `cacheComponents`)
- **Language**: TypeScript (`^5`), React `19.3.1`
- **Styling & Icons**: Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`), `lucide-react`
- **Backend & Auth**: Supabase (`@supabase/supabase-js`, `@supabase/ssr`), PostgreSQL with Row Level Security (RLS)
- **Tooling**: ESLint `10` (`eslint-config-next`)

---

## Weighted Cosine Similarity & Room Allocation Algorithm

The matching engine lives in `lib/matching/compatibilityEngine.ts`:

1. **Feature Vector Encoding (`encodeLifestyleVector`)**
   - **Circular Time Encoding**: `wakeUpTime` and `sleepingTime` (`HH:MM`) are mapped onto the 24-hour unit circle using shifted sine and cosine components:
     $$\text{sinNorm} = \frac{\sin(2\pi h / 24) + 1}{2}, \quad \text{cosNorm} = \frac{\cos(2\pi h / 24) + 1}{2}$$
     so midnight wrap-around (e.g., `23:30` vs. `00:15`) stays mathematically close.
   - **Weighted Ordinal & One-Hot Encoding**: Each categorical and ordinal preference (chronotype, routine, alarm usage, study time/noise/location, headphone etiquette, collaboration, room vibe, cleanliness, organization, sleeping light, cooling, shared items, personality, social style, personal space, visitor policy, conflict resolution) is encoded with domain-importance weights (e.g., `1.8` for chronotype and cleanliness, `1.7` for study environment, `1.6` for sleep time).
2. **Pairwise Compatibility (`computePairwiseCompatibility`)**
   - Computes cosine similarity between vectors $\mathbf{A}$ and $\mathbf{B}$:
     $$\cos(\theta) = \frac{\mathbf{A} \cdot \mathbf{B}}{\|\mathbf{A}\| \, \|\mathbf{B}\|}$$
   - Applies a slight contrast curve ($\cos^{1.35}$) and normalizes to a `55`–`99` compatibility percentage alongside up to 3 top shared habit traits (e.g., `Aligned Sleep Schedule`, `Quiet Study Match`, `Matching Cleanliness`).
   - Only `structured_lifestyle_ml` is passed to the engine; `human_review_notes` is never included.
3. **Greedy Room Allocation (`allocateHostelRooms`)**
   - Buckets students by `preferredHall` and normalized `roomType` capacity (`Single = 1`, `Double = 2`, `Triple/Shared = 3`).
   - Within each bucket, selects an anchor student and greedily adds the remaining candidate(s) that maximize average pairwise compatibility with the current room members, generating block-prefixed room numbers (`A-101`, `B-101`, `C-101`) and room compatibility summaries.

---

## Project Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env.local` file in the project root with your public Supabase project credentials (never put a `service_role` key in `.env.local` or frontend code):

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_or_publishable_key
```

*(Note: `lib/supabase/env.ts` accepts either `NEXT_PUBLIC_SUPABASE_ANON_KEY` or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.)*

### 3. Apply the Supabase Database Migration

1. Open your Supabase project dashboard and navigate to **SQL Editor**.
2. Copy and execute the contents of `supabase/migrations/001_roommate_preferences.sql`.
3. In **Authentication → Providers**, ensure **Email** sign-in is enabled.

### 4. Run Locally & Verify

```bash
# Start development server
npm run dev

# Run ESLint
npm run lint

# Build for production
npm run build
```

Open [http://localhost:3000](http://localhost:3000) in your browser to access the RoomSync student portal.
