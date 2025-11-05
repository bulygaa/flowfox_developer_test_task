import { NextRequest, NextResponse } from 'next/server';
import { createCampaign, getAllCampaigns, getHeadlinesByCampaign, getImagesByCampaign, getCreativesByCampaign, getHeadline, getImage } from '@/lib/supabase-db';
import { ApiResponse } from '@/lib/types';
import { z } from 'zod';

const campaignSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  industry: z.string().min(1, 'Industry is required'),
  audience: z.string().min(1, 'Target audience is required'),
  tone: z.enum(['professional', 'casual', 'exciting', 'trustworthy']),
  description: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = campaignSchema.parse(body);

    const campaign = await createCampaign(validated);

    // Fetch related data
    const [headlines, images, creatives] = await Promise.all([
      getHeadlinesByCampaign(campaign.id),
      getImagesByCampaign(campaign.id),
      getCreativesByCampaign(campaign.id),
    ]);

    // Enrich creatives with headline and image data
    const enrichedCreatives = await Promise.all(
      creatives.map(async (creative) => {
        const [headline, image] = await Promise.all([
          getHeadline(creative.headlineId),
          getImage(creative.imageId),
        ]);
        return {
          ...creative,
          headline: headline || null,
          image: image || null,
        };
      })
    );

    const campaignWithRelations = {
      ...campaign,
      headlines,
      images,
      creatives: enrichedCreatives,
    };

    return NextResponse.json<ApiResponse<{ campaign: typeof campaignWithRelations }>>({
      success: true,
      data: { campaign: campaignWithRelations },
    });
  } catch (error) {
    console.error('Error creating campaign:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: error.errors[0]?.message || 'Invalid request data',
      }, { status: 400 });
    }

    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create campaign',
    }, { status: 500 });
  }
}

export async function GET() {
  try {
    const campaigns = await getAllCampaigns();

    // Fetch related data for each campaign
    const campaignsWithRelations = await Promise.all(
      campaigns.map(async (campaign) => {
        const [headlines, images, creatives] = await Promise.all([
          getHeadlinesByCampaign(campaign.id),
          getImagesByCampaign(campaign.id),
          getCreativesByCampaign(campaign.id),
        ]);

        // Enrich creatives with headline and image data
        const enrichedCreatives = await Promise.all(
          creatives.map(async (creative) => {
            const [headline, image] = await Promise.all([
              getHeadline(creative.headlineId),
              getImage(creative.imageId),
            ]);
            return {
              ...creative,
              headline: headline || null,
              image: image || null,
            };
          })
        );

        return {
          ...campaign,
          headlines,
          images,
          creatives: enrichedCreatives,
        };
      })
    );

    return NextResponse.json<ApiResponse<{ campaigns: typeof campaignsWithRelations }>>({
      success: true,
      data: { campaigns: campaignsWithRelations },
    });
  } catch (error) {
    console.error('Error fetching campaigns:', error)
    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch campaigns',
    }, { status: 500 });
  }
}

