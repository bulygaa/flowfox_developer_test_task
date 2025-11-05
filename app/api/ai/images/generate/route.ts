import { NextRequest, NextResponse } from 'next/server';
import { openai } from '@/lib/openai';
import { getCampaign, createImage } from '@/lib/supabase-db';
import { ApiResponse } from '@/lib/types';
import { z } from 'zod';

const requestSchema = z.object({
  campaignId: z.string(),
  count: z.number().min(1).max(5),
  context: z.object({
    industry: z.string().nullable().optional(),
    audience: z.string().nullable().optional(),
    tone: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
  }).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = requestSchema.parse(body);

    const { campaignId, count } = validated;

    // Verify campaign exists
    const campaign = await getCampaign(campaignId);

    if (!campaign) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: 'Campaign not found',
      }, { status: 404 });
    }

    // Build image prompt based on campaign context
    const context = validated.context || {};
    let imagePrompt = 'Professional, brand-safe marketing image';

    if (context.industry || context.audience || context.tone || context.description) {
      const promptParts: string[] = [];
      
      if (context.industry) promptParts.push(`Industry: ${context.industry}`);
      if (context.audience) promptParts.push(`Target audience: ${context.audience}`);
      if (context.tone) promptParts.push(`Tone: ${context.tone}`);
      if (context.description) promptParts.push(`Context: ${context.description}`);
      
      imagePrompt = `Professional, brand-safe marketing image for ${promptParts.join(', ')}. High quality, modern, suitable for advertising.`;
    } else {
      // Use campaign data if context not provided
      imagePrompt = `Professional, brand-safe marketing image for ${campaign.industry} industry targeting ${campaign.audience}. ${campaign.tone} tone. High quality, modern, suitable for advertising.`;
    }

    // Generate images using OpenAI Image API
    // DALL-E 3 can only generate 1 image at a time, so we need sequential requests
    // Save images to database as they are generated for real-time updates
    const createdImages: Array<{ id: string; imageUrl: string; prompt: string }> = [];
    const maxAttempts = count * 2; // Allow up to 2x attempts to ensure we get all images
    let attempts = 0;
    
    while (createdImages.length < count && attempts < maxAttempts) {
      try {
        // Add retry logic for OpenAI API errors
        let retries = 3;
        let lastError: Error | null = null;
        
        while (retries > 0) {
          try {
            const response = await openai.images.generate({
              model: 'dall-e-3',
              prompt: imagePrompt,
              size: '1024x1024',
              quality: 'standard',
            });

            const imageUrl = response.data?.[0]?.url;
            if (!imageUrl) {
              throw new Error('No image URL in response');
            }

            // Save image to database immediately
            const createdImage = await createImage({
              imageUrl,
              prompt: imagePrompt,
              campaignId,
            });
            
            createdImages.push({
              id: createdImage.id,
              imageUrl: createdImage.imageUrl,
              prompt: createdImage.prompt,
            });
            
            // Success - break retry loop
            break;
          } catch (apiError: unknown) {
            lastError = apiError instanceof Error ? apiError : new Error(String(apiError));
            
            // Check if it's a retryable error
            if (apiError instanceof Error && (
              apiError.message.includes('500') ||
              apiError.message.includes('server_error') ||
              apiError.message.includes('rate_limit') ||
              apiError.message.includes('429')
            )) {
              retries--;
              if (retries > 0) {
                const delay = Math.pow(2, 3 - retries) * 1000;
                await new Promise(resolve => setTimeout(resolve, delay));
                continue;
              }
            }
            
            throw apiError;
          }
        }
        
        if (retries === 0 && lastError) {
          // Log error but continue trying to generate remaining images
          console.error(`Failed to generate image ${createdImages.length + 1}/${count}:`, lastError.message);
        }
        
        // Add delay between requests to avoid rate limiting
        if (createdImages.length < count) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      } catch (error) {
        // Log error but continue trying to generate remaining images
        console.error(`Error generating image ${createdImages.length + 1}/${count}:`, error instanceof Error ? error.message : 'Unknown error');
      }
      
      attempts++;
    }
    
    // If no images were generated, throw error
    if (createdImages.length === 0) {
      throw new Error('Failed to generate any images. Please try again.');
    }
    
    // If we didn't get all requested images, log warning but continue
    if (createdImages.length < count) {
      console.warn(`Generated ${createdImages.length} out of ${count} requested images`);
    }

    return NextResponse.json<ApiResponse<{ 
      images: Array<{ imageUrl: string; prompt: string; id: string }>;
      generated: number;
      requested: number;
    }>>({
      success: true,
      data: {
        images: createdImages.map(img => ({
          id: img.id,
          imageUrl: img.imageUrl,
          prompt: img.prompt,
        })),
        generated: createdImages.length,
        requested: count,
      },
    });
  } catch (error) {
    console.error('Error generating images:', error)
    
    if (error instanceof z.ZodError) {
      console.error('Validation errors:', error.errors)
      return NextResponse.json<ApiResponse<{ errors: z.ZodError['errors'] }>>({
        success: false,
        error: 'Invalid request data',
        data: { errors: error.errors },
      }, { status: 400 });
    }

    // Check if it's an OpenAI API error
    const errorMessage = error instanceof Error ? error.message : 'Failed to generate images';
    const isOpenAIError = errorMessage.includes('OpenAI') || errorMessage.includes('500') || errorMessage.includes('server_error');
    
    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: isOpenAIError 
        ? 'OpenAI API temporarily unavailable. Please try again in a few moments.'
        : errorMessage,
    }, { status: 500 });
  }
}

