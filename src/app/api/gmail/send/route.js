import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';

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

// Refresh access token if expired
async function refreshAccessToken(connection) {
 const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
 const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;

 const response = await fetch('https://oauth2.googleapis.com/token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({
   client_id: GOOGLE_CLIENT_ID,
   client_secret: GOOGLE_CLIENT_SECRET,
   refresh_token: connection.refreshToken,
   grant_type: 'refresh_token',
  }),
 });

 if (!response.ok) {
  throw new Error('Failed to refresh access token');
 }

 const tokens = await response.json();

 // Update stored tokens
 await GmailConnection.updateOne(
  { userId: connection.userId },
  {
   accessToken: tokens.access_token,
   expiresAt: new Date(Date.now() + tokens.expires_in * 1000),
   updatedAt: new Date(),
  }
 );

 return tokens.access_token;
}

// Send email via Gmail API
export async function POST(request) {
 try {
  const { to, subject, body, isHtml = false, userId: bodyUserId } = await request.json();

  // Get userId either from JWT token or from request body (for workflow execution)
  let userId = bodyUserId;

  if (!userId) {
   const authHeader = request.headers.get('authorization');
   if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
     const decoded = jwt.verify(token, process.env.JWT_SECRET || 'flowbuilder-secret-key-change-in-production');
     userId = decoded.id;
    } catch (e) {
     // Token invalid, but we might have userId from body
    }
   }
  }

  if (!userId) {
   return NextResponse.json({ success: false, message: 'Unauthorized - no user ID' }, { status: 401 });
  }

  if (!to || !subject || !body) {
   return NextResponse.json(
    { success: false, message: 'Missing required fields: to, subject, body' },
    { status: 400 }
   );
  }

  await connectDB();

  // Get Gmail connection
  const connection = await GmailConnection.findOne({ userId });
  if (!connection) {
   return NextResponse.json(
    { success: false, message: 'Gmail not connected. Please connect your Gmail account first.' },
    { status: 400 }
   );
  }

  // Check if token is expired and refresh if needed
  let accessToken = connection.accessToken;
  if (new Date(connection.expiresAt) < new Date()) {
   console.log('Refreshing expired Gmail token...');
   accessToken = await refreshAccessToken(connection);
  }

  // Create email in RFC 2822 format
  const emailLines = [
   `To: ${to}`,
   `Subject: ${subject}`,
   `Content-Type: ${isHtml ? 'text/html' : 'text/plain'}; charset=utf-8`,
   '',
   body,
  ];
  const email = emailLines.join('\r\n');
  const encodedEmail = Buffer.from(email).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

  // Send via Gmail API
  const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
   method: 'POST',
   headers: {
    'Authorization': `Bearer ${accessToken}`,
    'Content-Type': 'application/json',
   },
   body: JSON.stringify({ raw: encodedEmail }),
  });

  if (!response.ok) {
   const errorData = await response.json();
   console.error('Gmail send error:', errorData);
   return NextResponse.json(
    { success: false, message: errorData.error?.message || 'Failed to send email' },
    { status: response.status }
   );
  }

  const result = await response.json();

  return NextResponse.json({
   success: true,
   messageId: result.id,
   threadId: result.threadId,
   message: `Email sent successfully to ${to}`,
  });
 } catch (error) {
  console.error('Gmail send error:', error);
  return NextResponse.json(
   { success: false, message: error.message },
   { status: 500 }
  );
 }
}
