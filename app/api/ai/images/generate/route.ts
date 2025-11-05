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
    const generatedImages: Array<{ imageUrl: string; prompt: string }> = [];
    
    for (let i = 0; i < count; i++) {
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

            generatedImages.push({
              imageUrl,
              prompt: imagePrompt,
            });
            
            // Success - break retry loop
            break;
          } catch (apiError: unknown) {
            lastError = apiError instanceof Error ? apiError : new Error(String(apiError));
            
            // Check if it's a retryable error
            if (apiError instanceof Error && (
              apiError.message.includes('500') ||
              apiError.message.includes('server_error') ||
              apiError.message.includes('rate_limit')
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
          throw lastError;
        }
        
        if (i < count - 1) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      } catch (error) {
        if (generatedImages.length === 0 && i === 0) {
          throw new Error(`Failed to generate images: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }
    }
    
    // If no images were generated, throw error
    if (generatedImages.length === 0) {
      throw new Error('Failed to generate any images. Please try again.');
    }

    // Save images to database
    const createdImages = await Promise.all(
      generatedImages.map(({ imageUrl, prompt }) =>
        createImage({
          imageUrl,
          prompt,
          campaignId,
        })
      )
    );

    return NextResponse.json<ApiResponse<{ images: Array<{ imageUrl: string; prompt: string; id: string }> }>>({
      success: true,
      data: {
        images: createdImages.map(img => ({
          id: img.id,
          imageUrl: img.imageUrl,
          prompt: img.prompt,
        })),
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

