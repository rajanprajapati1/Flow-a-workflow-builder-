'use client';

import {
 PlayArrow,
 Schedule,
 SmartToy,
 Email,
 Webhook,
 CallSplit,
 Timer,
 Notifications,
 Http,
 DataObject,
 Storage,
 Code,
 MarkEmailRead,
 Send,
 AccountTree,
 Loop,
 Psychology,
 Api,
} from '@mui/icons-material';

// Node configurations with icons, colors, and metadata
export const nodeConfigs = {
 trigger: {
  icon: PlayArrow,
  color: '#10b981',
  bgColor: '#ecfdf5',
  label: 'Trigger',
  description: 'Start your workflow',
  category: 'triggers'
 },
 schedule: {
  icon: Schedule,
  color: '#f43f5e',
  bgColor: '#fff1f2',
  label: 'Schedule',
  description: 'Run on schedule',
  category: 'triggers'
 },
 webhook: {
  icon: Webhook,
  color: '#f97316',
  bgColor: '#fff7ed',
  label: 'Webhook',
  description: 'Receive external data',
  category: 'triggers'
 },
 aiChat: {
  icon: SmartToy,
  color: '#8b5cf6',
  bgColor: '#f5f3ff',
  label: 'AI Chat',
  description: 'AI language model',
  category: 'ai'
 },
 condition: {
  icon: CallSplit,
  color: '#eab308',
  bgColor: '#fefce8',
  label: 'Condition',
  description: 'Branch workflow',
  category: 'logic'
 },
 delay: {
  icon: Timer,
  color: '#a855f7',
  bgColor: '#faf5ff',
  label: 'Delay',
  description: 'Wait duration',
  category: 'timing'
 },
 notification: {
  icon: Notifications,
  color: '#ec4899',
  bgColor: '#fdf2f8',
  label: 'Notification',
  description: 'Push notification',
  category: 'actions'
 },
 httpRequest: {
  icon: Http,
  color: '#06b6d4',
  bgColor: '#ecfeff',
  label: 'HTTP Request',
  description: 'API call',
  category: 'actions'
 },
 transform: {
  icon: DataObject,
  color: '#10b981',
  bgColor: '#ecfdf5',
  label: 'Transform',
  description: 'Transform data',
  category: 'logic'
 },
 database: {
  icon: Storage,
  color: '#6366f1',
  bgColor: '#eef2ff',
  label: 'Database',
  description: 'Database query',
  category: 'actions'
 },
 email: {
  icon: Email,
  color: '#3b82f6',
  bgColor: '#eff6ff',
  label: 'Send Email',
  description: 'Send SMTP email',
  category: 'actions'
 },
 code: {
  icon: Code,
  color: '#64748b',
  bgColor: '#f8fafc',
  label: 'Code',
  description: 'Custom JavaScript',
  category: 'logic'
 },
 // Gmail nodes
 gmailTrigger: {
  icon: MarkEmailRead,
  color: '#ea4335',
  bgColor: '#fef2f2',
  label: 'Gmail Trigger',
  description: 'New email trigger',
  category: 'gmail'
 },
 gmailSend: {
  icon: Send,
  color: '#ea4335',
  bgColor: '#fef2f2',
  label: 'Gmail Send',
  description: 'Send/reply email',
  category: 'gmail'
 },
 // Flow control nodes
 router: {
  icon: AccountTree,
  color: '#f59e0b',
  bgColor: '#fffbeb',
  label: 'Router',
  description: 'Route to paths',
  category: 'logic'
 },
 loop: {
  icon: Loop,
  color: '#14b8a6',
  bgColor: '#f0fdfa',
  label: 'Loop',
  description: 'Iterate over items',
  category: 'logic'
 },
 // AI nodes
 aiAgent: {
  icon: Psychology,
  color: '#7c3aed',
  bgColor: '#f5f3ff',
  label: 'AI Agent',
  description: 'Autonomous AI agent',
  category: 'ai'
 },
 // Integration nodes
 apiConnector: {
  icon: Api,
  color: '#0ea5e9',
  bgColor: '#f0f9ff',
  label: 'API Connector',
  description: 'Connect any API',
  category: 'actions'
 },
};

// Default configurations for each node type
export const defaultConfigs = {
 trigger: { triggerType: 'manual' },
 aiChat: { model: 'meta-llama/llama-4-maverick-17b-128e-instruct', prompt: '', systemPrompt: '', temperature: 0.7 },
 email: { to: '', subject: '', body: '', isHtml: false },
 webhook: { url: '', method: 'POST' },
 condition: { field: '', operator: 'equals', value: '' },
 delay: { duration: 1000, unit: 'ms' },
 notification: { title: '', body: '' },
 httpRequest: { url: '', method: 'GET', headers: {}, body: '' },
 transform: { code: 'return data;' },
 database: { operation: 'find', collection: '', query: '{}' },
 schedule: { cron: '0 0 * * *' },
 code: { language: 'javascript', code: 'return data;' },
 gmailTrigger: { triggerOn: 'newEmail', filter: '', connected: false },
 gmailSend: { action: 'send', to: '', subject: '', body: '', connected: false },
 router: { rules: [{ field: '', operator: 'equals', value: '', output: 'A' }] },
 loop: { items: '{{input}}', maxIterations: 100 },
 aiAgent: { model: 'llama-3.3-70b-versatile', goal: '', tools: [] },
 apiConnector: { baseUrl: '', endpoints: [] },
};

// Node categories for the sidebar
export const nodeCategories = [
 {
  id: 'triggers',
  name: 'Triggers',
  icon: PlayArrow,
  items: ['trigger', 'schedule', 'webhook'],
  color: '#10b981'
 },
 {
  id: 'gmail',
  name: 'Gmail',
  icon: Email,
  items: ['gmailTrigger', 'gmailSend'],
  color: '#ea4335'
 },
 {
  id: 'ai',
  name: 'AI & Agents',
  icon: Psychology,
  items: ['aiChat', 'aiAgent'],
  color: '#8b5cf6'
 },
 {
  id: 'logic',
  name: 'Logic & Flow',
  icon: CallSplit,
  items: ['condition', 'router', 'loop', 'transform', 'code'],
  color: '#eab308'
 },
 {
  id: 'timing',
  name: 'Timing',
  icon: Timer,
  items: ['delay', 'schedule'],
  color: '#a855f7'
 },
 {
  id: 'actions',
  name: 'Actions',
  icon: Send,
  items: ['email', 'notification', 'httpRequest', 'apiConnector', 'database'],
  color: '#3b82f6'
 },
];

// Trigger nodes (nodes that can start a workflow)
export const triggerNodeTypes = ['trigger', 'webhook', 'schedule', 'gmailTrigger'];

// Check if a node type is a trigger
export const isTriggerNode = (type) => triggerNodeTypes.includes(type);
