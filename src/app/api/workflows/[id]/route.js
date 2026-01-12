import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Workflow from '@/models/Workflow';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'flowbuilder-secret-key-change-in-production';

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

// GET single workflow
export async function GET(request, { params }) {
 try {
  const user = getUserFromToken(request);
  if (!user) {
   return NextResponse.json(
    { success: false, message: 'Not authenticated' },
    { status: 401 }
   );
  }

  await connectDB();

  const { id } = await params;
  const workflow = await Workflow.findOne({
   _id: id,
   userId: user.id,
  });

  if (!workflow) {
   return NextResponse.json(
    { success: false, message: 'Workflow not found' },
    { status: 404 }
   );
  }

  return NextResponse.json({
   success: true,
   workflow,
  });
 } catch (error) {
  console.error('Get workflow error:', error);
  return NextResponse.json(
   { success: false, message: 'Server error' },
   { status: 500 }
  );
 }
}

// PUT update workflow
export async function PUT(request, { params }) {
 try {
  const user = getUserFromToken(request);
  if (!user) {
   return NextResponse.json(
    { success: false, message: 'Not authenticated' },
    { status: 401 }
   );
  }

  await connectDB();

  const { id } = await params;
  const body = await request.json();

  const workflow = await Workflow.findOneAndUpdate(
   { _id: id, userId: user.id },
   { $set: body },
   { new: true, runValidators: true }
  );

  if (!workflow) {
   return NextResponse.json(
    { success: false, message: 'Workflow not found' },
    { status: 404 }
   );
  }

  return NextResponse.json({
   success: true,
   workflow,
  });
 } catch (error) {
  console.error('Update workflow error:', error);
  return NextResponse.json(
   { success: false, message: 'Server error' },
   { status: 500 }
  );
 }
}

// DELETE workflow
export async function DELETE(request, { params }) {
 try {
  const user = getUserFromToken(request);
  if (!user) {
   return NextResponse.json(
    { success: false, message: 'Not authenticated' },
    { status: 401 }
   );
  }

  await connectDB();

  const { id } = await params;
  const workflow = await Workflow.findOneAndDelete({
   _id: id,
   userId: user.id,
  });

  if (!workflow) {
   return NextResponse.json(
    { success: false, message: 'Workflow not found' },
    { status: 404 }
   );
  }

  return NextResponse.json({
   success: true,
   message: 'Workflow deleted successfully',
  });
 } catch (error) {
  console.error('Delete workflow error:', error);
  return NextResponse.json(
   { success: false, message: 'Server error' },
   { status: 500 }
  );
 }
}
