import mongoose from 'mongoose';

const UsageLimitsSchema = new mongoose.Schema({
 userId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'User',
  required: true,
  unique: true,
 },

 // Subscription tier
 tier: {
  type: String,
  enum: ['free', 'starter', 'pro', 'enterprise'],
  default: 'free',
 },

 // Execution limits
 executionsToday: { type: Number, default: 0 },
 executionsThisMonth: { type: Number, default: 0 },
 totalExecutions: { type: Number, default: 0 },
 lastExecutionReset: { type: Date, default: Date.now },
 monthlyExecutionReset: { type: Date, default: Date.now },

 // Execution time tracking (in seconds)
 executionTimeToday: { type: Number, default: 0 },
 executionTimeThisMonth: { type: Number, default: 0 },
 totalExecutionTime: { type: Number, default: 0 },

 // AI model usage
 aiCallsToday: { type: Number, default: 0 },
 aiCallsThisMonth: { type: Number, default: 0 },
 premiumAiCallsToday: { type: Number, default: 0 },

 // Workflow limits
 workflowCount: { type: Number, default: 0 },

 // Custom limits (can be modified by admin)
 customLimits: {
  maxDailyExecutions: { type: Number, default: null },
  maxMonthlyExecutions: { type: Number, default: null },
  maxWorkflows: { type: Number, default: null },
  maxDailyAiCalls: { type: Number, default: null },
  maxExecutionTimePerDay: { type: Number, default: null }, // in seconds
 },

 // Upgrade request tracking
 upgradeRequests: [{
  requestedAt: { type: Date, default: Date.now },
  reason: String,
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  processedAt: Date,
  newTier: String,
 }],

 createdAt: { type: Date, default: Date.now },
 updatedAt: { type: Date, default: Date.now },
});

// Tier limits configuration
UsageLimitsSchema.statics.getTierLimits = function (tier) {
 const limits = {
  free: {
   maxDailyExecutions: 10,
   maxMonthlyExecutions: 100,
   maxWorkflows: 3,
   maxDailyAiCalls: 20,
   maxPremiumAiCalls: 0, // Free tier can only use free models
   maxExecutionTimePerDay: 300, // 5 minutes per day
   allowedModels: ['llama-3.3-70b-versatile'], // Only free models
  },
  starter: {
   maxDailyExecutions: 50,
   maxMonthlyExecutions: 500,
   maxWorkflows: 10,
   maxDailyAiCalls: 100,
   maxPremiumAiCalls: 20,
   maxExecutionTimePerDay: 1800, // 30 minutes per day
   allowedModels: ['llama-3.3-70b-versatile', 'mixtral-8x7b-32768'],
  },
  pro: {
   maxDailyExecutions: 500,
   maxMonthlyExecutions: 5000,
   maxWorkflows: 50,
   maxDailyAiCalls: 1000,
   maxPremiumAiCalls: 200,
   maxExecutionTimePerDay: 7200, // 2 hours per day
   allowedModels: ['all'],
  },
  enterprise: {
   maxDailyExecutions: -1, // Unlimited
   maxMonthlyExecutions: -1,
   maxWorkflows: -1,
   maxDailyAiCalls: -1,
   maxPremiumAiCalls: -1,
   maxExecutionTimePerDay: -1,
   allowedModels: ['all'],
  },
 };
 return limits[tier] || limits.free;
};

// Get effective limits (custom or tier-based)
UsageLimitsSchema.methods.getEffectiveLimits = function () {
 const tierLimits = this.constructor.getTierLimits(this.tier);
 return {
  maxDailyExecutions: this.customLimits.maxDailyExecutions ?? tierLimits.maxDailyExecutions,
  maxMonthlyExecutions: this.customLimits.maxMonthlyExecutions ?? tierLimits.maxMonthlyExecutions,
  maxWorkflows: this.customLimits.maxWorkflows ?? tierLimits.maxWorkflows,
  maxDailyAiCalls: this.customLimits.maxDailyAiCalls ?? tierLimits.maxDailyAiCalls,
  maxExecutionTimePerDay: this.customLimits.maxExecutionTimePerDay ?? tierLimits.maxExecutionTimePerDay,
  maxPremiumAiCalls: tierLimits.maxPremiumAiCalls,
  allowedModels: tierLimits.allowedModels,
 };
};

