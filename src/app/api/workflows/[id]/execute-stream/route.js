// SSE Workflow Execution Stream

import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Workflow from '@/models/Workflow.js';
import UsageLimits from '@/models/UsageLimits.js';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'flowbuilder-secret-key-change-in-production';
const FREE_MODELS = ['llama-3.3-70b-versatile'];

// Helper to get nested value from object using dot notation
function getNestedValue(obj, path) {
  if (!obj || !path) return undefined;
  const parts = path.split('.');
  let current = obj;
  for (const part of parts) {
    if (current === undefined || current === null) return undefined;
    current = current[part];
  }
  return current;
}

// Variable replacement helper
function replaceVariables(text, context) {
  if (typeof text !== 'string') return text;

  return text.replace(/\{\{([^}]+)\}\}/g, (match, varPath) => {
    const path = varPath.trim();

    // Direct property lookup
    if (context[path] !== undefined && context[path] !== null) {
      const val = context[path];
      return typeof val === 'object' ? JSON.stringify(val) : String(val);
    }

    // lastOutput lookup
    if (context.lastOutput && context.lastOutput[path] !== undefined) {
      const val = context.lastOutput[path];
      return typeof val === 'object' ? JSON.stringify(val) : String(val);
    }

    // Shortcuts
    const shortcuts = { 'response': 'aiResponse', 'ai': 'aiResponse', 'agent': 'agentResponse' };
    if (shortcuts[path] && context[shortcuts[path]] !== undefined) {
      const val = context[shortcuts[path]];
      return typeof val === 'object' ? JSON.stringify(val) : String(val);
    }

    // Nested path lookup
    const nestedValue = getNestedValue(context, path);
    if (nestedValue !== undefined && nestedValue !== null) {
      return typeof nestedValue === 'object' ? JSON.stringify(nestedValue) : String(nestedValue);
    }

    console.warn(`Variable not found: {{${path}}}`);
    return `[${path} not found]`;
  });
}

// Get execution order from nodes and edges
function getExecutionOrder(nodes, edges) {
  const nodeMap = new Map(nodes.map(n => [n.id, n]));
  const inDegree = new Map(nodes.map(n => [n.id, 0]));
  const adjacency = new Map(nodes.map(n => [n.id, []]));

  edges.forEach(edge => {
    if (adjacency.has(edge.source)) {
      adjacency.get(edge.source).push(edge.target);
    }
    if (inDegree.has(edge.target)) {
      inDegree.set(edge.target, inDegree.get(edge.target) + 1);
    }
  });

  const queue = [];
  inDegree.forEach((degree, nodeId) => {
    if (degree === 0) queue.push(nodeId);
  });

  const order = [];
  while (queue.length > 0) {
    const nodeId = queue.shift();
    order.push(nodeId);
    for (const neighbor of adjacency.get(nodeId) || []) {
      inDegree.set(neighbor, inDegree.get(neighbor) - 1);
      if (inDegree.get(neighbor) === 0) {
        queue.push(neighbor);
      }
    }
  }

  return order;
}

// Node execution functions
async function executeAIChat(config, input) {
  const { model, prompt, systemPrompt, temperature } = config;
  let processedPrompt = replaceVariables(prompt || '', input);
  let processedSystem = replaceVariables(systemPrompt || '', input);

  if (!processedPrompt && !processedSystem) {
    processedPrompt = 'Summarize the following: ' + JSON.stringify(input.lastOutput || input);
  }

  const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/ai/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: [{ role: 'user', content: processedPrompt || 'Hello' }],
      model: model || 'llama-3.3-70b-versatile',
      systemPrompt: processedSystem || 'You are a helpful AI assistant.',
      temperature: temperature || 0.7,
    }),
  });

  const result = await response.json();
  if (!response.ok || !result.success) {
    throw new Error(result.message || 'AI Chat failed');
  }

  return { aiResponse: result.response, model: model || 'llama-3.3-70b-versatile' };
}

async function executeGmailSend(config, input) {
  const { to, subject, body, isHtml } = config;
  const processedTo = replaceVariables(to || '', input);
  const processedSubject = replaceVariables(subject || 'Email from Workflow', input);
  const processedBody = replaceVariables(body || '', input);
  const finalBody = processedBody || input.aiResponse || input.lastOutput?.aiResponse || 'Sent via Workflow';

  const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/gmail/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      to: processedTo,
      subject: processedSubject,
      body: finalBody,
      isHtml: isHtml || false,
      userId: config.gmailUserId,
    }),
  });

  const result = await response.json();
  if (!response.ok || !result.success) {
    throw new Error(result.message || 'Gmail send failed');
  }

  return { emailSent: true, to: processedTo, subject: processedSubject, messageId: result.messageId };
}

