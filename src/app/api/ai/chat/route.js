import { NextResponse } from 'next/server';

// Check if GROQ_API_KEY is available
const GROQ_API_KEY = process.env.GROQ_API_KEY;

// Only initialize Groq if we have an API key
let groq = null;
if (GROQ_API_KEY) {
 try {
  const Groq = require('groq-sdk').default;
  groq = new Groq({
   apiKey: GROQ_API_KEY,
  });
 } catch (e) {
  console.error('Failed to initialize Groq SDK:', e.message);
 }
}

export async function POST(request) {
 try {
  // Check if Groq is configured
  if (!GROQ_API_KEY || !groq) {
   return NextResponse.json(
    {
     success: false,
     message: 'AI service not configured. Please add GROQ_API_KEY to your .env file. Get a free API key at https://console.groq.com/keys'
    },
    { status: 503 }
   );
  }

  const body = await request.json();
  const { messages, model = 'llama-3.3-70b-versatile', systemPrompt } = body;

  if (!messages || !Array.isArray(messages)) {
   return NextResponse.json(
    { success: false, message: 'Messages array is required' },
    { status: 400 }
   );
  }

  const chatMessages = [];

  if (systemPrompt) {
   chatMessages.push({ role: 'system', content: systemPrompt });
  }

  chatMessages.push(...messages);

  const completion = await groq.chat.completions.create({
   messages: chatMessages,
   model,
   temperature: 0.7,
   max_tokens: 2048,
   top_p: 1,
   stream: false,
  });

  const response = completion.choices[0]?.message?.content || '';

  return NextResponse.json({
   success: true,
   response,
   usage: completion.usage,
  });
 } catch (error) {
  console.error('AI Chat error:', error);

  // Provide more specific error messages
  let errorMessage = error.message || 'AI service error';

  if (error.message?.includes('401') || error.message?.includes('Unauthorized')) {
   errorMessage = 'Invalid GROQ_API_KEY. Please check your API key at https://console.groq.com/keys';
  } else if (error.message?.includes('rate limit')) {
   errorMessage = 'Groq API rate limit exceeded. Please wait a moment and try again.';
  } else if (error.message?.includes('model')) {
   errorMessage = `Invalid model selected. Please choose a valid Groq model.`;
  }

  return NextResponse.json(
   { success: false, message: errorMessage },
   { status: 500 }
  );
 }
}
