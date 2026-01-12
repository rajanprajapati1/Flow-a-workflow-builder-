import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import UsageLimits from '@/models/UsageLimits';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'flowbuilder-secret-key-change-in-production';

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

// GET - Get current usage and limits
export async function GET(request) {
 try {
  const user = await getUserFromToken(request);
  if (!user) {
   return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  }

  await connectDB();

  let usage = await UsageLimits.findOne({ userId: user.id });

  // Create if doesn't exist
  if (!usage) {
   usage = await UsageLimits.create({ userId: user.id });
  }

  // Reset counters if needed
  usage.resetDailyCountersIfNeeded();
  usage.resetMonthlyCountersIfNeeded();
  await usage.save();

  const limits = usage.getEffectiveLimits();
  const tierLimits = UsageLimits.getTierLimits(usage.tier);

  return NextResponse.json({
   success: true,
   usage: {
    tier: usage.tier,

    // Executions
    executionsToday: usage.executionsToday,
    executionsThisMonth: usage.executionsThisMonth,
    totalExecutions: usage.totalExecutions,

    // Execution time (in seconds)
    executionTimeToday: usage.executionTimeToday,
    executionTimeThisMonth: usage.executionTimeThisMonth,

    // AI calls
    aiCallsToday: usage.aiCallsToday,
    aiCallsThisMonth: usage.aiCallsThisMonth,
    premiumAiCallsToday: usage.premiumAiCallsToday,

    // Workflows
    workflowCount: usage.workflowCount,
   },
   limits: {
    ...limits,
    tierName: usage.tier.charAt(0).toUpperCase() + usage.tier.slice(1),
   },
   tierInfo: tierLimits,

   // Remaining
   remaining: {
    dailyExecutions: limits.maxDailyExecutions === -1 ? 'Unlimited' : Math.max(0, limits.maxDailyExecutions - usage.executionsToday),
    monthlyExecutions: limits.maxMonthlyExecutions === -1 ? 'Unlimited' : Math.max(0, limits.maxMonthlyExecutions - usage.executionsThisMonth),
    dailyExecutionTime: limits.maxExecutionTimePerDay === -1 ? 'Unlimited' : Math.max(0, limits.maxExecutionTimePerDay - usage.executionTimeToday),
    dailyAiCalls: limits.maxDailyAiCalls === -1 ? 'Unlimited' : Math.max(0, limits.maxDailyAiCalls - usage.aiCallsToday),
    workflows: limits.maxWorkflows === -1 ? 'Unlimited' : Math.max(0, limits.maxWorkflows - usage.workflowCount),
   },
  });
 } catch (error) {
  console.error('Usage API error:', error);
  return NextResponse.json({ success: false, message: error.message }, { status: 500 });
 }
}

// POST - Record usage
export async function POST(request) {
 try {
  const user = await getUserFromToken(request);
  if (!user) {
   return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  }

  await connectDB();

  const { action, duration, modelUsed, isPremiumModel } = await request.json();

  let usage = await UsageLimits.findOne({ userId: user.id });
  if (!usage) {
   usage = await UsageLimits.create({ userId: user.id });
  }

  switch (action) {
   case 'execution':
    usage.recordExecution(duration || 0);
    break;
   case 'aiCall':
    usage.recordAiCall(isPremiumModel);
    break;
   case 'workflowCreated':
    usage.workflowCount += 1;
    break;
   case 'workflowDeleted':
    usage.workflowCount = Math.max(0, usage.workflowCount - 1);
    break;
  }

  await usage.save();

  return NextResponse.json({ success: true, message: 'Usage recorded' });
 } catch (error) {
  console.error('Usage record error:', error);
  return NextResponse.json({ success: false, message: error.message }, { status: 500 });
 }
}
