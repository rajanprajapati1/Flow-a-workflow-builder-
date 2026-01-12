'use client';

import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Box, Typography, IconButton, Chip, CircularProgress, alpha } from '@mui/material';
import { Close, CheckCircle, Error as ErrorIcon, SmartToy } from '@mui/icons-material';
import { nodeConfigs } from './nodeConfigs';

function WorkflowNode({ id, data, selected }) {
 const type = data.type || 'trigger';
 const cfg = nodeConfigs[type] || nodeConfigs.trigger;
 const Icon = cfg.icon;

 const executionStatus = data.executionStatus;

 return (
  <Box sx={{ width: 180, position: 'relative' }}>
   {/* Status overlays */}
   {(executionStatus === 'pending' || executionStatus === 'running') && (
    <Box
     sx={{
      position: 'absolute',
      top: -3,
      left: -3,
      right: -3,
      bottom: -3,
      borderRadius: 0.5,
      border: `2px solid ${executionStatus === 'running' ? cfg.color : '#fbbf24'}`,
      animation: 'nodePulse 1.5s infinite',
      pointerEvents: 'none',
      '@keyframes nodePulse': {
       '0%, 100%': { opacity: 1 },
       '50%': { opacity: 0.4 },
      },
     }}
    />
   )}

   {executionStatus === 'success' && (
    <Box
     sx={{
      position: 'absolute',
      top: -2,
      left: -2,
      right: -2,
      bottom: -2,
      borderRadius: 0.5,
      border: '2px solid #10b981',
      boxShadow: '0 0 12px rgba(16, 185, 129, 0.35)',
      pointerEvents: 'none',
     }}
    />
   )}

   {executionStatus === 'error' && (
    <Box
     sx={{
      position: 'absolute',
      top: -2,
      left: -2,
      right: -2,
      bottom: -2,
      borderRadius: 0.5,
      border: '2px solid #ef4444',
      boxShadow: '0 0 12px rgba(239, 68, 68, 0.35)',
      pointerEvents: 'none',
     }}
    />
   )}

   <Box
    sx={{
     background: 'white',
     borderRadius: 0.5,
     border: selected ? `2px solid ${cfg.color}` : '1px solid #e2e8f0',
     boxShadow: selected
      ? `0 0 0 2px ${alpha(cfg.color, 0.1)}, 0 4px 16px -4px rgba(0,0,0,0.12)`
      : '0 2px 8px -2px rgba(0,0,0,0.06)',
     transition: 'all 0.15s ease',
     overflow: 'hidden',
     cursor: 'pointer',
     '&:hover': {
      boxShadow: `0 4px 16px -2px rgba(0,0,0,0.1)`,
      borderColor: alpha(cfg.color, 0.5),
     },
    }}
   >
    {/* Header */}
    <Box
     sx={{
      p: 1.25,
      background: `linear-gradient(135deg, ${alpha(cfg.color, 0.08)} 0%, ${alpha(cfg.color, 0.02)} 100%)`,
      borderBottom: `1px solid ${alpha(cfg.color, 0.06)}`,
      display: 'flex',
      alignItems: 'center',
      gap: 1,
     }}
    >
     <Box
      sx={{
       width: 28,
       height: 28,
       borderRadius: 0.5,
       background: `linear-gradient(135deg, ${alpha(cfg.color, 0.12)} 0%, ${alpha(cfg.color, 0.06)} 100%)`,
       border: `1px solid ${alpha(cfg.color, 0.12)}`,
       display: 'flex',
       alignItems: 'center',
       justifyContent: 'center',
       flexShrink: 0,
      }}
     >
      <Icon sx={{ fontSize: 15, color: cfg.color }} />
     </Box>
     <Box sx={{ flex: 1, minWidth: 0 }}>
      <Typography
       sx={{
        fontSize: 12,
        fontWeight: 600,
        color: '#1e293b',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        lineHeight: 1.2,
       }}
      >
       {data.label || cfg.label}
      </Typography>
      <Typography sx={{ fontSize: 9, color: '#94a3b8', lineHeight: 1.2 }}>
       {cfg.description}
      </Typography>
     </Box>

     {/* Status indicator */}
     {(executionStatus === 'pending' || executionStatus === 'running') && (
      <CircularProgress size={12} thickness={5} sx={{ color: executionStatus === 'running' ? cfg.color : '#fbbf24' }} />
     )}
     {executionStatus === 'success' && (
      <CheckCircle sx={{ fontSize: 14, color: '#10b981' }} />
     )}
     {executionStatus === 'error' && (
      <ErrorIcon sx={{ fontSize: 14, color: '#ef4444' }} />
     )}
    </Box>

    {/* Body */}
    <Box sx={{ p: 1.25, minHeight: 24 }}>
     {type === 'aiChat' && (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
       <SmartToy sx={{ fontSize: 11, color: '#8b5cf6' }} />
       <Typography sx={{ fontSize: 10, color: '#64748b' }}>
        {data.config?.model?.split('-').slice(0, 2).join(' ') || 'Llama 3.3'}
       </Typography>
      </Box>
     )}
     {type === 'httpRequest' && (
      <Chip
       size="small"
       label={data.config?.method || 'GET'}
       sx={{ height: 18, fontSize: 9, fontWeight: 600, bgcolor: alpha('#06b6d4', 0.1), color: '#0891b2' }}
      />
     )}
     {type === 'delay' && (
      <Typography sx={{ fontSize: 10, color: '#64748b' }}>
       ⏱ {data.config?.duration || 1000}{data.config?.unit || 'ms'}
      </Typography>
     )}
     {type === 'condition' && (
      <Typography sx={{ fontSize: 10, color: '#64748b', fontFamily: 'monospace' }}>
       {data.config?.field || 'field'} {data.config?.operator || '=='} {data.config?.value || '?'}
      </Typography>
     )}
     {type === 'gmailTrigger' && (
      <Typography sx={{ fontSize: 10, color: data.config?.connected ? '#10b981' : '#64748b' }}>
       {data.config?.connected ? '✓ Connected' : '○ Click to connect'}
      </Typography>
     )}
     {type === 'gmailSend' && (
      <Typography sx={{ fontSize: 10, color: data.config?.connected ? '#10b981' : '#64748b' }}>
       {data.config?.connected ? '✓ Connected' : '○ Click to connect'}
      </Typography>
     )}
     {type === 'router' && (
      <Typography sx={{ fontSize: 10, color: '#64748b' }}>
       🔀 {(data.config?.rules || []).length} rules
      </Typography>
     )}
     {!['aiChat', 'httpRequest', 'delay', 'condition', 'gmailTrigger', 'gmailSend', 'router'].includes(type) && (
      <Typography sx={{ fontSize: 10, color: '#94a3b8' }}>
       Click to configure
      </Typography>
     )}
    </Box>

    {/* Delete button */}
    <IconButton
     size="small"
     onClick={(e) => { e.stopPropagation(); data.onDelete?.(id); }}
     sx={{
      position: 'absolute',
      top: 4,
      right: 4,
      width: 18,
      height: 18,
      bgcolor: 'white',
      border: '1px solid #e5e7eb',
      color: '#9ca3af',
      opacity: 0,
      transition: 'all 0.1s',
      boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
      '&:hover': { bgcolor: '#fee2e2', color: '#ef4444', borderColor: '#fecaca' },
      '.react-flow__node:hover &': { opacity: 1 },
     }}
    >
     <Close sx={{ fontSize: 10 }} />
    </IconButton>
   </Box>

   {/* Handles */}
   {!['trigger', 'webhook', 'schedule', 'gmailTrigger'].includes(type) && (
    <Handle
     type="target"
     position={Position.Left}
     style={{
      width: 10,
      height: 10,
      background: 'white',
      border: `2px solid ${cfg.color}`,
      left: -5,
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
     }}
    />
   )}

   <Handle
    type="source"
    position={Position.Right}
    style={{
     width: 10,
     height: 10,
     background: cfg.color,
     border: `2px solid ${cfg.color}`,
     right: -5,
     boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    }}
   />

   {type === 'condition' && (
    <Handle
     type="source"
     position={Position.Bottom}
     id="false"
     style={{
      width: 10,
      height: 10,
      background: '#ef4444',
      border: '2px solid #ef4444',
      bottom: -5,
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
     }}
    />
   )}

   {type === 'router' && (
    <>
     <Handle type="source" position={Position.Right} id="A" style={{ top: '30%', width: 8, height: 8, background: '#f59e0b', border: '2px solid #f59e0b', right: -4 }} />
     <Handle type="source" position={Position.Right} id="B" style={{ top: '50%', width: 8, height: 8, background: '#8b5cf6', border: '2px solid #8b5cf6', right: -4 }} />
     <Handle type="source" position={Position.Right} id="C" style={{ top: '70%', width: 8, height: 8, background: '#10b981', border: '2px solid #10b981', right: -4 }} />
    </>
   )}
  </Box>
 );
}

export default memo(WorkflowNode);
