'use client';

import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Box, Typography, IconButton, Tooltip, Chip } from '@mui/material';
import {
  PlayArrow,
  SmartToy,
  Email,
  Webhook,
  CallSplit,
  Timer,
  Notifications,
  Http,
  DataObject,
  Storage,
  Schedule,
  FilterAlt,
  Merge,
  Settings,
  Delete,
  CheckCircle,
  Error,
  Mail,
  Send,
  AccountTree,
} from '@mui/icons-material';
import { useWorkflowStore } from '@/store/workflowStore';

const nodeIcons = {
  trigger: PlayArrow,
  aiChat: SmartToy,
  aiAgent: SmartToy,
  email: Email,
  gmailTrigger: Mail,
  gmailSend: Send,
  webhook: Webhook,
  condition: CallSplit,
  delay: Timer,
  notification: Notifications,
  httpRequest: Http,
  transform: DataObject,
  database: Storage,
  schedule: Schedule,
  filter: FilterAlt,
  merge: Merge,
  split: CallSplit,
  router: AccountTree,
};

const nodeColors = {
  trigger: { bg: 'rgba(34, 197, 94, 0.15)', border: '#22c55e', icon: '#4ade80' },
  aiChat: { bg: 'rgba(139, 92, 246, 0.15)', border: '#8b5cf6', icon: '#a78bfa' },
  aiAgent: { bg: 'rgba(99, 102, 241, 0.15)', border: '#6366f1', icon: '#818cf8' },
  email: { bg: 'rgba(59, 130, 246, 0.15)', border: '#3b82f6', icon: '#60a5fa' },
  gmailTrigger: { bg: 'rgba(234, 67, 53, 0.15)', border: '#ea4335', icon: '#f87171' },
  gmailSend: { bg: 'rgba(234, 67, 53, 0.15)', border: '#ea4335', icon: '#f87171' },
  webhook: { bg: 'rgba(249, 115, 22, 0.15)', border: '#f97316', icon: '#fb923c' },
  condition: { bg: 'rgba(234, 179, 8, 0.15)', border: '#eab308', icon: '#facc15' },
  delay: { bg: 'rgba(168, 85, 247, 0.15)', border: '#a855f7', icon: '#c084fc' },
  notification: { bg: 'rgba(236, 72, 153, 0.15)', border: '#ec4899', icon: '#f472b6' },
  httpRequest: { bg: 'rgba(6, 182, 212, 0.15)', border: '#06b6d4', icon: '#22d3ee' },
  transform: { bg: 'rgba(16, 185, 129, 0.15)', border: '#10b981', icon: '#34d399' },
  database: { bg: 'rgba(99, 102, 241, 0.15)', border: '#6366f1', icon: '#818cf8' },
  schedule: { bg: 'rgba(244, 63, 94, 0.15)', border: '#f43f5e', icon: '#fb7185' },
  filter: { bg: 'rgba(14, 165, 233, 0.15)', border: '#0ea5e9', icon: '#38bdf8' },
  merge: { bg: 'rgba(132, 204, 22, 0.15)', border: '#84cc16', icon: '#a3e635' },
  split: { bg: 'rgba(251, 146, 60, 0.15)', border: '#fb923c', icon: '#fdba74' },
  router: { bg: 'rgba(236, 72, 153, 0.15)', border: '#ec4899', icon: '#f472b6' },
};

// Helper to get node status
function getNodeStatus(nodeType, config) {
  switch (nodeType) {
    case 'gmailSend':
    case 'gmailTrigger':
      return config?.connected || config?.gmailEmail
        ? { status: 'connected', label: 'Connected', color: '#10b981' }
        : { status: 'disconnected', label: 'Not connected', color: '#f59e0b' };
    case 'aiChat':
    case 'aiAgent':
      return config?.prompt || config?.systemPrompt
        ? { status: 'configured', label: 'Configured', color: '#10b981' }
        : { status: 'pending', label: 'Configure prompt', color: '#6b7280' };
    case 'email':
      return config?.to
        ? { status: 'configured', label: 'Configured', color: '#10b981' }
        : { status: 'pending', label: 'Set recipient', color: '#6b7280' };
    case 'httpRequest':
      return config?.url
        ? { status: 'configured', label: 'Configured', color: '#10b981' }
        : { status: 'pending', label: 'Set URL', color: '#6b7280' };
    case 'condition':
      return config?.field
        ? { status: 'configured', label: 'Configured', color: '#10b981' }
        : { status: 'pending', label: 'Set condition', color: '#6b7280' };
    case 'notification':
      return config?.title
        ? { status: 'configured', label: 'Configured', color: '#10b981' }
        : { status: 'pending', label: 'Set title', color: '#6b7280' };
    case 'trigger':
      return { status: 'ready', label: 'Ready', color: '#10b981' };
    default:
      return null;
  }
}