// Check if user can execute
UsageLimitsSchema.methods.canExecute = function () {
 this.resetDailyCountersIfNeeded();
 this.resetMonthlyCountersIfNeeded();

 const limits = this.getEffectiveLimits();

 if (limits.maxDailyExecutions !== -1 && this.executionsToday >= limits.maxDailyExecutions) {
  return { allowed: false, reason: 'daily_execution_limit', message: 'Daily execution limit reached' };
 }

 if (limits.maxMonthlyExecutions !== -1 && this.executionsThisMonth >= limits.maxMonthlyExecutions) {
  return { allowed: false, reason: 'monthly_execution_limit', message: 'Monthly execution limit reached' };
 }

 if (limits.maxExecutionTimePerDay !== -1 && this.executionTimeToday >= limits.maxExecutionTimePerDay) {
  return { allowed: false, reason: 'execution_time_limit', message: 'Daily execution time limit reached' };
 }

 return { allowed: true };
};

// Check if model is allowed
UsageLimitsSchema.methods.canUseModel = function (model) {
 const limits = this.getEffectiveLimits();

 if (limits.allowedModels.includes('all')) return { allowed: true };

 const freeModels = ['llama-3.3-70b-versatile'];
 const isPremiumModel = !freeModels.includes(model);

 if (isPremiumModel) {
  if (limits.maxPremiumAiCalls !== -1 && this.premiumAiCallsToday >= limits.maxPremiumAiCalls) {
   return { allowed: false, reason: 'premium_model_limit', message: 'Premium AI model limit reached. Upgrade for more.' };
  }
 }

 if (limits.maxDailyAiCalls !== -1 && this.aiCallsToday >= limits.maxDailyAiCalls) {
  return { allowed: false, reason: 'ai_call_limit', message: 'Daily AI call limit reached' };
 }

 return { allowed: true, isPremium: isPremiumModel };
};

// Reset daily counters
UsageLimitsSchema.methods.resetDailyCountersIfNeeded = function () {
 const now = new Date();
 const lastReset = new Date(this.lastExecutionReset);

 if (now.toDateString() !== lastReset.toDateString()) {
  this.executionsToday = 0;
  this.executionTimeToday = 0;
  this.aiCallsToday = 0;
  this.premiumAiCallsToday = 0;
  this.lastExecutionReset = now;
 }
};

// Reset monthly counters
UsageLimitsSchema.methods.resetMonthlyCountersIfNeeded = function () {
 const now = new Date();
 const lastReset = new Date(this.monthlyExecutionReset);

 if (now.getMonth() !== lastReset.getMonth() || now.getFullYear() !== lastReset.getFullYear()) {
  this.executionsThisMonth = 0;
  this.executionTimeThisMonth = 0;
  this.aiCallsThisMonth = 0;
  this.monthlyExecutionReset = now;
 }
};

// Record execution
UsageLimitsSchema.methods.recordExecution = function (durationSeconds) {
 this.resetDailyCountersIfNeeded();
 this.resetMonthlyCountersIfNeeded();

 this.executionsToday += 1;
 this.executionsThisMonth += 1;
 this.totalExecutions += 1;
 this.executionTimeToday += durationSeconds;
 this.executionTimeThisMonth += durationSeconds;
 this.totalExecutionTime += durationSeconds;
 this.updatedAt = new Date();
};

// Record AI call
UsageLimitsSchema.methods.recordAiCall = function (isPremium = false) {
 this.resetDailyCountersIfNeeded();

 this.aiCallsToday += 1;
 this.aiCallsThisMonth += 1;
 if (isPremium) {
  this.premiumAiCallsToday += 1;
 }
 this.updatedAt = new Date();
};

export default mongoose.models.UsageLimits || mongoose.model('UsageLimits', UsageLimitsSchema);
