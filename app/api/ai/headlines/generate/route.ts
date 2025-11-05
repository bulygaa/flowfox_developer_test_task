import { NextRequest, NextResponse } from 'next/server';
import { openai } from '@/lib/openai';
import { getCampaign, createHeadline } from '@/lib/supabase-db';
import { ApiResponse, CampaignContext } from '@/lib/types';
import { z } from 'zod';

const requestSchema = z.object({
  campaignId: z.string(),
  count: z.number().min(3).max(5),
  context: z.object({
    name: z.string(),
    industry: z.string(),
    audience: z.string(),
    tone: z.enum(['professional', 'casual', 'exciting', 'trustworthy']),
    description: z.string().nullable().optional(),
  }),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = requestSchema.parse(body);

    const { campaignId, count, context } = validated;

    // Verify campaign exists
    const campaign = await getCampaign(campaignId);

    if (!campaign) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: 'Campaign not found',
      }, { status: 404 });
    }

    // Generate German headlines using OpenAI
    const systemPrompt = `Du bist ein Marketing-Experte, der überzeugende, handlungsorientierte Headlines auf Deutsch erstellt. 
Erstelle Headlines, die:
- 8-15 Wörter lang sind
- Handlungsorientiert und nutzenfokussiert sind
- Den richtigen Ton treffen (${context.tone})
- Zur Zielgruppe (${context.audience}) passen
- Zur Branche (${context.industry}) passen

Erstelle ${count} verschiedene Headlines.`;

    const userPrompt = `Kampagne: ${context.name}
Branche: ${context.industry}
Zielgruppe: ${context.audience}
Ton: ${context.tone}
${context.description ? `Beschreibung: ${context.description}` : ''}

Erstelle ${count} überzeugende deutsche Headlines für diese Kampagne.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.8,
      max_tokens: 500,
    });

    const responseText = completion.choices[0]?.message?.content || '';
    
    // Parse headlines from response (assuming they're separated by newlines or numbered)
    const headlineLines = responseText
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .map(line => line.replace(/^\d+\.\s*/, '').replace(/^[-*]\s*/, ''))
      .filter(line => line.length > 0)
      .slice(0, count);

    // Create headlines in database
    const createdHeadlines = await Promise.all(
      headlineLines.map(text =>
        createHeadline({
          text,
          campaignId,
        })
      )
    );

    return NextResponse.json<ApiResponse<{ headlines: Array<{ id: string; text: string }> }>>({
      success: true,
      data: {
        headlines: createdHeadlines.map(h => ({
          id: h.id,
          text: h.text,
        })),
      },
    });
  } catch (error) {
    console.error('Error generating headlines:', error)
    
    if (error instanceof z.ZodError) {
      console.error('Validation errors:', error.errors)
      return NextResponse.json<ApiResponse<{ errors: z.ZodError['errors'] }>>({
        success: false,
        error: 'Invalid request data',
        data: { errors: error.errors },
      }, { status: 400 });
    }

    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to generate headlines',
    }, { status: 500 });
  }
}

