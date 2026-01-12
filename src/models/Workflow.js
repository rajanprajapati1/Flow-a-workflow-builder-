import mongoose from 'mongoose';

const NodeDataSchema = new mongoose.Schema({
 label: String,
 type: String,
 config: mongoose.Schema.Types.Mixed,
 inputs: [String],
 outputs: [String],
 lastOutput: mongoose.Schema.Types.Mixed,
}, { _id: false });

const WorkflowNodeSchema = new mongoose.Schema({
 id: { type: String, required: true },
 type: { type: String, required: true },
 position: {
  x: { type: Number, required: true },
  y: { type: Number, required: true },
 },
 data: NodeDataSchema,
 width: Number,
 height: Number,
 selected: Boolean,
 dragging: Boolean,
}, { _id: false });

const WorkflowEdgeSchema = new mongoose.Schema({
 id: { type: String, required: true },
 source: { type: String, required: true },
 target: { type: String, required: true },
 sourceHandle: String,
 targetHandle: String,
 type: String,
 animated: Boolean,
 style: mongoose.Schema.Types.Mixed,
}, { _id: false });

const ExecutionLogSchema = new mongoose.Schema({
 executionId: { type: String, default: () => new mongoose.Types.ObjectId().toString() },
 nodeId: String,
 nodeName: String,
 status: {
  type: String,
  enum: ['pending', 'running', 'success', 'error', 'skipped'],
 },
 input: mongoose.Schema.Types.Mixed,
 output: mongoose.Schema.Types.Mixed,
 error: String,
 startTime: Date,
 endTime: Date,
 duration: Number,
}, { _id: false });

const ExecutionSummarySchema = new mongoose.Schema({
 executionId: { type: String, required: true },
 startedAt: { type: Date, required: true },
 completedAt: Date,
 status: {
  type: String,
  enum: ['running', 'success', 'error', 'cancelled'],
  default: 'running',
 },
 duration: Number, // in milliseconds
 nodesExecuted: { type: Number, default: 0 },
 nodesSucceeded: { type: Number, default: 0 },
 nodesFailed: { type: Number, default: 0 },
 triggeredBy: {
  type: String,
  enum: ['manual', 'schedule', 'webhook', 'api'],
  default: 'manual',
 },
 logs: [ExecutionLogSchema],
}, { _id: false });

const WorkflowSchema = new mongoose.Schema({
 name: {
  type: String,
  required: [true, 'Workflow name is required'],
  trim: true,
  maxlength: [200, 'Name cannot be more than 200 characters'],
 },
 description: {
  type: String,
  trim: true,
  maxlength: [1000, 'Description cannot be more than 1000 characters'],
 },
 userId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'User',
  required: true,
  index: true,
 },
 nodes: [WorkflowNodeSchema],
 edges: [WorkflowEdgeSchema],
 status: {
  type: String,
  enum: ['draft', 'active', 'paused', 'error'],
  default: 'draft',
 },
 trigger: {
  type: { type: String },
  config: mongoose.Schema.Types.Mixed,
 },

 // Execution Analytics
 lastExecutedAt: Date,
 executionCount: { type: Number, default: 0 },
 successCount: { type: Number, default: 0 },
 failureCount: { type: Number, default: 0 },
 totalDuration: { type: Number, default: 0 }, // Total execution time in ms
 avgDuration: { type: Number, default: 0 }, // Average execution time in ms
 successRate: { type: Number, default: 0 }, // Percentage

 // Execution History (last 50 executions)
 executions: {
  type: [ExecutionSummarySchema],
  default: [],
 },

 // Last execution result for quick access
 lastExecution: {
  status: String,
  duration: Number,
  completedAt: Date,
  error: String,
 },

 // Metadata
 tags: [String],
 isPublic: { type: Boolean, default: false },
 isFavorite: { type: Boolean, default: false },

 viewport: {
  x: { type: Number, default: 0 },
  y: { type: Number, default: 0 },
  zoom: { type: Number, default: 1 },
 },

 createdAt: {
  type: Date,
  default: Date.now,
 },
 updatedAt: {
  type: Date,
  default: Date.now,
 },
});

// Indexes for performance
WorkflowSchema.index({ userId: 1, createdAt: -1 });
WorkflowSchema.index({ userId: 1, status: 1 });
WorkflowSchema.index({ userId: 1, isFavorite: 1 });
WorkflowSchema.index({ tags: 1 });
WorkflowSchema.index({ name: 'text', description: 'text' });

// Update timestamp on save
WorkflowSchema.pre('save', function () {
 this.updatedAt = Date.now();
});

// Method to record execution
WorkflowSchema.methods.recordExecution = function (executionData) {
 const { status, duration, logs = [], triggeredBy = 'manual' } = executionData;

 // Create execution summary
 const executionSummary = {
  executionId: new mongoose.Types.ObjectId().toString(),
  startedAt: new Date(Date.now() - duration),
  completedAt: new Date(),
  status,
  duration,
  nodesExecuted: logs.length,
  nodesSucceeded: logs.filter(l => l.status === 'success').length,
  nodesFailed: logs.filter(l => l.status === 'error').length,
  triggeredBy,
  logs,
 };

 // Update counters
 this.executionCount += 1;
 this.lastExecutedAt = new Date();

 if (status === 'success') {
  this.successCount += 1;
 } else if (status === 'error') {
  this.failureCount += 1;
 }

 // Update duration stats
 this.totalDuration += duration;
 this.avgDuration = Math.round(this.totalDuration / this.executionCount);

 // Calculate success rate
 if (this.executionCount > 0) {
  this.successRate = Math.round((this.successCount / this.executionCount) * 1000) / 10;
 }

 // Store last execution
 this.lastExecution = {
  status,
  duration,
  completedAt: new Date(),
  error: executionData.error || null,
 };

 // Add to executions history (keep last 50)
 this.executions.unshift(executionSummary);
 if (this.executions.length > 50) {
  this.executions = this.executions.slice(0, 50);
 }

 return this;
};

// Virtual for determining if workflow is currently running
WorkflowSchema.virtual('isRunning').get(function () {
 if (!this.executions || this.executions.length === 0) return false;
 const lastExec = this.executions[0];
 return lastExec && lastExec.status === 'running';
});

// Ensure virtuals are included in JSON output
WorkflowSchema.set('toJSON', { virtuals: true });
WorkflowSchema.set('toObject', { virtuals: true });

export default mongoose.models.Workflow || mongoose.model('Workflow', WorkflowSchema);
