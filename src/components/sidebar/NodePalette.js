'use client';

import { Box, Typography, List, ListItemButton, ListItemIcon, ListItemText, Chip } from '@mui/material';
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
} from '@mui/icons-material';
import { useWorkflowStore } from '@/store/workflowStore';

const nodeTypes = [
 {
  category: 'Triggers',
  items: [
   { type: 'trigger', label: 'Manual Trigger', icon: PlayArrow, color: '#22c55e' },
   { type: 'schedule', label: 'Schedule', icon: Schedule, color: '#f43f5e' },
   { type: 'webhook', label: 'Webhook', icon: Webhook, color: '#f97316' },
  ],
 },
 {
  category: 'AI & Logic',
  items: [
   { type: 'aiChat', label: 'AI Chat (Groq)', icon: SmartToy, color: '#8b5cf6' },
   { type: 'condition', label: 'Condition', icon: CallSplit, color: '#eab308' },
   { type: 'transform', label: 'Transform Data', icon: DataObject, color: '#10b981' },
   { type: 'filter', label: 'Filter', icon: FilterAlt, color: '#0ea5e9' },
  ],
 },
 {
  category: 'Actions',
  items: [
   { type: 'email', label: 'Send Email', icon: Email, color: '#3b82f6' },
   { type: 'notification', label: 'Push Notification', icon: Notifications, color: '#ec4899' },
   { type: 'httpRequest', label: 'HTTP Request', icon: Http, color: '#06b6d4' },
   { type: 'database', label: 'Database', icon: Storage, color: '#6366f1' },
  ],
 },
 {
  category: 'Flow Control',
  items: [
   { type: 'delay', label: 'Delay', icon: Timer, color: '#a855f7' },
   { type: 'merge', label: 'Merge', icon: Merge, color: '#84cc16' },
   { type: 'split', label: 'Split', icon: CallSplit, color: '#fb923c' },
  ],
 },
];

export default function NodePalette() {
 const { addNode } = useWorkflowStore();

 const handleDragStart = (event, nodeType) => {
  event.dataTransfer.setData('application/reactflow', nodeType);
  event.dataTransfer.effectAllowed = 'move';
 };

 return (
  <Box sx={{ p: 2 }}>
   <Typography
    variant="subtitle2"
    sx={{
     color: 'rgba(255, 255, 255, 0.7)',
     fontWeight: 600,
     mb: 2,
     px: 1,
    }}
   >
    Drag nodes to canvas
   </Typography>

   {nodeTypes.map((category) => (
    <Box key={category.category} sx={{ mb: 3 }}>
     <Typography
      sx={{
       fontSize: 11,
       fontWeight: 600,
       color: 'rgba(255, 255, 255, 0.4)',
       textTransform: 'uppercase',
       letterSpacing: '0.05em',
       mb: 1,
       px: 1,
      }}
     >
      {category.category}
     </Typography>
     <List dense disablePadding>
      {category.items.map((item) => {
       const Icon = item.icon;
       return (
        <ListItemButton
         key={item.type}
         draggable
         onDragStart={(e) => handleDragStart(e, item.type)}
         sx={{
          borderRadius: 2,
          mb: 0.5,
          py: 1,
          px: 1.5,
          cursor: 'grab',
          transition: 'all 0.2s ease',
          border: '1px solid transparent',
          '&:hover': {
           background: 'rgba(255, 255, 255, 0.05)',
           borderColor: 'rgba(255, 255, 255, 0.1)',
          },
          '&:active': {
           cursor: 'grabbing',
           transform: 'scale(0.98)',
          },
         }}
        >
         <ListItemIcon sx={{ minWidth: 36 }}>
          <Box
           sx={{
            width: 28,
            height: 28,
            borderRadius: 1,
            background: `${item.color}20`,
            border: `1px solid ${item.color}40`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
           }}
          >
           <Icon sx={{ fontSize: 16, color: item.color }} />
          </Box>
         </ListItemIcon>
         <ListItemText
          primary={item.label}
          primaryTypographyProps={{
           fontSize: 13,
           fontWeight: 500,
           color: 'white',
          }}
         />
        </ListItemButton>
       );
      })}
     </List>
    </Box>
   ))}

   {/* Pro tip */}
   <Box
    sx={{
     mt: 3,
     p: 2,
     borderRadius: 2,
     background: 'rgba(99, 102, 241, 0.1)',
     border: '1px solid rgba(99, 102, 241, 0.2)',
    }}
   >
    <Typography sx={{ fontSize: 12, color: '#a5b4fc', fontWeight: 500, mb: 0.5 }}>
     💡 Pro Tip
    </Typography>
    <Typography sx={{ fontSize: 11, color: 'rgba(255, 255, 255, 0.6)' }}>
     Drag nodes from here onto the canvas to build your workflow. Connect nodes by dragging from handles.
    </Typography>
   </Box>
  </Box>
 );
}
