'use client';

import { useState, useEffect } from 'react';
import {
 Box,
 Drawer,
 Typography,
 IconButton,
 TextField,
 Button,
 Divider,
 Select,
 MenuItem,
 FormControl,
 InputLabel,
 FormControlLabel,
 Switch,
 Chip,
 Slider,
 Accordion,
 AccordionSummary,
 AccordionDetails,
} from '@mui/material';
import {
 Close,
 ExpandMore,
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

const nodeIcons = {
 trigger: PlayArrow,
 aiChat: SmartToy,
 email: Email,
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
};

const nodeColors = {
 trigger: '#22c55e',
 aiChat: '#8b5cf6',
 email: '#3b82f6',
 webhook: '#f97316',
 condition: '#eab308',
 delay: '#a855f7',
 notification: '#ec4899',
 httpRequest: '#06b6d4',
 transform: '#10b981',
 database: '#6366f1',
 schedule: '#f43f5e',
 filter: '#0ea5e9',
 merge: '#84cc16',
 split: '#fb923c',
};

export default function NodeConfigPanel({ nodeId, onClose }) {
 const { nodes, updateNodeData } = useWorkflowStore();
 const node = nodes.find((n) => n.id === nodeId);
 const [config, setConfig] = useState(node?.data?.config || {});
 const [label, setLabel] = useState(node?.data?.label || '');

 useEffect(() => {
  if (node) {
   setConfig(node.data?.config || {});
   setLabel(node.data?.label || '');
  }
 }, [node]);

 if (!node) return null;

 const nodeType = node.data?.type || 'trigger';
 const Icon = nodeIcons[nodeType] || PlayArrow;
 const color = nodeColors[nodeType] || '#6366f1';

 const handleConfigChange = (key, value) => {
  const newConfig = { ...config, [key]: value };
  setConfig(newConfig);
  updateNodeData(nodeId, { config: newConfig });
 };

 const handleLabelChange = (value) => {
  setLabel(value);
  updateNodeData(nodeId, { label: value });
 };

 const renderConfigFields = () => {
  switch (nodeType) {
   case 'trigger':
    return (
     <>
      <FormControl fullWidth sx={{ mb: 2 }}>
       <InputLabel sx={{ color: 'rgba(255,255,255,0.7)' }}>Trigger Type</InputLabel>
       <Select
        value={config.triggerType || 'manual'}
        onChange={(e) => handleConfigChange('triggerType', e.target.value)}
        label="Trigger Type"
       >
        <MenuItem value="manual">Manual</MenuItem>
        <MenuItem value="webhook">Webhook</MenuItem>
        <MenuItem value="schedule">Schedule</MenuItem>
       </Select>
      </FormControl>
     </>
    );

   case 'aiChat':
    return (
     <>
      <FormControl fullWidth sx={{ mb: 2 }}>
       <InputLabel sx={{ color: 'rgba(255,255,255,0.7)' }}>Model</InputLabel>
       <Select
        value={config.model || 'llama-3.3-70b-versatile'}
        onChange={(e) => handleConfigChange('model', e.target.value)}
        label="Model"
       >
        <MenuItem value="llama-3.3-70b-versatile">Llama 3.3 70B</MenuItem>
        <MenuItem value="llama-3.1-8b-instant">Llama 3.1 8B Instant</MenuItem>
        <MenuItem value="mixtral-8x7b-32768">Mixtral 8x7B</MenuItem>
        <MenuItem value="gemma2-9b-it">Gemma 2 9B</MenuItem>
       </Select>
      </FormControl>
      <TextField
       fullWidth
       label="System Prompt"
       multiline
       rows={3}
       value={config.systemPrompt || ''}
       onChange={(e) => handleConfigChange('systemPrompt', e.target.value)}
       sx={{ mb: 2 }}
      />
      <TextField
       fullWidth
       label="User Prompt"
       multiline
       rows={4}
       value={config.prompt || ''}
       onChange={(e) => handleConfigChange('prompt', e.target.value)}
       placeholder="Use {{variable}} for dynamic values"
      />
     </>
    );

   case 'email':
    return (
     <>
      <TextField
       fullWidth
       label="To"
       value={config.to || ''}
       onChange={(e) => handleConfigChange('to', e.target.value)}
       placeholder="recipient@example.com"
       sx={{ mb: 2 }}
      />
      <TextField
       fullWidth
       label="Subject"
       value={config.subject || ''}
       onChange={(e) => handleConfigChange('subject', e.target.value)}
       sx={{ mb: 2 }}
      />
      <TextField
       fullWidth
       label="Body"
       multiline
       rows={5}
       value={config.body || ''}
       onChange={(e) => handleConfigChange('body', e.target.value)}
       sx={{ mb: 2 }}
      />
      <FormControlLabel
       control={
        <Switch
         checked={config.isHtml || false}
         onChange={(e) => handleConfigChange('isHtml', e.target.checked)}
        />
       }
       label="HTML Email"
       sx={{ color: 'rgba(255,255,255,0.7)' }}
      />
     </>
    );

   case 'webhook':
    return (
     <>
      <TextField
       fullWidth
       label="Webhook URL"
       value={config.url || ''}
       onChange={(e) => handleConfigChange('url', e.target.value)}
       placeholder="https://api.example.com/webhook"
       sx={{ mb: 2 }}
      />
      <FormControl fullWidth sx={{ mb: 2 }}>
       <InputLabel>Method</InputLabel>
       <Select
        value={config.method || 'POST'}
        onChange={(e) => handleConfigChange('method', e.target.value)}
        label="Method"
       >
        <MenuItem value="GET">GET</MenuItem>
        <MenuItem value="POST">POST</MenuItem>
        <MenuItem value="PUT">PUT</MenuItem>
        <MenuItem value="PATCH">PATCH</MenuItem>
        <MenuItem value="DELETE">DELETE</MenuItem>
       </Select>
      </FormControl>
     </>
    );

   case 'condition':
    return (
     <>
      <TextField
       fullWidth
       label="Field"
       value={config.field || ''}
       onChange={(e) => handleConfigChange('field', e.target.value)}
       placeholder="data.status"
       sx={{ mb: 2 }}
      />
      <FormControl fullWidth sx={{ mb: 2 }}>
       <InputLabel>Operator</InputLabel>
       <Select
        value={config.operator || 'equals'}
        onChange={(e) => handleConfigChange('operator', e.target.value)}
        label="Operator"
       >
        <MenuItem value="equals">Equals</MenuItem>
        <MenuItem value="notEquals">Not Equals</MenuItem>
        <MenuItem value="contains">Contains</MenuItem>
        <MenuItem value="greaterThan">Greater Than</MenuItem>
        <MenuItem value="lessThan">Less Than</MenuItem>
        <MenuItem value="isEmpty">Is Empty</MenuItem>
        <MenuItem value="isNotEmpty">Is Not Empty</MenuItem>
       </Select>
      </FormControl>
      <TextField
       fullWidth
       label="Value"
       value={config.value || ''}
       onChange={(e) => handleConfigChange('value', e.target.value)}
      />
     </>
    );

   case 'delay':
    return (
     <>
      <Typography sx={{ color: 'rgba(255,255,255,0.7)', mb: 1 }}>
       Delay Duration: {config.duration || 1000}
      </Typography>
      <Slider
       value={config.duration || 1000}
       onChange={(e, value) => handleConfigChange('duration', value)}
       min={100}
       max={60000}
       step={100}
       sx={{ mb: 2 }}
      />
      <FormControl fullWidth>
       <InputLabel>Unit</InputLabel>
       <Select
        value={config.unit || 'ms'}
        onChange={(e) => handleConfigChange('unit', e.target.value)}
        label="Unit"
       >
        <MenuItem value="ms">Milliseconds</MenuItem>
        <MenuItem value="s">Seconds</MenuItem>
        <MenuItem value="m">Minutes</MenuItem>
       </Select>
      </FormControl>
     </>
    );

   case 'notification':
    return (
     <>
      <TextField
       fullWidth
       label="Title"
       value={config.title || ''}
       onChange={(e) => handleConfigChange('title', e.target.value)}
       sx={{ mb: 2 }}
      />
      <TextField
       fullWidth
       label="Body"
       multiline
       rows={3}
       value={config.body || ''}
       onChange={(e) => handleConfigChange('body', e.target.value)}
       sx={{ mb: 2 }}
      />
      <TextField
       fullWidth
       label="Icon URL"
       value={config.icon || ''}
       onChange={(e) => handleConfigChange('icon', e.target.value)}
       sx={{ mb: 2 }}
      />
      <TextField
       fullWidth
       label="Click URL"
       value={config.url || ''}
       onChange={(e) => handleConfigChange('url', e.target.value)}
      />
     </>
    );

   case 'httpRequest':
    return (
     <>
      <TextField
       fullWidth
       label="URL"
       value={config.url || ''}
       onChange={(e) => handleConfigChange('url', e.target.value)}
       placeholder="https://api.example.com/endpoint"
       sx={{ mb: 2 }}
      />
      <FormControl fullWidth sx={{ mb: 2 }}>
       <InputLabel>Method</InputLabel>
       <Select
        value={config.method || 'GET'}
        onChange={(e) => handleConfigChange('method', e.target.value)}
        label="Method"
       >
        <MenuItem value="GET">GET</MenuItem>
        <MenuItem value="POST">POST</MenuItem>
        <MenuItem value="PUT">PUT</MenuItem>
        <MenuItem value="PATCH">PATCH</MenuItem>
        <MenuItem value="DELETE">DELETE</MenuItem>
       </Select>
      </FormControl>
      <TextField
       fullWidth
       label="Headers (JSON)"
       multiline
       rows={3}
       value={JSON.stringify(config.headers || {}, null, 2)}
       onChange={(e) => {
        try {
         handleConfigChange('headers', JSON.parse(e.target.value));
        } catch { }
       }}
       sx={{ mb: 2 }}
      />
      <TextField
       fullWidth
       label="Body (JSON)"
       multiline
       rows={4}
       value={typeof config.body === 'string' ? config.body : JSON.stringify(config.body || {}, null, 2)}
       onChange={(e) => handleConfigChange('body', e.target.value)}
      />
     </>
    );

   case 'schedule':
    return (
     <>
      <TextField
       fullWidth
       label="Cron Expression"
       value={config.cron || '0 0 * * *'}
       onChange={(e) => handleConfigChange('cron', e.target.value)}
       helperText="Format: minute hour day month weekday"
       sx={{ mb: 2 }}
      />
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
       <Chip
        label="Every Hour"
        size="small"
        onClick={() => handleConfigChange('cron', '0 * * * *')}
        sx={{ cursor: 'pointer' }}
       />
       <Chip
        label="Daily at Midnight"
        size="small"
        onClick={() => handleConfigChange('cron', '0 0 * * *')}
        sx={{ cursor: 'pointer' }}
       />
       <Chip
        label="Every Monday"
        size="small"
        onClick={() => handleConfigChange('cron', '0 0 * * 1')}
        sx={{ cursor: 'pointer' }}
       />
      </Box>
     </>
    );

   case 'transform':
    return (
     <>
      <Typography sx={{ color: 'rgba(255,255,255,0.7)', mb: 1, fontSize: 13 }}>
       JavaScript code to transform data. Access input with `data` variable.
      </Typography>
      <TextField
       fullWidth
       label="Transform Code"
       multiline
       rows={8}
       value={config.code || 'return data;'}
       onChange={(e) => handleConfigChange('code', e.target.value)}
       sx={{
        '& .MuiInputBase-input': {
         fontFamily: 'monospace',
         fontSize: 13,
        },
       }}
      />
     </>
    );

   case 'database':
    return (
     <>
      <FormControl fullWidth sx={{ mb: 2 }}>
       <InputLabel>Operation</InputLabel>
       <Select
        value={config.operation || 'find'}
        onChange={(e) => handleConfigChange('operation', e.target.value)}
        label="Operation"
       >
        <MenuItem value="find">Find</MenuItem>
        <MenuItem value="findOne">Find One</MenuItem>
        <MenuItem value="insert">Insert</MenuItem>
        <MenuItem value="update">Update</MenuItem>
        <MenuItem value="delete">Delete</MenuItem>
       </Select>
      </FormControl>
      <TextField
       fullWidth
       label="Collection"
       value={config.collection || ''}
       onChange={(e) => handleConfigChange('collection', e.target.value)}
       sx={{ mb: 2 }}
      />
      <TextField
       fullWidth
       label="Query (JSON)"
       multiline
       rows={4}
       value={JSON.stringify(config.query || {}, null, 2)}
       onChange={(e) => {
        try {
         handleConfigChange('query', JSON.parse(e.target.value));
        } catch { }
       }}
      />
     </>
    );

   default:
    return (
     <Typography sx={{ color: 'rgba(255,255,255,0.5)', fontSize: 14 }}>
      No configuration options for this node type.
     </Typography>
    );
  }
 };

 return (
  <Drawer
   anchor="right"
   open={Boolean(nodeId)}
   onClose={onClose}
   sx={{
    '& .MuiDrawer-paper': {
     width: 400,
     background: 'rgba(18, 18, 26, 0.98)',
     backdropFilter: 'blur(20px)',
     borderLeft: '1px solid rgba(255, 255, 255, 0.06)',
    },
   }}
  >
   {/* Header */}
   <Box
    sx={{
     p: 2,
     display: 'flex',
     alignItems: 'center',
     gap: 2,
     borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
     background: `${color}10`,
    }}
   >
    <Box
     sx={{
      width: 40,
      height: 40,
      borderRadius: 1.5,
      background: `${color}20`,
      border: `1px solid ${color}50`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
     }}
    >
     <Icon sx={{ color }} />
    </Box>
    <Box sx={{ flex: 1 }}>
     <Typography sx={{ fontWeight: 600, color: 'white' }}>
      Configure Node
     </Typography>
     <Typography sx={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', textTransform: 'capitalize' }}>
      {nodeType.replace(/([A-Z])/g, ' $1').trim()}
     </Typography>
    </Box>
    <IconButton onClick={onClose} sx={{ color: 'rgba(255,255,255,0.5)' }}>
     <Close />
    </IconButton>
   </Box>

   {/* Content */}
   <Box sx={{ p: 3, flex: 1, overflow: 'auto' }}>
    <TextField
     fullWidth
     label="Node Label"
     value={label}
     onChange={(e) => handleLabelChange(e.target.value)}
     sx={{ mb: 3 }}
    />

    <Accordion
     defaultExpanded
     sx={{
      background: 'rgba(255,255,255,0.02)',
      border: '1px solid rgba(255,255,255,0.06)',
      '&:before': { display: 'none' },
     }}
    >
     <AccordionSummary expandIcon={<ExpandMore sx={{ color: 'rgba(255,255,255,0.5)' }} />}>
      <Typography sx={{ fontWeight: 500, color: 'white' }}>Configuration</Typography>
     </AccordionSummary>
     <AccordionDetails>{renderConfigFields()}</AccordionDetails>
    </Accordion>
   </Box>

   {/* Footer */}
   <Box
    sx={{
     p: 2,
     borderTop: '1px solid rgba(255, 255, 255, 0.06)',
     display: 'flex',
     gap: 2,
    }}
   >
    <Button
     fullWidth
     variant="outlined"
     onClick={onClose}
     sx={{
      borderColor: 'rgba(255,255,255,0.2)',
      color: 'rgba(255,255,255,0.7)',
     }}
    >
     Cancel
    </Button>
    <Button
     fullWidth
     variant="contained"
     onClick={onClose}
     sx={{
      background: `linear-gradient(135deg, ${color}, ${color}dd)`,
     }}
    >
     Save
    </Button>
   </Box>
  </Drawer>
 );
}
