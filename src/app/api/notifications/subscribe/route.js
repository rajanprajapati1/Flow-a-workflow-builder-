import { NextResponse } from 'next/server';
import webPush from 'web-push';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'flowbuilder-secret-key-change-in-production';

// Configure web-push
const vapidKeys = {
 publicKey: process.env.VAPID_PUBLIC_KEY || 'BMKvhfNP7zs3qwIZwLMDi5wTxJNk-t1c-H-xHMNXUZ4LlGGr7nSP4c9U-yZQk3sZXGxiO_pMi-FZbIJQTWFl-Yo',
 privateKey: process.env.VAPID_PRIVATE_KEY || 'W-hQI9TRNk6z6G-vWTSPRwXNFlpZJB9hLNmU5L9XH9k',
};

webPush.setVapidDetails(
 'mailto:' + (process.env.VAPID_EMAIL || 'admin@flowbuilder.com'),
 vapidKeys.publicKey,
 vapidKeys.privateKey
);

// Helper to verify token
function getUserFromToken(request) {
 const authHeader = request.headers.get('authorization');
 if (!authHeader || !authHeader.startsWith('Bearer ')) {
  return null;
 }
 try {
  const token = authHeader.split(' ')[1];
  return jwt.verify(token, JWT_SECRET);
 } catch {
  return null;
 }
}

// POST subscribe to push notifications
export async function POST(request) {
 try {
  const user = getUserFromToken(request);
  if (!user) {
   return NextResponse.json(
    { success: false, message: 'Not authenticated' },
    { status: 401 }
   );
  }

  await connectDB();

  const subscription = await request.json();

  await User.findByIdAndUpdate(user.id, {
   pushSubscription: subscription,
  });

  return NextResponse.json({
   success: true,
   message: 'Push subscription saved',
  });
 } catch (error) {
  console.error('Push subscribe error:', error);
  return NextResponse.json(
   { success: false, message: 'Server error' },
   { status: 500 }
  );
 }
}

// GET VAPID public key
export async function GET() {
 return NextResponse.json({
  success: true,
  publicKey: vapidKeys.publicKey,
 });
}
