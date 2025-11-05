import { NextRequest, NextResponse } from 'next/server';
import { getCampaign, getHeadline, getImage, checkCreativeExists, createCreative, getCreativesByCampaign, getAllCreatives } from '@/lib/supabase-db';
import { ApiResponse } from '@/lib/types';
import { z } from 'zod';

const createCreativeSchema = z.object({
  campaignId: z.string(),
  headlineId: z.string(),
  imageId: z.string(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = createCreativeSchema.parse(body);

    const { campaignId, headlineId, imageId } = validated;

    // Verify all entities exist and belong to the campaign
    const [campaign, headline, image] = await Promise.all([
      getCampaign(campaignId),
      getHeadline(headlineId),
      getImage(imageId),
    ]);

    if (!campaign || !headline || !image) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: 'Campaign, headline, or image not found',
      }, { status: 404 });
    }

    if (headline.campaignId !== campaignId || image.campaignId !== campaignId) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: 'Headline or image does not belong to this campaign',
      }, { status: 400 });
    }

    // Check if pairing already exists
    const existing = await checkCreativeExists(headlineId, imageId, campaignId);

    if (existing) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: 'This headline and image are already paired',
      }, { status: 400 });
    }

    const creative = await createCreative({
      campaignId,
      headlineId,
      imageId,
    });

    // Enrich creative with headline and image data
    const enrichedCreative = {
      ...creative,
      headline,
      image,
    };

    return NextResponse.json<ApiResponse<{ creative: typeof enrichedCreative }>>({
      success: true,
      data: { creative: enrichedCreative },
    });
  } catch (error) {
    console.error('Error creating creative:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: 'Invalid request data',
      }, { status: 400 });
    }

    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create creative',
    }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const campaignId = searchParams.get('campaignId');

    const creatives = campaignId 
      ? await getCreativesByCampaign(campaignId)
      : await getAllCreatives();

    // Enrich creatives with headline, image, and campaign data
    const enrichedCreatives = await Promise.all(
      creatives.map(async (creative) => {
        const [headline, image, campaign] = await Promise.all([
          getHeadline(creative.headlineId),
          getImage(creative.imageId),
          getCampaign(creative.campaignId),
        ]);
        return {
          ...creative,
          headline: headline || null,
          image: image || null,
          campaign: campaign || null,
        };
      })
    );

    return NextResponse.json<ApiResponse<{ creatives: typeof enrichedCreatives }>>({
      success: true,
      data: { creatives: enrichedCreatives },
    });
  } catch (error) {
    console.error('Error fetching creatives:', error)
    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch creatives',
    }, { status: 500 });
  }
}

