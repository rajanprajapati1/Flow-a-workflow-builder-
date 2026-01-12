import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import UsageLimits from '@/models/UsageLimits';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';

const JWT_SECRET = process.env.JWT_SECRET || 'flowbuilder-secret-key-change-in-production';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@example.com';

// Get user from token
async function getUserFromToken(request) {
 const authHeader = request.headers.get('Authorization');
 if (!authHeader?.startsWith('Bearer ')) return null;

 try {
  const token = authHeader.split(' ')[1];
  const decoded = jwt.verify(token, JWT_SECRET);
  return decoded;
 } catch (e) {
  return null;
 }
}

// POST - Request upgrade
export async function POST(request) {
 try {
  const user = await getUserFromToken(request);
  if (!user) {
   return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  }

  await connectDB();

  const { reason, requestedTier, userName, userEmail } = await request.json();

  let usage = await UsageLimits.findOne({ userId: user.id });
  if (!usage) {
   usage = await UsageLimits.create({ userId: user.id });
  }

  // Add upgrade request
  usage.upgradeRequests.push({
   reason: reason || 'User requested upgrade',
   status: 'pending',
   newTier: requestedTier || 'starter',
  });

  await usage.save();

  // Try to send email notification
  try {
   const emailConfigured = process.env.SMTP_HOST && process.env.SMTP_USER;

   if (emailConfigured) {
    const transporter = nodemailer.createTransport({
     host: process.env.SMTP_HOST,
     port: parseInt(process.env.SMTP_PORT) || 587,
     secure: process.env.SMTP_SECURE === 'true',
     auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
     },
    });

    await transporter.sendMail({
     from: process.env.SMTP_FROM || process.env.SMTP_USER,
     to: ADMIN_EMAIL,
     subject: `🚀 Upgrade Request: ${userName || user.email}`,
     html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #6366f1;">New Upgrade Request</h2>
              <div style="background: #f5f3ff; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <p><strong>User:</strong> ${userName || 'N/A'}</p>
                <p><strong>Email:</strong> ${userEmail || user.email}</p>
                <p><strong>User ID:</strong> ${user.id}</p>
                <p><strong>Current Tier:</strong> ${usage.tier}</p>
                <p><strong>Requested Tier:</strong> ${requestedTier || 'starter'}</p>
                <p><strong>Reason:</strong> ${reason || 'Not provided'}</p>
              </div>
              <h3>Current Usage:</h3>
              <ul>
                <li>Executions Today: ${usage.executionsToday}</li>
                <li>Executions This Month: ${usage.executionsThisMonth}</li>
                <li>Total Executions: ${usage.totalExecutions}</li>
                <li>Workflows: ${usage.workflowCount}</li>
                <li>AI Calls Today: ${usage.aiCallsToday}</li>
              </ul>
              <p style="color: #6b7280; font-size: 12px; margin-top: 20px;">
                Sent from BentoMaker Workflow Automation
              </p>
            </div>
          `,
    });
   } else {
    console.log('Email not configured. Upgrade request logged:', {
     userId: user.id,
     email: userEmail || user.email,
     requestedTier,
     reason,
    });
   }
  } catch (emailError) {
   console.error('Failed to send upgrade email:', emailError.message);
   // Don't fail the request if email fails
  }

  return NextResponse.json({
   success: true,
   message: 'Upgrade request submitted successfully! We will review your request and get back to you soon.',
  });
 } catch (error) {
  console.error('Upgrade request error:', error);
  return NextResponse.json({ success: false, message: error.message }, { status: 500 });
 }
}

// GET - Get upgrade request status
export async function GET(request) {
 try {
  const user = await getUserFromToken(request);
  if (!user) {
   return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  }

  await connectDB();

  const usage = await UsageLimits.findOne({ userId: user.id });
  if (!usage) {
   return NextResponse.json({ success: true, requests: [] });
  }

  return NextResponse.json({
   success: true,
   requests: usage.upgradeRequests.slice(-10).reverse(), // Last 10 requests
   currentTier: usage.tier,
  });
 } catch (error) {
  console.error('Get upgrade status error:', error);
  return NextResponse.json({ success: false, message: error.message }, { status: 500 });
 }
}
