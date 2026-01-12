import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'flowbuilder-secret-key-change-in-production';

export async function POST(request) {
 try {
  await connectDB();

  const { name, email, password } = await request.json();

  // Validate input
  if (!name || !email || !password) {
   return NextResponse.json(
    { success: false, message: 'Please provide name, email, and password' },
    { status: 400 }
   );
  }

  if (password.length < 6) {
   return NextResponse.json(
    { success: false, message: 'Password must be at least 6 characters' },
    { status: 400 }
   );
  }

  // Check if user exists
  const existingUser = await User.findOne({ email });

  if (existingUser) {
   return NextResponse.json(
    { success: false, message: 'Email already registered' },
    { status: 400 }
   );
  }

  // Create user
  const user = await User.create({
   name,
   email,
   password,
  });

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
  }, { status: 201 });
 } catch (error) {
  console.error('Register error:', error);
  return NextResponse.json(
   { success: false, message: 'Server error' },
   { status: 500 }
  );
 }
}
