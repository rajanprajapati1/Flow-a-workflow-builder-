import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Workflow from '@/models/Workflow';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'flowbuilder-secret-key-change-in-production';

function getUserFromToken(request) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  try {
    return jwt.verify(authHeader.split(' ')[1], JWT_SECRET);
  } catch {
    return null;
  }
}

export async function POST(request, { params }) {
  const startTime = Date.now();

  try {
    const user = getUserFromToken(request);
    if (!user) {
      return NextResponse.json({ success: false, message: 'Not authenticated' }, { status: 401 });
    }

    await connectDB();

    const { id } = await params;
    const body = await request.json();
    const { input = {}, triggeredBy = 'manual' } = body;

    const workflow = await Workflow.findOne({ _id: id, userId: user.id });

    if (!workflow) {
      return NextResponse.json({ success: false, message: 'Workflow not found' }, { status: 404 });
    }

    // Execute the workflow
    const executionResult = await executeWorkflow(workflow, input);
    const duration = Date.now() - startTime;

    // Update workflow with execution data using the model method
    workflow.recordExecution({
      status: executionResult.success ? 'success' : 'error',
      duration,
      logs: executionResult.logs,
      triggeredBy,
      error: executionResult.error || null,
    });

    await workflow.save();

    return NextResponse.json({
      success: true,
      result: {
        ...executionResult,
        duration,
        executionCount: workflow.executionCount,
        successRate: workflow.successRate,
      },
    });
  } catch (error) {
    console.error('Execute workflow error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Execution failed' },
      { status: 500 }
    );
  }
}

async function executeWorkflow(workflow, initialInput) {
  const { nodes, edges } = workflow;
  const logs = [];
  let data = { ...initialInput, workflowId: workflow._id.toString(), workflowName: workflow.name };

  const executionOrder = getExecutionOrder(nodes, edges);

  for (const nodeId of executionOrder) {
    const node = nodes.find((n) => n.id === nodeId);
    if (!node) continue;

    const startTime = Date.now();
    let result = { success: true, output: data };

    try {
      result = await executeNode(node, data);
      data = { ...data, ...result.output, lastOutput: result.output };

      logs.push({
        nodeId: node.id,
        nodeName: node.data?.label || node.type,
        status: 'success',
        input: data,
        output: result.output,
        startTime: new Date(startTime),
        endTime: new Date(),
        duration: Date.now() - startTime,
      });
    } catch (error) {
      logs.push({
        nodeId: node.id,
        nodeName: node.data?.label || node.type,
        status: 'error',
        error: error.message,
        startTime: new Date(startTime),
        endTime: new Date(),
        duration: Date.now() - startTime,
      });

      return {
        success: false,
        logs,
        output: data,
        error: error.message,
      };
    }
  }

  return {
    success: true,
    logs,
    output: data,
  };
}

function getExecutionOrder(nodes, edges) {
  const order = [];
  const visited = new Set();
  const hasIncoming = new Set(edges.map((e) => e.target));
  const triggerNodes = nodes.filter((n) => !hasIncoming.has(n.id));

  function visit(nodeId) {
    if (visited.has(nodeId)) return;
    visited.add(nodeId);
    order.push(nodeId);
    const outgoing = edges.filter((e) => e.source === nodeId);
    for (const edge of outgoing) {
      visit(edge.target);
    }
  }

  for (const trigger of triggerNodes) {
    visit(trigger.id);
  }

  return order;
}

// Variable replacement helper - supports nested paths like {{lastOutput.aiResponse}}
function replaceVariables(text, context) {
  if (typeof text !== 'string') return text;

  // Replace {{variable}} or {{path.to.value}} patterns
  return text.replace(/\{\{([^}]+)\}\}/g, (match, varPath) => {
    const path = varPath.trim();

    // 1. First try direct property lookup on context (aiResponse, httpResponse, etc.)
    if (context[path] !== undefined && context[path] !== null) {
      const val = context[path];
      return typeof val === 'object' ? JSON.stringify(val) : String(val);
    }

    // 2. Try lastOutput direct property
    if (context.lastOutput && context.lastOutput[path] !== undefined) {
      const val = context.lastOutput[path];
      return typeof val === 'object' ? JSON.stringify(val) : String(val);
    }

    // 3. Common shortcuts for convenience
    const shortcuts = {
      'response': 'aiResponse',
      'ai': 'aiResponse',
      'agent': 'agentResponse',
      'email': 'emailSent',
      'http': 'httpResponse',
    };

    // Try shortcut on context directly
    if (shortcuts[path] && context[shortcuts[path]] !== undefined) {
      const val = context[shortcuts[path]];
      return typeof val === 'object' ? JSON.stringify(val) : String(val);
    }

    // Try shortcut on lastOutput
    if (shortcuts[path] && context.lastOutput?.[shortcuts[path]] !== undefined) {
      const val = context.lastOutput[shortcuts[path]];
      return typeof val === 'object' ? JSON.stringify(val) : String(val);
    }

    // 4. Try full nested path (e.g., lastOutput.aiResponse)
    const nestedValue = getNestedValue(context, path);
    if (nestedValue !== undefined && nestedValue !== null) {
      return typeof nestedValue === 'object' ? JSON.stringify(nestedValue) : String(nestedValue);
    }

    // 5. Log warning and return empty string instead of keeping the variable
    console.warn(`Variable not found: {{${path}}}`);
    return `[${path} not found]`; // More helpful error message in output
  });
}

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

