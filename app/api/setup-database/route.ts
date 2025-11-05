import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createAdminClient } from '@/lib/supabase';
import { ApiResponse } from '@/lib/types';

export async function POST() {
  try {
    try {
      const createTablesSQL = `
      -- Campaign
      CREATE TABLE IF NOT EXISTS "Campaign" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "name" TEXT NOT NULL,
        "industry" TEXT NOT NULL,
        "audience" TEXT NOT NULL,
        "tone" TEXT NOT NULL,
        "description" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      -- Headline
      CREATE TABLE IF NOT EXISTS "Headline" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "text" TEXT NOT NULL,
        "campaignId" TEXT NOT NULL,
        "status" TEXT NOT NULL DEFAULT 'active',
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      -- Image
      CREATE TABLE IF NOT EXISTS "Image" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "imageUrl" TEXT NOT NULL,
        "prompt" TEXT NOT NULL,
        "campaignId" TEXT NOT NULL,
        "status" TEXT NOT NULL DEFAULT 'active',
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      -- Creative
      CREATE TABLE IF NOT EXISTS "Creative" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "headlineId" TEXT NOT NULL,
        "imageId" TEXT NOT NULL,
        "campaignId" TEXT NOT NULL,
        "status" TEXT NOT NULL DEFAULT 'active',
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        UNIQUE("headlineId", "imageId")
      );
    `;

    const createForeignKeysSQL = `
      DO $$ 
      BEGIN
        -- Foreign keys
        IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Headline_campaignId_fkey') THEN
          ALTER TABLE "Headline" ADD CONSTRAINT "Headline_campaignId_fkey" 
          FOREIGN KEY ("campaignId") REFERENCES "Campaign"("id") ON DELETE CASCADE;
        END IF;

        IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Image_campaignId_fkey') THEN
          ALTER TABLE "Image" ADD CONSTRAINT "Image_campaignId_fkey" 
          FOREIGN KEY ("campaignId") REFERENCES "Campaign"("id") ON DELETE CASCADE;
        END IF;

        IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Creative_headlineId_fkey') THEN
          ALTER TABLE "Creative" ADD CONSTRAINT "Creative_headlineId_fkey" 
          FOREIGN KEY ("headlineId") REFERENCES "Headline"("id") ON DELETE CASCADE;
        END IF;

        IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Creative_imageId_fkey') THEN
          ALTER TABLE "Creative" ADD CONSTRAINT "Creative_imageId_fkey" 
          FOREIGN KEY ("imageId") REFERENCES "Image"("id") ON DELETE CASCADE;
        END IF;

        IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Creative_campaignId_fkey') THEN
          ALTER TABLE "Creative" ADD CONSTRAINT "Creative_campaignId_fkey" 
          FOREIGN KEY ("campaignId") REFERENCES "Campaign"("id") ON DELETE CASCADE;
        END IF;

        -- Indexes
        CREATE INDEX IF NOT EXISTS "Headline_campaignId_idx" ON "Headline"("campaignId");
        CREATE INDEX IF NOT EXISTS "Image_campaignId_idx" ON "Image"("campaignId");
        CREATE INDEX IF NOT EXISTS "Creative_campaignId_idx" ON "Creative"("campaignId");
        CREATE INDEX IF NOT EXISTS "Creative_headlineId_idx" ON "Creative"("headlineId");
        CREATE INDEX IF NOT EXISTS "Creative_imageId_idx" ON "Creative"("imageId");
      END $$;
    `;

      try {
        await prisma.$executeRawUnsafe(createTablesSQL);
        await prisma.$executeRawUnsafe(createForeignKeysSQL);
      } catch (prismaError: unknown) {
        throw prismaError;
      }

      return NextResponse.json<ApiResponse<{ message: string }>>({
        success: true,
        data: {
          message: 'Tables created successfully! You can now use the application.',
        },
      });
    } catch (prismaError) {
      let sqlContent = '';
      try {
        const fs = await import('fs');
        const path = await import('path');
        const sqlPath = path.join(process.cwd(), 'supabase-migration.sql');
        sqlContent = fs.readFileSync(sqlPath, 'utf-8');
      } catch (readError) {
        // Error reading SQL file
      }
      return NextResponse.json<ApiResponse<{ 
        message: string;
        instruction: string;
        steps: string[];
        sqlFile: string;
        sql?: string;
      }>>({
        success: false,
        data: {
          message: 'Automatic setup failed. Please create tables manually.',
          instruction: 'Follow these steps to create tables in Supabase:',
          steps: [
            '1. Open https://supabase.com/dashboard',
            '2. Select your project',
            '3. Go to SQL Editor (left sidebar)',
            '4. Click "New query"',
            '5. Copy the SQL from supabase-migration.sql file',
            '6. Paste it into the SQL Editor',
            '7. Click "Run" button',
            '8. Refresh this page and try again'
          ],
          sqlFile: 'supabase-migration.sql',
          sql: sqlContent || undefined,
        },
      });
    }
  } catch (error) {
    console.error('Database setup error:', error)
    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to setup database',
    }, { status: 500 });
  }
}

