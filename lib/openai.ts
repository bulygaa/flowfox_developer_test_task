import OpenAI from 'openai';

let openaiClient: OpenAI | null = null;

function getOpenAIClient(): OpenAI {
  // Only create client when actually needed (runtime, not build time)
  if (!openaiClient) {
    const apiKey = process.env.OPENAI_API_KEY;
    
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY is not set. Please set it in your environment variables.');
    }
    
    openaiClient = new OpenAI({
      apiKey,
    });
  }
  
  return openaiClient;
}

// Export with lazy initialization - only accessed at runtime
export const openai = new Proxy({} as OpenAI, {
  get(_target, prop: string | symbol) {
    const client = getOpenAIClient();
    const value = client[prop as keyof OpenAI];
    if (typeof value === 'function') {
      return value.bind(client);
    }
    return value;
  },
});

