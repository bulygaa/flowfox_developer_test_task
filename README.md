# FlowFox Creatives Generator

A Next.js application that generates marketing headlines and images using AI, then allows manual pairing to create marketing creatives.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ installed
- OpenAI API key
- Supabase account (free tier works)

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd FlowFox_Developer_Test_Task
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   Create a `.env.local` file in the root directory:

   ```env
   # Database (Supabase)
   DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@db.PROJECT_ID.supabase.co:5432/postgres"
   NEXT_PUBLIC_SUPABASE_URL="https://PROJECT_ID.supabase.co"
   NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key-here"

   # OpenAI API
   OPENAI_API_KEY="sk-proj-your-api-key-here"

   # Application URL (optional)
   NEXT_PUBLIC_APP_URL="http://localhost:3000"
   ```

4. **Set up Supabase database**

   **Option A: Automatic setup (recommended)**

   - Start the development server: `npm run dev`
   - Open http://localhost:3000
   - Click "🚀 Setup Database Tables" button
   - Wait for success message

   **Option B: Manual setup**

   - Open your Supabase project dashboard
   - Go to SQL Editor
   - Copy and paste the contents of `supabase-migration.sql`
   - Click "Run"

5. **Start the development server**

   ```bash
   npm run dev
   ```

6. **Open the application**

   Navigate to [http://localhost:3000](http://localhost:3000)

## 📋 Environment Variables

| Variable                        | Description                                | Required |
| ------------------------------- | ------------------------------------------ | -------- |
| `DATABASE_URL`                  | PostgreSQL connection string from Supabase | Yes      |
| `NEXT_PUBLIC_SUPABASE_URL`      | Supabase project URL                       | Yes      |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key                     | Yes      |
| `OPENAI_API_KEY`                | OpenAI API key for GPT-4 and DALL-E 3      | Yes      |
| `NEXT_PUBLIC_APP_URL`           | Application URL (for local development)    | No       |

### Getting Supabase Credentials

1. Go to [supabase.com](https://supabase.com) and sign up/login
2. Create a new project
3. Go to **Project Settings** → **API**
4. Copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon/public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Go to **Project Settings** → **Database**
6. Copy **Connection string** → `DATABASE_URL` (use the "URI" format)

### Getting OpenAI API Key

1. Go to [platform.openai.com](https://platform.openai.com)
2. Sign up/login
3. Go to **API Keys**
4. Create a new API key
5. Copy the key → `OPENAI_API_KEY`

## 🗄️ Database Setup

The application uses Supabase (PostgreSQL) as the database. Tables are created automatically via the API endpoint `/api/setup-database` or manually using the SQL script.

### Database Schema

- **Campaign**: Stores campaign information (name, industry, audience, tone, description)
- **Headline**: Stores generated German headlines linked to campaigns
- **Image**: Stores generated images with prompts, linked to campaigns
- **Creative**: Pairs headlines with images to create marketing creatives

All relationships use CASCADE delete, so deleting a campaign automatically deletes all related data.

## 🎯 Features

### Core Features

- ✅ **Campaign Management**: Create, view, and delete campaigns
- ✅ **AI Headlines Generator**: Generate 3-5 German headlines using OpenAI GPT-4
- ✅ **AI Image Generator**: Generate 1-5 images using OpenAI DALL-E 3
- ✅ **Pairing Interface**: Interactive UI to pair headlines with images
- ✅ **Creatives Gallery**: Grid layout displaying paired creatives with delete functionality
- ✅ **Delete Campaigns**: Delete campaigns with confirmation modal

### Technical Features

- Next.js 15 with App Router
- TypeScript strict mode
- Tailwind CSS for styling
- Supabase SDK for database operations
- Prisma (optional, for migrations)
- React Hook Form + Zod for form validation
- OpenAI API integration (GPT-4 and DALL-E 3)
- Error handling and loading states
- Responsive design

## 📁 Project Structure

```
├── app/
│   ├── api/              # API routes
│   │   ├── ai/           # AI generation endpoints
│   │   ├── campaigns/    # Campaign CRUD
│   │   ├── creatives/    # Creative pairing
│   │   └── setup-database/ # Database setup
│   ├── globals.css       # Global styles
│   ├── layout.tsx        # Root layout
│   └── page.tsx          # Main application page
├── components/
│   ├── CampaignForm.tsx         # Campaign creation form
│   ├── PairingInterface.tsx     # Headline/Image pairing UI
│   ├── CreativesGallery.tsx     # Creative pairs gallery
│   └── ConfirmDeleteModal.tsx  # Delete confirmation modal
├── lib/
│   ├── supabase.ts       # Supabase client setup
│   ├── supabase-db.ts    # Database operations
│   ├── openai.ts         # OpenAI client
│   ├── prisma.ts         # Prisma client (optional)
│   └── types.ts          # Shared TypeScript types
├── prisma/
│   └── schema.prisma     # Database schema
└── supabase-migration.sql # SQL migration script
```

## 🔌 API Endpoints

### Campaigns

- `POST /api/campaigns` - Create a new campaign
- `GET /api/campaigns` - Get all campaigns with related data
- `GET /api/campaigns/[id]` - Get a specific campaign
- `DELETE /api/campaigns/[id]` - Delete a campaign (with CASCADE)

### AI Generation

- `POST /api/ai/headlines/generate` - Generate German headlines (3-5)
- `POST /api/ai/images/generate` - Generate images (1-5, with retry logic)

### Creatives

- `POST /api/creatives` - Create a creative pair (headline + image)
- `GET /api/creatives?campaignId=...` - Get creatives for a campaign
- `DELETE /api/creatives/[id]` - Delete a creative pair

### Database

- `POST /api/setup-database` - Automatically create database tables
- `GET /api/test-supabase` - Test Supabase connection

## 🛠️ Available Scripts

```bash
# Development
npm run dev          # Start development server

# Production
npm run build        # Build for production
npm run start        # Start production server

# Database
npm run db:generate   # Generate Prisma Client
npm run db:push      # Push schema to database (if using Prisma)
npm run db:studio    # Open Prisma Studio

# Testing
npm run db:test      # Test database connection
npm run supabase:test # Test Supabase connection
```

## 🚢 Deployment

### Vercel Deployment

1. **Push to GitHub**

   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-github-repo>
   git push -u origin main
   ```

2. **Deploy to Vercel**

   - Go to [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - Add environment variables:
     - `DATABASE_URL`
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     - `OPENAI_API_KEY`
   - Deploy

3. **Set up database tables**
   - After deployment, visit `https://your-app.vercel.app`
   - Use the automatic setup button, or
   - Run the SQL script manually in Supabase Dashboard

### Environment Variables for Production

Make sure to set all required environment variables in your hosting platform:

- Vercel: Project Settings → Environment Variables
- Other platforms: Follow their documentation for environment variables

## 🔧 Troubleshooting

### Database Connection Issues

1. **Check Supabase project status**

   - Ensure your Supabase project is active (not paused)
   - Verify credentials in Supabase Dashboard

2. **Test connection**

   ```bash
   npm run supabase:test
   ```

3. **Verify tables exist**
   - Visit `/api/test-supabase` in your browser
   - If tables are missing, run `supabase-migration.sql` in Supabase SQL Editor

### OpenAI API Issues

1. **Check API key**

   - Verify `OPENAI_API_KEY` is correct
   - Ensure you have credits in your OpenAI account

2. **Rate limiting**
   - DALL-E 3 has rate limits
   - The app includes retry logic with exponential backoff
   - Try generating fewer images at once

### Build Errors

1. **TypeScript errors**

   ```bash
   npx tsc --noEmit
   ```

2. **Missing dependencies**
   ```bash
   npm install
   ```

## 📝 Development Notes

### Database Architecture

- **Primary**: Supabase SDK for all database operations
- **Backup**: Prisma is available but not required for normal operation
- **CASCADE deletes**: Deleting a campaign automatically deletes all related headlines, images, and creatives

### Image Generation

- DALL-E 3 generates 1 image per request
- The app handles multiple requests sequentially with delays
- Retry logic (3 attempts) handles temporary API errors
- Image size: 1024x1024 (supported by DALL-E 3)

### Headline Generation

- Uses GPT-4 for high-quality German headlines
- Headlines are parsed from GPT response
- Supports 3-5 headlines per generation

## 🎨 UI Features

- **Campaign List**: View all campaigns with statistics
- **Campaign Form**: Create campaigns with validation
- **Generation Controls**: Generate headlines and images separately
- **Pairing Interface**: Drag-and-drop style pairing (visual selection)
- **Creatives Gallery**: Grid view of all paired creatives
- **Delete Modals**: Confirmation dialogs for destructive actions

## 📚 Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **ORM**: Supabase SDK (Prisma optional)
- **Forms**: React Hook Form + Zod
- **AI**: OpenAI GPT-4 & DALL-E 3

## 📄 License

This project is part of the FlowFox Developer Test Task.
