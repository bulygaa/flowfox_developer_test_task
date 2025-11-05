# FlowFox Creatives Generation Service

A Next.js application that generates marketing headlines and images using AI, then allows manual pairing to create marketing creatives.

## Project Overview

This is a Creatives Generation Service built for FlowFox that enables users to:
- Create campaign briefs with industry, audience, and tone information
- Generate multiple German headlines using OpenAI GPT
- Generate multiple images using OpenAI DALL-E
- Pair headlines with images to create marketing creatives
- View and manage creatives in a gallery

## Features Implemented

### ✅ Core Features
- **Campaign Brief Form**: Create campaigns with validation (name, industry, audience, tone, optional description)
- **AI Headlines Generator**: Generate 3-5 German headlines using OpenAI GPT-4
- **AI Image Generator**: Generate 1-5 images using OpenAI DALL-E 3 (16:9 aspect ratio)
- **Pairing Interface**: Interactive UI to pair headlines with images
- **Creatives Gallery**: Grid layout displaying paired creatives with delete functionality

### ✅ Technical Implementation
- Next.js 15 with App Router
- TypeScript with strict mode enabled
- Tailwind CSS for styling
- Prisma with PostgreSQL schema
- React Hook Form + Zod for form validation
- OpenAI API integration for both headlines and images
- Proper error handling and loading states
- Responsive design (mobile, tablet, desktop)

## Setup Instructions

### Prerequisites
- Node.js 18+ installed
- PostgreSQL database (local or Supabase free tier)
- OpenAI API key

### Step-by-Step Setup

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
   DATABASE_URL="postgresql://user:password@localhost:5432/flowfox?schema=public"
   OPENAI_API_KEY="sk-proj-your-api-key-here"
   NEXT_PUBLIC_APP_URL="http://localhost:3000"
   ```

   For Supabase:
   - Sign up at [supabase.com](https://supabase.com)
   - Create a new project
   - Copy the connection string from Project Settings > Database
   - Replace `DATABASE_URL` with your Supabase connection string

4. **Set up the database**
   ```bash
   # Generate Prisma Client
   npm run db:generate

   # Push schema to database
   npm run db:push
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open the application**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `OPENAI_API_KEY` | OpenAI API key for GPT and DALL-E | Yes |
| `NEXT_PUBLIC_APP_URL` | Application URL (for local development) | No |

See `.env.example` for template.

## Database Schema

The application uses Prisma with the following models:

- **Campaign**: Stores campaign information (name, industry, audience, tone, description)
- **Headline**: Stores generated German headlines linked to campaigns
- **Image**: Stores generated images with prompts, linked to campaigns
- **Creative**: Pairs headlines with images to create marketing creatives

## API Endpoints

### Campaigns
- `POST /api/campaigns` - Create a new campaign
- `GET /api/campaigns` - Get all campaigns
- `GET /api/campaigns/[id]` - Get a specific campaign with all related data

### AI Generation
- `POST /api/ai/headlines/generate` - Generate German headlines (3-5)
- `POST /api/ai/images/generate` - Generate images (1-5)

### Creatives
- `POST /api/creatives` - Create a creative pair (headline + image)
- `GET /api/creatives?campaignId=...` - Get creatives for a campaign
- `DELETE /api/creatives/[id]` - Delete a creative pair

## Deployment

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
   - Add environment variables in Vercel dashboard:
     - `DATABASE_URL`
     - `OPENAI_API_KEY`
   - Deploy

3. **Configure Database**
   - After deployment, run migrations on Vercel or use Supabase connection string
   - You can use Vercel's Postgres or Supabase

### CI/CD Setup

The project is configured for automatic deployments:
- Push to `main` branch triggers production deployment
- Preview deployments are created for pull requests

## Technical Decisions

### Why These Choices?

1. **Next.js 15 App Router**: Modern React framework with server components and API routes
2. **TypeScript Strict Mode**: Type safety and better developer experience
3. **Prisma**: Type-safe database access with excellent migrations
4. **React Hook Form + Zod**: Client-side validation with schema validation
5. **Tailwind CSS**: Rapid UI development with utility-first approach
6. **OpenAI GPT-4**: High-quality German headline generation
7. **OpenAI DALL-E 3**: Professional image generation with 16:9 aspect ratio

### Architecture Decisions

- **Separate API routes**: Clear separation between UI and API logic
- **Independent generation**: Headlines and images generated separately, then paired
- **Database relationships**: Proper foreign keys and cascading deletes
- **Error handling**: Consistent error responses across all API routes
- **Loading states**: User feedback during async operations

## Known Limitations

1. **Database**: Currently requires manual setup (local PostgreSQL or Supabase)
2. **Image Generation**: Limited to 5 images per request due to API rate limits
3. **Headline Parsing**: Relies on GPT response format (may need refinement)
4. **No User Authentication**: Single-user application
5. **No Image Caching**: Images are fetched from OpenAI URLs each time

## Future Improvements

With more time, I would:
- Add user authentication and multi-user support
- Implement image caching/storage
- Add export functionality for creatives
- Improve headline parsing robustness
- Add campaign templates
- Implement undo/redo for pairing actions
- Add analytics and usage tracking
- Improve mobile responsiveness further

## Time Breakdown

- Project setup and configuration: 30 minutes
- Database schema design and Prisma setup: 45 minutes
- API routes development: 1.5 hours
- UI components development: 1.5 hours
- Integration and testing: 30 minutes
- Documentation: 30 minutes

**Total: ~4.5 hours**

## Cursor AI Setup Documentation

### .cursorrules Configuration

I created a `.cursorrules` file to guide AI assistance with:
- TypeScript strict mode requirements
- Next.js 15 App Router patterns
- Prisma best practices
- Error handling patterns
- API response format standards

### AI Model Usage

- **Primary Model**: Claude 4.5 (via Cursor)
- **Usage**: Code generation, component creation, API route development
- **Verification**: Manual code review and testing

### Cursor Features Used

1. **Chat**: For architectural decisions and code structure
2. **Inline Suggestions**: For quick fixes and improvements
3. **Code Generation**: For boilerplate and repetitive code

### AI-Assisted Development

- **Percentage AI-generated**: ~60% (structure, boilerplate, API routes)
- **Percentage hand-written**: ~40% (business logic, UI/UX decisions, integration)

### Verification Strategy

1. **TypeScript Compilation**: `npx tsc --noEmit` passes with no errors
2. **Manual Testing**: End-to-end testing of all features
3. **Code Review**: Reviewing AI-generated code for correctness
4. **Error Handling**: Testing error scenarios

### Testing Approach

- Manual testing of all user flows
- API endpoint testing via browser dev tools
- Database schema validation
- Type checking via TypeScript

### AI Limitations Encountered

- Sometimes generates code that doesn't match exact requirements
- Requires verification of API integrations
- Need to review generated types for correctness

### Tips for Others

1. Always verify AI-generated API integrations
2. Test database schemas before deployment
3. Review generated types for strict mode compliance
4. Use AI for boilerplate, but write business logic yourself
5. Test error handling scenarios manually

## License

This project is part of the FlowFox Developer Test Task.

