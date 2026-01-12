import { NextResponse } from 'next/server';

// Gmail OAuth Configuration
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const BASE_URL = process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
const REDIRECT_URI = `${BASE_URL}/api/gmail/callback`;

const SCOPES = [
 'https://www.googleapis.com/auth/gmail.readonly',
 'https://www.googleapis.com/auth/gmail.send',
 'https://www.googleapis.com/auth/gmail.modify',
 'https://www.googleapis.com/auth/userinfo.email',
 'https://www.googleapis.com/auth/userinfo.profile',
];

// GET - Generate OAuth URL for Gmail login
export async function GET(request) {
 try {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');
  const nodeId = searchParams.get('nodeId');
  const workflowId = searchParams.get('workflowId');
  const checkConfig = searchParams.get('checkConfig');

  // Check configuration status
  if (checkConfig === 'true') {
   const configStatus = {
    googleClientId: !!GOOGLE_CLIENT_ID,
    googleClientSecret: !!GOOGLE_CLIENT_SECRET,
    redirectUri: REDIRECT_URI,
    ready: !!GOOGLE_CLIENT_ID && !!GOOGLE_CLIENT_SECRET,
   };

   return NextResponse.json({
    success: true,
    config: configStatus,
    message: configStatus.ready
     ? 'Gmail OAuth is configured and ready'
     : 'Gmail OAuth is not fully configured. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to your .env file.',
    setupGuide: !configStatus.ready ? {
     step1: 'Go to https://console.cloud.google.com/apis/credentials',
     step2: 'Create a new OAuth 2.0 Client ID',
     step3: `Set the authorized redirect URI to: ${REDIRECT_URI}`,
     step4: 'Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to your .env file',
     requiredScopes: SCOPES,
    } : null,
   });
  }

  // Check if Google OAuth is configured
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
   return NextResponse.json({
    success: false,
    message: 'Gmail OAuth not configured. Please add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to your .env file.',
    setupGuide: {
     step1: 'Go to https://console.cloud.google.com/apis/credentials',
     step2: 'Create a new project or select an existing one',
     step3: 'Enable the Gmail API at https://console.cloud.google.com/apis/library/gmail.googleapis.com',
     step4: 'Create OAuth 2.0 credentials (Web application type)',
     step5: `Add "${REDIRECT_URI}" as an authorized redirect URI`,
     step6: 'Copy the Client ID and Client Secret to your .env file as GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET',
    },
   }, { status: 503 });
  }

  // Create state parameter with user context
  const state = Buffer.from(JSON.stringify({
   userId,
   nodeId,
   workflowId,
   timestamp: Date.now()
  })).toString('base64');

  // Build OAuth URL
  const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authUrl.searchParams.set('client_id', GOOGLE_CLIENT_ID);
  authUrl.searchParams.set('redirect_uri', REDIRECT_URI);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', SCOPES.join(' '));
  authUrl.searchParams.set('access_type', 'offline');
  authUrl.searchParams.set('prompt', 'consent');
  authUrl.searchParams.set('state', state);

  return NextResponse.json({
   success: true,
   authUrl: authUrl.toString(),
   message: 'Redirect user to this URL to authorize Gmail access'
  });
 } catch (error) {
  console.error('Gmail auth URL error:', error);
  return NextResponse.json(
   { success: false, message: error.message },
   { status: 500 }
  );
 }
}
