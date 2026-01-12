import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import mongoose from 'mongoose';

// Gmail OAuth callback handler - Use same URL pattern as auth route
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const BASE_URL = process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
const REDIRECT_URI = `${BASE_URL}/api/gmail/callback`;

// Gmail Connection Schema
const gmailConnectionSchema = new mongoose.Schema({
 userId: { type: String, required: true, unique: true },
 email: String,
 name: String,
 picture: String,
 accessToken: String,
 refreshToken: String,
 expiresAt: Date,
 scope: String,
 connectedAt: Date,
 updatedAt: Date,
});

const GmailConnection = mongoose.models.GmailConnection || mongoose.model('GmailConnection', gmailConnectionSchema);

export async function GET(request) {
 try {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const error = searchParams.get('error');

  // Handle OAuth error
  if (error) {
   return NextResponse.redirect(
    new URL(`/editor?gmail_error=${encodeURIComponent(error)}`, request.url)
   );
  }

  if (!code || !state) {
   return NextResponse.redirect(
    new URL('/editor?gmail_error=missing_params', request.url)
   );
  }

  // Decode state
  let stateData;
  try {
   stateData = JSON.parse(Buffer.from(state, 'base64').toString());
  } catch (e) {
   return NextResponse.redirect(
    new URL('/editor?gmail_error=invalid_state', request.url)
   );
  }

  const { userId, nodeId, workflowId } = stateData;

  // Exchange code for tokens
  const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
   method: 'POST',
   headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
   body: new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    client_secret: GOOGLE_CLIENT_SECRET,
    code,
    grant_type: 'authorization_code',
    redirect_uri: REDIRECT_URI,
   }),
  });

  if (!tokenResponse.ok) {
   const errorData = await tokenResponse.json();
   console.error('Token exchange error:', errorData);
   return NextResponse.redirect(
    new URL(`/editor?gmail_error=token_exchange_failed`, request.url)
   );
  }

  const tokens = await tokenResponse.json();

  // Get user info from Google
  const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
   headers: { Authorization: `Bearer ${tokens.access_token}` },
  });

  let googleUser = null;
  if (userInfoResponse.ok) {
   googleUser = await userInfoResponse.json();
  }

  // Store tokens with mongoose
  await connectDB();

  await GmailConnection.findOneAndUpdate(
   { userId },
   {
    userId,
    email: googleUser?.email,
    name: googleUser?.name,
    picture: googleUser?.picture,
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token,
    expiresAt: new Date(Date.now() + tokens.expires_in * 1000),
    scope: tokens.scope,
    connectedAt: new Date(),
    updatedAt: new Date(),
   },
   { upsert: true, new: true }
  );

  // Update the workflow node if provided
  if (workflowId && nodeId) {
   const Workflow = mongoose.models.Workflow || mongoose.model('Workflow', new mongoose.Schema({}, { strict: false }));
   await Workflow.updateOne(
    { _id: workflowId, 'nodes.id': nodeId },
    {
     $set: {
      'nodes.$.data.config.connected': true,
      'nodes.$.data.config.gmailEmail': googleUser?.email,
      'nodes.$.data.config.gmailUserId': userId,
     },
    }
   );
  }

  // Redirect back to editor with success
  const successUrl = new URL('/editor', request.url);
  if (workflowId) successUrl.searchParams.set('id', workflowId);
  successUrl.searchParams.set('gmail_connected', 'true');
  successUrl.searchParams.set('gmail_email', googleUser?.email || '');

  return NextResponse.redirect(successUrl);
 } catch (error) {
  console.error('Gmail callback error:', error);
  return NextResponse.redirect(
   new URL(`/editor?gmail_error=${encodeURIComponent(error.message)}`, request.url)
  );
 }
}
