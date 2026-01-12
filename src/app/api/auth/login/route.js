import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'flowbuilder-secret-key-change-in-production';

export async function POST(request) {
 try {
  await connectDB();

  const { email, password } = await request.json();

  // Validate input
  if (!email || !password) {
   return NextResponse.json(
    { success: false, message: 'Please provide email and password' },
    { status: 400 }
   );
  }

  // Find user with password
  const user = await User.findOne({ email }).select('+password');

  if (!user) {
   return NextResponse.json(
    { success: false, message: 'Invalid credentials' },
    { status: 401 }
   );
  }

  // Check password
  const isMatch = await user.comparePassword(password);

  if (!isMatch) {
   return NextResponse.json(
    { success: false, message: 'Invalid credentials' },
    { status: 401 }
   );
  }

  // Generate JWT token
  const token = jwt.sign(
   { id: user._id, email: user.email },
   JWT_SECRET,
   { expiresIn: '7d' }
  );

  // Return user without password
  const userResponse = {
   _id: user._id,
   name: user.name,
   email: user.email,
   avatar: user.avatar,
   settings: user.settings,
   createdAt: user.createdAt,
  };

  return NextResponse.json({
   success: true,
   user: userResponse,
   token,
  });
 } catch (error) {
  console.error('Login error:', error);
  return NextResponse.json(
   { success: false, message: 'Server error' },
   { status: 500 }
  );
 }
}