async function executeCondition(config, input) {
  const { field, operator, value } = config;
  const fieldShortcuts = { 'aiResponse': 'lastOutput.aiResponse', 'response': 'lastOutput.aiResponse' };
  const resolvedField = fieldShortcuts[field] || field;

  let fieldValue = resolvedField ? getNestedValue(input, resolvedField) : (input.lastOutput || input);
  const processedValue = replaceVariables(value || '', input);

  let result = false;
  const strFieldValue = String(fieldValue || '');
  const strValue = String(processedValue || '');

  switch (operator) {
    case 'equals': case 'eq': result = fieldValue == processedValue; break;
    case 'notEquals': case 'neq': result = fieldValue != processedValue; break;
    case 'contains': result = strFieldValue.toLowerCase().includes(strValue.toLowerCase()); break;
    case 'isEmpty': result = !fieldValue || strFieldValue.trim() === ''; break;
    case 'isNotEmpty': result = Boolean(fieldValue) && strFieldValue.trim() !== ''; break;
    default: result = true;
  }

  return { conditionResult: result, conditionMet: result, branch: result ? 'true' : 'false' };
}

async function executeDelay(config) {
  const { duration, unit } = config;
  let ms = duration || 1000;
  if (unit === 's') ms *= 1000;
  if (unit === 'm') ms *= 60000;
  const cappedMs = Math.min(ms, 30000);
  await new Promise(resolve => setTimeout(resolve, cappedMs));
  return { delayed: cappedMs };
}

async function executeNotification(config, input) {
  const processedTitle = replaceVariables(config.title || 'Notification', input);
  const processedBody = replaceVariables(config.body || '', input);
  return { notificationSent: true, title: processedTitle, body: processedBody };
}

async function executeNode(node, input) {
  const { type, data } = node;
  const config = data?.config || {};

  switch (type) {
    case 'trigger':
      return { triggered: true, timestamp: new Date().toISOString() };
    case 'aiChat':
      return await executeAIChat(config, input);
    case 'gmailSend':
      return await executeGmailSend(config, input);
    case 'condition':
      return await executeCondition(config, input);
    case 'delay':
      return await executeDelay(config);
    case 'notification':
      return await executeNotification(config, input);
    case 'gmailTrigger':
      return { gmailTrigger: true, message: 'Gmail trigger ready' };
    case 'webhook':
      return { webhookReady: true };
    case 'schedule':
      return { scheduled: true };
    case 'aiAgent':
      return await executeAIChat({ ...config, prompt: `Goal: ${config.goal}\nContext: ${JSON.stringify(input)}` }, input);
    default:
      return input;
  }
}

export async function GET(request, { params }) {
  const { id } = await params;

  // Set SSE headers
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const sendEvent = (event, data) => {
        controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
      };

      try {
        await connectDB();

        const workflow = await Workflow.findById(id);
        if (!workflow) {
          sendEvent('error', { message: 'Workflow not found' });
          controller.close();
          return;
        }

        // Check usage limits if workflow has a user
        if (workflow.user) {
          let usage = await UsageLimits.findOne({ userId: workflow.user });
          if (!usage) {
            usage = await UsageLimits.create({ userId: workflow.user });
          }

          const canExecute = usage.canExecute();
          if (!canExecute.allowed) {
            sendEvent('error', {
              message: canExecute.message,
              reason: canExecute.reason,
              upgradeRequired: true,
            });
            controller.close();
            return;
          }
        }

        const { nodes, edges } = workflow;
        const executionOrder = getExecutionOrder(nodes, edges);
        let data = { workflowId: id, workflowName: workflow.name };

        sendEvent('start', {
          workflowId: id,
          totalNodes: executionOrder.length,
          timestamp: new Date().toISOString()
        });

        for (let i = 0; i < executionOrder.length; i++) {
          const nodeId = executionOrder[i];
          const node = nodes.find(n => n.id === nodeId);
          if (!node) continue;

          const nodeLabel = node.data?.label || node.type;

          // Send node starting event
          sendEvent('node:start', {
            nodeId,
            nodeName: nodeLabel,
            nodeType: node.type,
            index: i + 1,
            total: executionOrder.length,
          });

          const startTime = Date.now();

          try {
            const result = await executeNode(node, data);
            data = { ...data, ...result, lastOutput: result };

            // Send node complete event
            sendEvent('node:complete', {
              nodeId,
              nodeName: nodeLabel,
              nodeType: node.type,
              output: result,
              duration: Date.now() - startTime,
              index: i + 1,
              total: executionOrder.length,
            });
          } catch (error) {
            sendEvent('node:error', {
              nodeId,
              nodeName: nodeLabel,
              nodeType: node.type,
              error: error.message,
              duration: Date.now() - startTime,
            });

            sendEvent('complete', {
              success: false,
              error: error.message,
              completedNodes: i,
              totalNodes: executionOrder.length,
            });

            controller.close();
            return;
          }
        }

        // Send workflow complete event
        sendEvent('complete', {
          success: true,
          output: data,
          completedNodes: executionOrder.length,
          totalNodes: executionOrder.length,
          timestamp: new Date().toISOString(),
        });

        controller.close();
      } catch (error) {
        sendEvent('error', { message: error.message });
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}