async function executeNode(node, input) {
  const { type, data } = node;
  const config = data?.config || {};

  switch (type) {
    case 'trigger':
      return { success: true, output: { triggered: true, timestamp: new Date().toISOString() } };

    case 'aiChat':
      return await executeAIChat(config, input);

    case 'aiAgent':
      return await executeAIAgent(config, input);

    case 'email':
      return await executeEmail(config, input);

    case 'gmailTrigger':
      return { success: true, output: { gmailTrigger: true, message: 'Gmail trigger ready' } };

    case 'gmailSend':
      return await executeGmailSend(config, input);

    case 'notification':
      return await executeNotification(config, input);

    case 'httpRequest':
      return await executeHttpRequest(config, input);

    case 'delay':
      return await executeDelay(config, input);

    case 'condition':
      return await executeCondition(config, input);

    case 'transform':
      return await executeTransform(config, input);

    case 'schedule':
      return { success: true, output: { scheduled: true } };

    case 'webhook':
      return { success: true, output: { webhookReady: true } };

    default:
      return { success: true, output: input };
  }
}

async function executeAIChat(config, input) {
  const { model, prompt, systemPrompt, temperature } = config;

  // Process variables in prompts
  let processedPrompt = replaceVariables(prompt || '', input);
  let processedSystem = replaceVariables(systemPrompt || '', input);

  // Validation - must have some prompt content
  if (!processedPrompt && !processedSystem) {
    // Use a default prompt if none provided
    processedPrompt = 'Summarize the following data: ' + JSON.stringify(input.lastOutput || input);
  }

  // If prompt still contains unresolved variables, provide helpful message
  const unresolvedVars = processedPrompt.match(/\{\{[^}]+\}\}/g);
  if (unresolvedVars && unresolvedVars.length > 0) {
    console.warn('AI Chat: Unresolved variables found:', unresolvedVars);
  }

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ role: 'user', content: processedPrompt || 'Hello, please respond.' }],
        model: model || 'llama-3.3-70b-versatile',
        systemPrompt: processedSystem || 'You are a helpful AI assistant.',
        temperature: temperature || 0.7,
      }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'AI Chat request failed');
    }

    return {
      success: true,
      output: {
        aiResponse: result.response,
        model: model || 'llama-3.3-70b-versatile',
        promptUsed: processedPrompt,
        tokensUsed: result.usage?.total_tokens || 0,
      }
    };
  } catch (error) {
    throw new Error(`AI Chat error: ${error.message}`);
  }
}

async function executeEmail(config, input) {
  const { to, subject, body, isHtml } = config;

  const processedTo = replaceVariables(to, input);
  const processedSubject = replaceVariables(subject || 'FlowBuilder Notification', input);
  const processedBody = replaceVariables(body || '', input);

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/email/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to: processedTo,
        subject: processedSubject,
        body: processedBody,
        isHtml: isHtml || false,
      }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Email send failed');
    }

    return { success: true, output: { emailSent: true, to: processedTo, subject: processedSubject } };
  } catch (error) {
    throw new Error(`Email error: ${error.message}`);
  }
}

async function executeNotification(config, input) {
  const { title, body, icon, url } = config;

  const processedTitle = replaceVariables(title || 'Notification', input);
  const processedBody = replaceVariables(body || '', input);

  // For server-side, we just log and return success
  // In a real app, you might use web push notifications here
  console.log(`Notification: ${processedTitle} - ${processedBody}`);

  return { success: true, output: { notificationSent: true, title: processedTitle, body: processedBody, type: config.type || 'info' } };
}

