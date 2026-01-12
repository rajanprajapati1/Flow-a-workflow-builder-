import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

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

// Get or create the model
const GmailConnection = mongoose.models.GmailConnection || mongoose.model('GmailConnection', gmailConnectionSchema);

// Check Gmail connection status for a user
export async function GET(request) {
 try {
  // Verify auth token
  const authHeader = request.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
   return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  }

  const token = authHeader.split(' ')[1];
  let decoded;
  try {
   decoded = jwt.verify(token, process.env.JWT_SECRET || 'flowbuilder-secret-key-change-in-production');
  } catch (e) {
   return NextResponse.json({ success: false, message: 'Invalid token' }, { status: 401 });
  }

  const userId = decoded.id;

  await connectDB();

  // Find Gmail connection
  const connection = await GmailConnection.findOne({ userId });

  if (!connection) {
   return NextResponse.json({
    success: true,
    connected: false,
    message: 'No Gmail account connected'
   });
  }

  // Check if token is expired
  const isExpired = new Date(connection.expiresAt) < new Date();

  return NextResponse.json({
   success: true,
   connected: !isExpired,
   email: connection.email,
   name: connection.name,
   picture: connection.picture,
   connectedAt: connection.connectedAt,
   expired: isExpired,
   message: isExpired ? 'Gmail connection expired, please reconnect' : 'Gmail connected'
  });
 } catch (error) {
  console.error('Gmail status error:', error);
  return NextResponse.json(
   { success: false, message: error.message },
   { status: 500 }
  );
 }
}

// Disconnect Gmail account
export async function DELETE(request) {
 try {
  const authHeader = request.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
   return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  }

  const token = authHeader.split(' ')[1];
  let decoded;
  try {
   decoded = jwt.verify(token, process.env.JWT_SECRET || 'flowbuilder-secret-key-change-in-production');
  } catch (e) {
   return NextResponse.json({ success: false, message: 'Invalid token' }, { status: 401 });
  }

  const userId = decoded.id;

  await connectDB();

  // Remove Gmail connection
  await GmailConnection.deleteOne({ userId });

  return NextResponse.json({
   success: true,
   message: 'Gmail account disconnected'
  });
 } catch (error) {
  console.error('Gmail disconnect error:', error);
  return NextResponse.json(
   { success: false, message: error.message },
   { status: 500 }
  );
 }
}