function CustomNode({ id, data, selected }) {
  const { deleteNode, updateNodeData, nodeExecutionStatus, currentExecutingNode } = useWorkflowStore();
  const nodeType = data.type || 'trigger';
  const Icon = nodeIcons[nodeType] || PlayArrow;
  const colors = nodeColors[nodeType] || nodeColors.trigger;
  const status = getNodeStatus(nodeType, data.config);

  // Get execution status for this node
  const execStatus = nodeExecutionStatus[id];
  const isCurrentlyRunning = currentExecutingNode === id;

  // Determine border color based on execution status
  const getExecutionBorderColor = () => {
    if (isCurrentlyRunning) return '#3b82f6'; // Blue for running
    if (execStatus === 'success') return '#10b981'; // Green for success
    if (execStatus === 'error') return '#ef4444'; // Red for error
    return selected ? colors.border : 'rgba(255, 255, 255, 0.1)';
  };

  const getExecutionShadow = () => {
    if (isCurrentlyRunning) return '0 0 20px rgba(59, 130, 246, 0.5), 0 0 40px rgba(59, 130, 246, 0.3)';
    if (execStatus === 'success') return '0 0 15px rgba(16, 185, 129, 0.4)';
    if (execStatus === 'error') return '0 0 15px rgba(239, 68, 68, 0.4)';
    return selected ? `0 0 30px ${colors.border}40` : '0 4px 20px rgba(0, 0, 0, 0.3)';
  };

  // Get node body content
  const getNodeBody = () => {
    switch (nodeType) {
      case 'aiChat':
        return `Model: ${data.config?.model?.split('/').pop() || 'llama-3.3-70b'}`;
      case 'aiAgent':
        return data.config?.goal ? `Goal: ${data.config.goal.slice(0, 30)}...` : 'Configure goal';
      case 'email':
        return `To: ${data.config?.to || 'Not configured'}`;
      case 'gmailSend':
        return data.config?.gmailEmail || data.config?.to || 'Send via Gmail';
      case 'gmailTrigger':
        return data.config?.gmailEmail || 'New email trigger';
      case 'delay':
        return `Wait: ${data.config?.duration || 1000}${data.config?.unit || 'ms'}`;
      case 'httpRequest':
        return `${data.config?.method || 'GET'}: ${data.config?.url?.slice(0, 25) || 'Not configured'}`;
      case 'condition':
        return data.config?.field
          ? `${data.config.field} ${data.config.operator || '='} ${data.config.value || '?'}`
          : 'Set conditions';
      case 'schedule':
        return `Cron: ${data.config?.cron || '0 0 * * *'}`;
      case 'webhook':
        return `${data.config?.method || 'POST'} webhook`;
      case 'trigger':
        return `Type: ${data.config?.triggerType || 'Manual'}`;
      case 'notification':
        return data.config?.title || 'Push notification';
      case 'transform':
        return 'Transform data';
      case 'router':
        return 'Route to paths';
      default:
        return 'Click to configure';
    }
  };

  return (
    <Box
      sx={{
        minWidth: 220,
        background: 'rgba(18, 18, 26, 0.95)',
        backdropFilter: 'blur(20px)',
        borderRadius: 0,
        border: `2px solid ${getExecutionBorderColor()}`,
        boxShadow: getExecutionShadow(),
        transition: 'all 0.3s ease',
        overflow: 'hidden',
        animation: isCurrentlyRunning ? 'nodePulse 1.5s ease-in-out infinite' : 'none',
        '@keyframes nodePulse': {
          '0%, 100%': { transform: 'scale(1)', opacity: 1 },
          '50%': { transform: 'scale(1.02)', opacity: 0.9 },
        },
        '&:hover': {
          borderColor: isCurrentlyRunning ? '#3b82f6' : colors.border,
          boxShadow: `0 0 20px ${colors.border}30, 0 8px 32px rgba(0, 0, 0, 0.4)`,
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          p: 1.5,
          background: colors.bg,
          borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
        }}
      >
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: 1.5,
            background: `linear-gradient(135deg, ${colors.border}30, ${colors.border}10)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: `1px solid ${colors.border}50`,
          }}
        >
          <Icon sx={{ fontSize: 20, color: colors.icon }} />
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            sx={{
              fontSize: 14,
              fontWeight: 600,
              color: 'white',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {data.label || 'Node'}
          </Typography>
          <Typography
            sx={{
              fontSize: 11,
              color: 'rgba(255, 255, 255, 0.5)',
              textTransform: 'capitalize',
            }}
          >
            {nodeType.replace(/([A-Z])/g, ' $1').trim()}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <Tooltip title="Settings" arrow placement="top">
            <IconButton
              size="small"
              sx={{
                p: 0.5,
                color: 'rgba(255, 255, 255, 0.5)',
                '&:hover': { color: 'white', background: 'rgba(255, 255, 255, 0.1)' },
              }}
            >
              <Settings sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete" arrow placement="top">
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                deleteNode(id);
              }}
              sx={{
                p: 0.5,
                color: 'rgba(255, 255, 255, 0.5)',
                '&:hover': { color: '#f87171', background: 'rgba(239, 68, 68, 0.1)' },
              }}
            >
              <Delete sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Body */}
      <Box sx={{ p: 1.5 }}>
        <Typography sx={{ fontSize: 12, color: 'rgba(255, 255, 255, 0.6)', mb: status ? 1 : 0 }}>
          {getNodeBody()}
        </Typography>

        {/* Status indicator */}
        {status && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 0.5 }}>
            <Box
              sx={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                bgcolor: status.color,
                boxShadow: `0 0 6px ${status.color}`,
              }}
            />
            <Typography sx={{ fontSize: 11, color: status.color, fontWeight: 500 }}>
              {status.label}
            </Typography>
          </Box>
        )}
      </Box>

      {/* Handles */}
      {nodeType !== 'trigger' && (
        <Handle
          type="target"
          position={Position.Left}
          style={{
            width: 14,
            height: 14,
            background: '#12121a',
            border: `2px solid ${colors.border}`,
            left: -7,
          }}
        />
      )}
      <Handle
        type="source"
        position={Position.Right}
        style={{
          width: 14,
          height: 14,
          background: '#12121a',
          border: `2px solid ${colors.border}`,
          right: -7,
        }}
      />
      {nodeType === 'condition' && (
        <Handle
          type="source"
          position={Position.Bottom}
          id="false"
          style={{
            width: 14,
            height: 14,
            background: '#12121a',
            border: '2px solid #ef4444',
            bottom: -7,
          }}
        />
      )}
    </Box>
  );
}

export default memo(CustomNode);