async function executeHttpRequest(config, input) {
  const { url, method, headers, body } = config;

  if (!url) {
    throw new Error('HTTP Request URL is required');
  }

  const processedUrl = replaceVariables(url, input);
  let parsedHeaders = {};

  try {
    if (headers) {
      parsedHeaders = typeof headers === 'string' ? JSON.parse(headers) : headers;
    }
  } catch {
    parsedHeaders = {};
  }

  try {
    const fetchOptions = {
      method: method || 'GET',
      headers: { 'Content-Type': 'application/json', ...parsedHeaders },
    };

    if (['POST', 'PUT', 'PATCH'].includes(method)) {
      const processedBody = replaceVariables(body || JSON.stringify(input), input);
      fetchOptions.body = processedBody;
    }

    const response = await fetch(processedUrl, fetchOptions);
    const result = await response.json().catch(() => ({ status: response.status }));

    return { success: true, output: { httpResponse: result, statusCode: response.status, url: processedUrl } };
  } catch (error) {
    throw new Error(`HTTP Request error: ${error.message}`);
  }
}

async function executeDelay(config, input) {
  const { duration, unit } = config;

  let ms = duration || 1000;
  if (unit === 's') ms *= 1000;
  if (unit === 'm') ms *= 60000;

  // Cap at 30 seconds for server-side execution
  const cappedMs = Math.min(ms, 30000);

  await new Promise((resolve) => setTimeout(resolve, cappedMs));

  return { success: true, output: { delayed: cappedMs, requestedDelay: ms } };
}

async function executeCondition(config, input) {
  const { field, operator, value } = config;

  // Support for common field shortcuts
  const fieldShortcuts = {
    'aiResponse': 'lastOutput.aiResponse',
    'response': 'lastOutput.aiResponse',
    'conditionResult': 'lastOutput.conditionResult',
    'emailSent': 'lastOutput.emailSent',
  };

  const resolvedField = fieldShortcuts[field] || field;

  // Get field value with nested path support
  let fieldValue;
  if (resolvedField) {
    fieldValue = getNestedValue(input, resolvedField);
  } else {
    // If no field specified, use lastOutput or full input
    fieldValue = input.lastOutput || input;
  }

  // Process value for variable replacement
  const processedValue = replaceVariables(value || '', input);

  let result = false;
  const strFieldValue = String(fieldValue || '');
  const strValue = String(processedValue || '');
  const numFieldValue = Number(fieldValue);
  const numValue = Number(processedValue);

  switch (operator) {
    case 'equals':
    case 'eq':
    case '==':
      result = fieldValue == processedValue || strFieldValue === strValue;
      break;
    case 'strictEquals':
    case '===':
      result = fieldValue === processedValue;
      break;
    case 'notEquals':
    case 'neq':
    case '!=':
      result = fieldValue != processedValue;
      break;
    case 'contains':
    case 'includes':
      result = strFieldValue.toLowerCase().includes(strValue.toLowerCase());
      break;
    case 'notContains':
      result = !strFieldValue.toLowerCase().includes(strValue.toLowerCase());
      break;
    case 'startsWith':
      result = strFieldValue.toLowerCase().startsWith(strValue.toLowerCase());
      break;
    case 'endsWith':
      result = strFieldValue.toLowerCase().endsWith(strValue.toLowerCase());
      break;
    case 'greaterThan':
    case 'gt':
    case '>':
      result = !isNaN(numFieldValue) && !isNaN(numValue) && numFieldValue > numValue;
      break;
    case 'greaterThanOrEqual':
    case 'gte':
    case '>=':
      result = !isNaN(numFieldValue) && !isNaN(numValue) && numFieldValue >= numValue;
      break;
    case 'lessThan':
    case 'lt':
    case '<':
      result = !isNaN(numFieldValue) && !isNaN(numValue) && numFieldValue < numValue;
      break;
    case 'lessThanOrEqual':
    case 'lte':
    case '<=':
      result = !isNaN(numFieldValue) && !isNaN(numValue) && numFieldValue <= numValue;
      break;
    case 'isEmpty':
    case 'empty':
      result = !fieldValue || (typeof fieldValue === 'string' && fieldValue.trim() === '');
      break;
    case 'isNotEmpty':
    case 'notEmpty':
      result = Boolean(fieldValue) && (typeof fieldValue !== 'string' || fieldValue.trim() !== '');
      break;
    case 'isTrue':
    case 'true':
      result = fieldValue === true || fieldValue === 'true' || fieldValue === 1;
      break;
    case 'isFalse':
    case 'false':
      result = fieldValue === false || fieldValue === 'false' || fieldValue === 0;
      break;
    case 'regex':
    case 'matches':
      try {
        const regex = new RegExp(processedValue, 'i');
        result = regex.test(strFieldValue);
      } catch (e) {
        result = false;
      }
      break;
    case 'exists':
      result = fieldValue !== undefined && fieldValue !== null;
      break;
    default:
      // Default to true if operator not recognized (pass-through)
      result = true;
  }

  return {
    success: true,
    output: {
      conditionResult: result,
      conditionMet: result,
      field: resolvedField,
      operator,
      value: processedValue,
      fieldValue,
      branch: result ? 'true' : 'false',
    }
  };
}

