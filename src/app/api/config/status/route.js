import { NextResponse } from 'next/server';

// Configuration status endpoint - shows what's configured and what's missing
export async function GET(request) {
 try {
  const config = {
   // Database
   database: {
    mongodb: !!process.env.MONGODB_URI,
    status: process.env.MONGODB_URI ? 'configured' : 'missing',
    help: 'Set MONGODB_URI in your .env file',
   },

   // Authentication
   auth: {
    jwtSecret: !!process.env.JWT_SECRET,
    status: process.env.JWT_SECRET ? 'configured' : 'using default (insecure)',
    help: 'Set JWT_SECRET to a random secure string in your .env file',
   },

   // AI Services
   ai: {
    groqApiKey: !!process.env.GROQ_API_KEY,
    status: process.env.GROQ_API_KEY ? 'configured' : 'missing',
    help: 'Get a free API key at https://console.groq.com/keys and set GROQ_API_KEY',
    required: true,
   },

   // Gmail Integration
   gmail: {
    googleClientId: !!process.env.GOOGLE_CLIENT_ID,
    googleClientSecret: !!process.env.GOOGLE_CLIENT_SECRET,
    status: (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)
     ? 'configured'
     : 'not configured',
    help: 'Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET from Google Cloud Console',
    setupUrl: 'https://console.cloud.google.com/apis/credentials',
    callbackUrl: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/gmail/callback`,
    required: false,
   },

   // Base URLs
   urls: {
    nextauthUrl: process.env.NEXTAUTH_URL || '(not set, using localhost)',
    baseUrl: process.env.NEXT_PUBLIC_BASE_URL || '(not set, using localhost)',
   },

   // Email Service
   email: {
    resendApiKey: !!process.env.RESEND_API_KEY,
    smtpConfigured: !!(process.env.SMTP_HOST && process.env.SMTP_USER),
    status: (process.env.RESEND_API_KEY || process.env.SMTP_HOST)
     ? 'configured'
     : 'not configured',
    help: 'Set RESEND_API_KEY or SMTP settings for email functionality',
    required: false,
   },
  };

  // Overall status
  const overallStatus = {
   ready: config.database.mongodb && config.ai.groqApiKey,
   issues: [],
  };

  if (!config.database.mongodb) {
   overallStatus.issues.push('MongoDB not configured - database features will not work');
  }
  if (!config.ai.groqApiKey) {
   overallStatus.issues.push('GROQ API key not set - AI Chat nodes will fail');
  }
  if (!config.gmail.googleClientId || !config.gmail.googleClientSecret) {
   overallStatus.issues.push('Gmail OAuth not configured - Gmail nodes will not work');
  }

  return NextResponse.json({
   success: true,
   config,
   overall: overallStatus,
   message: overallStatus.ready
    ? 'All required services are configured'
    : 'Some required services are not configured',
   setupGuide: {
    step1: 'Create a .env file in your project root',
    step2: 'Add MONGODB_URI for database connection',
    step3: 'Add GROQ_API_KEY for AI features (get at https://console.groq.com/keys)',
    step4: '(Optional) Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET for Gmail integration',
    step5: '(Optional) Add RESEND_API_KEY for email sending',
   },
  });
 } catch (error) {
  console.error('Config status error:', error);
  return NextResponse.json(
   { success: false, message: error.message },
   { status: 500 }
  );
 }
}
