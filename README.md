# StyleAI — AI Fashion Wardrobe Personal Assistant

StyleAI is a production-ready, AI-powered wardrobe digitizer and stylist SaaS. It helps users upload and analyze their clothing, receive weather- and occasion-aware outfit suggestions, interact with an AI fashion coach, and view their Style DNA.

---

## 🌟 Key Features

1. **Digital Wardrobe**: Grid and list views of your clothing collection with robust filtering, search, and details drawers.
2. **AI Clothing Recognition**: Image uploads automatically trigger GPT-4o Vision analysis to extract categories, primary color, pattern, style formality, and materials.
3. **Outfit Generator**: Occasion- and weather-aware generator displaying 3 styled combinations with score, wear history, and stylist notes.
4. **AI Fashion Coach**: Real-time chat assistant using your digitized wardrobe as context for customized recommendations.
5. **Style DNA settings**: Metric tracker that builds a style memory based on color distributions, clothing types, and outfit selections.
6. **Back-Office Console**: Role permissions management, platform statistics, and feedback summary logs.

---

## 🛠️ Technology Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, Framer Motion
- **Charts**: Recharts
- **Database**: PostgreSQL (Prisma ORM) - pre-configured with SQLite for local execution
- **Authentication**: NextAuth (Credentials provider)
- **AI Engine**: OpenAI API (GPT-4o)
- **Weather Engine**: OpenWeatherMap API

---

## 📁 Project Structure

```
styleai/
├── prisma/
│   └── schema.prisma        # Database schema
├── public/
│   └── uploads/             # Local upload storage
├── src/
│   ├── app/                 # Next.js pages & routes
│   │   ├── (auth)/          # Authentication (login/signup)
│   │   ├── (authenticated)/ # Main platform pages (dashboard, closet, outfitter, chat, profile)
│   │   ├── admin/           # Back-Office Console
│   │   └── api/             # API Endpoints
│   ├── components/          # Shared components & layouts
│   ├── constants/           # Options list (colors, styles, categories)
│   ├── lib/                 # Core logic (AI, DB clients, weather API)
│   └── types/               # TypeScript type definitions
└── prisma.config.ts         # Prisma 7 Database configuration
```

---

## ⚙️ Environment Variables

Copy `.env.example` to `.env` and fill in:

```env
# Database (SQLite default for local development)
DATABASE_URL="file:./dev.db"

# NextAuth Configuration
NEXTAUTH_SECRET="your-random-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
AUTH_TRUST_HOST=true

# AI & API keys
OPENAI_API_KEY="your-openai-api-key"
OPENWEATHER_API_KEY="your-openweather-api-key"

# App Settings
NEXT_PUBLIC_DEMO_MODE="false" # Set to "true" to run with mock data without API keys
```

---

## 🚀 Getting Started (Local Run)

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Sync Database Schema**:
   ```bash
   npx prisma db push
   npx prisma generate
   ```

3. **Start Dev Server**:
   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) and sign up a new account.

---

## 🚢 Production Deployment Guide

### 1. Database (Supabase PostgreSQL)
1. Create a project in [Supabase](https://supabase.com/).
2. Navigate to Database Settings and copy the **Connection string** (URI).
3. Update `provider = "postgresql"` in `src/prisma/schema.prisma`.
4. Set the `DATABASE_URL` env variable in production to the Supabase connection string.

### 2. File Storage (Cloudinary/S3)
For production environments (like Vercel where files are ephemeral), configure an external store by inserting Cloudinary details in the environment.

### 3. Vercel Deployment
1. Import your project directory into [Vercel](https://vercel.com).
2. Configure Environment Variables (`DATABASE_URL`, `NEXTAUTH_SECRET`, `OPENAI_API_KEY`, etc.).
3. Vercel will build and deploy the Next.js App Router project out of the box.