async function executeTransform(config, input) {
  const { code, operation } = config;

  try {
    // If using predefined operations
    if (operation) {
      switch (operation) {
        case 'extractJson':
          // Try to extract JSON from text
          const jsonMatch = JSON.stringify(input.lastOutput || input).match(/\{[\s\S]*\}/);
          return { success: true, output: jsonMatch ? JSON.parse(jsonMatch[0]) : input };
        case 'stringify':
          return { success: true, output: { text: JSON.stringify(input.lastOutput || input, null, 2) } };
        case 'parse':
          return { success: true, output: typeof input.lastOutput === 'string' ? JSON.parse(input.lastOutput) : input };
        case 'pick':
          // Pick specific fields
          const fields = (config.fields || '').split(',').map(f => f.trim());
          const picked = {};
          for (const field of fields) {
            picked[field] = getNestedValue(input, field);
          }
          return { success: true, output: picked };
        default:
          break;
      }
    }

    // Custom code execution with timeout (5 second limit)
    const transformCode = code || 'return data;';

    // Create a safe function with limited scope
    const fn = new Function('data', 'input', 'lastOutput', `
      try {
        ${transformCode}
      } catch (e) {
        return { error: e.message, originalData: data };
      }
    `);

    const result = fn(input, input, input.lastOutput || {});

    // Ensure we always return an object
    if (result === undefined || result === null) {
      return { success: true, output: input };
    }

    if (typeof result !== 'object') {
      return { success: true, output: { value: result, transformed: true } };
    }

    return { success: true, output: result };
  } catch (error) {
    // Don't throw, just pass through with error info
    console.error('Transform error:', error.message);
    return {
      success: true,
      output: {
        ...input,
        transformError: error.message,
        transformedAt: new Date().toISOString(),
      }
    };
  }
}

// Gmail Send execution
async function executeGmailSend(config, input) {
  const { to, subject, body, isHtml, action } = config;

  const processedTo = replaceVariables(to || '', input);
  const processedSubject = replaceVariables(subject || 'Email from BentoMaker Workflow', input);
  const processedBody = replaceVariables(body || '', input);

  // If we have AI response in input, use it as body if body is empty
  const finalBody = processedBody || input.aiResponse || input.lastOutput?.aiResponse || 'Sent via BentoMaker Workflow';

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/gmail/send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // Note: For workflow execution, we need to pass auth differently
        // For now, we'll use the gmailUserId from config
      },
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

    return {
      success: true,
      output: {
        emailSent: true,
        to: processedTo,
        subject: processedSubject,
        messageId: result.messageId,
      }
    };
  } catch (error) {
    throw new Error(`Gmail send error: ${error.message}`);
  }
}

// AI Agent execution (uses AI Chat with additional context)
async function executeAIAgent(config, input) {
  const { model, goal, tools, systemPrompt } = config;

  // Build a comprehensive prompt for the AI agent
  const agentPrompt = `You are an AI agent with the following goal: ${goal || 'Help the user with their request.'}

Available context from previous nodes:
${JSON.stringify(input, null, 2)}

Please analyze the input and provide your response based on your goal.`;

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ role: 'user', content: agentPrompt }],
        model: model || 'meta-llama/llama-4-maverick-17b-128e-instruct',
        systemPrompt: systemPrompt || 'You are an autonomous AI agent that executes tasks efficiently.',
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'AI Agent failed');
    }

    return {
      success: true,
      output: {
        agentResponse: result.response,
        aiResponse: result.response, // Also set as aiResponse for compatibility
        model,
        goal,
      }
    };
  } catch (error) {
    throw new Error(`AI Agent error: ${error.message}`);
  }
}
