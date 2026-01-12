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

// GET all workflows for user
export async function GET(request) {
 try {
  const user = getUserFromToken(request);
  if (!user) {
   return NextResponse.json(
    { success: false, message: 'Not authenticated' },
    { status: 401 }
   );
  }

  await connectDB();

  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get('page')) || 1;
  const limit = parseInt(searchParams.get('limit')) || 20;
  const status = searchParams.get('status');
  const search = searchParams.get('search');

  const query = { userId: user.id };

  if (status) {
   query.status = status;
  }

  if (search) {
   query.$text = { $search: search };
  }

  const skip = (page - 1) * limit;

  const [workflows, total] = await Promise.all([
   Workflow.find(query)
    .select('name description nodes edges status tags executionCount successCount failureCount successRate avgDuration lastExecutedAt lastExecution createdAt updatedAt')
    .sort({ updatedAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean(),
   Workflow.countDocuments(query),
  ]);

  return NextResponse.json({
   success: true,
   workflows,
   pagination: {
    page,
    limit,
    total,
    pages: Math.ceil(total / limit),
   },
  });
 } catch (error) {
  console.error('Get workflows error:', error);
  return NextResponse.json(
   { success: false, message: 'Server error' },
   { status: 500 }
  );
 }
}

// POST create new workflow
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

  const body = await request.json();
  const { name, description, nodes, edges, viewport, trigger, tags } = body;

  if (!name) {
   return NextResponse.json(
    { success: false, message: 'Workflow name is required' },
    { status: 400 }
   );
  }

  const workflow = await Workflow.create({
   name,
   description,
   userId: user.id,
   nodes: nodes || [],
   edges: edges || [],
   viewport: viewport || { x: 0, y: 0, zoom: 1 },
   trigger,
   tags: tags || [],
  });

  return NextResponse.json({
   success: true,
   workflow,
  }, { status: 201 });
 } catch (error) {
  console.error('Create workflow error:', error);
  return NextResponse.json(
   { success: false, message: 'Server error' },
   { status: 500 }
  );
 }
}
