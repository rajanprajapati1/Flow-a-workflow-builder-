import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'flowbuilder-secret-key-change-in-production';

export async function GET(request) {
 try {
  const authHeader = request.headers.get('authorization');

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
   return NextResponse.json(
    { success: false, message: 'Not authenticated' },
    { status: 401 }
   );
  }

  const token = authHeader.split(' ')[1];

  try {
   const decoded = jwt.verify(token, JWT_SECRET);

   await connectDB();

   const user = await User.findById(decoded.id).select('-password');

   if (!user) {
    return NextResponse.json(
     { success: false, message: 'User not found' },
     { status: 404 }
    );
   }

   return NextResponse.json({
    success: true,
    user,
   });
  } catch (jwtError) {
   return NextResponse.json(
    { success: false, message: 'Invalid token' },
    { status: 401 }
   );
  }
 } catch (error) {
  console.error('Get user error:', error);
  return NextResponse.json(
   { success: false, message: 'Server error' },
   { status: 500 }
  );
 }
}
