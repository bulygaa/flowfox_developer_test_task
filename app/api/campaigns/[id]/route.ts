import { NextRequest, NextResponse } from 'next/server';
import { getCampaign, deleteCampaign, getHeadlinesByCampaign, getImagesByCampaign, getCreativesByCampaign, getHeadline, getImage } from '@/lib/supabase-db';
import { ApiResponse } from '@/lib/types';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    const campaign = await getCampaign(id);

    if (!campaign) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: 'Campaign not found',
      }, { status: 404 });
    }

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
    console.error('Error fetching campaign:', error)
    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch campaign',
    }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    // Verify campaign exists
    const campaign = await getCampaign(id);
    
    if (!campaign) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: 'Campaign not found',
      }, { status: 404 });
    }

    // Delete campaign (CASCADE will automatically delete related data)
    await deleteCampaign(id);

    return NextResponse.json<ApiResponse<{ message: string }>>({
      success: true,
      data: {
        message: 'Campaign deleted successfully',
      },
    });
  } catch (error) {
    console.error('Error deleting campaign:', error)
    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to delete campaign',
    }, { status: 500 });
  }
}

