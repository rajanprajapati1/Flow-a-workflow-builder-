import { NextResponse } from 'next/server';
import webPush from 'web-push';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';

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

// POST send push notification
export async function POST(request) {
 try {
  const { userId, title, body, icon, url, data } = await request.json();

  if (!userId || !title || !body) {
   return NextResponse.json(
    { success: false, message: 'userId, title, and body are required' },
    { status: 400 }
   );
  }

  await connectDB();

  const user = await User.findById(userId);

  if (!user || !user.pushSubscription) {
   return NextResponse.json(
    { success: false, message: 'User not found or not subscribed to push notifications' },
    { status: 404 }
   );
  }

  const payload = JSON.stringify({
   title,
   body,
   icon: icon || '/icon-192x192.png',
   url: url || '/',
   data,
   timestamp: Date.now(),
  });

  await webPush.sendNotification(user.pushSubscription, payload);

  return NextResponse.json({
   success: true,
   message: 'Push notification sent',
  });
 } catch (error) {
  console.error('Push send error:', error);

  // Handle expired subscriptions
  if (error.statusCode === 410) {
   await User.findByIdAndUpdate(request.userId, {
    pushSubscription: null,
   });
  }

  return NextResponse.json(
   { success: false, message: error.message || 'Failed to send notification' },
   { status: 500 }
  );
 }
}
