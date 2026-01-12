'use client';

import { useState } from 'react';
import {
 Box,
 Typography,
 IconButton,
 TextField,
 Chip,
 Collapse,
 InputAdornment,
 Drawer,
 alpha,
} from '@mui/material';
import {
 Search,
 ChevronLeft,
 ExpandMore,
 ExpandLess,
 AutoAwesome,
} from '@mui/icons-material';
import { nodeConfigs, nodeCategories } from './nodeConfigs';

export default function NodePalette({
 open,
 onClose,
 onDragStart,
 defaultExpandedCategories = ['triggers', 'gmail', 'ai']
}) {
 const [searchQuery, setSearchQuery] = useState('');
 const [expandedCategories, setExpandedCategories] = useState(defaultExpandedCategories);

 const toggleCategory = (catId) => {
  setExpandedCategories(prev =>
   prev.includes(catId) ? prev.filter(c => c !== catId) : [...prev, catId]
  );
 };

 const handleDragStart = (e, nodeType) => {
  e.dataTransfer.setData('application/reactflow', nodeType);
  e.dataTransfer.effectAllowed = 'move';
  onDragStart?.(nodeType);
 };

 return (
  <Drawer
   variant="persistent"
   anchor="left"
   open={open}
   sx={{
    width: open ? 306 : 0,
    flexShrink: 0,
    '& .MuiDrawer-paper': {
     width: 290,
     boxSizing: 'border-box',
     left: 108, // Account for FloatingSidebar + gap
     top: 16,
     bottom: 16,
     height: 'calc(100% - 32px)',
     border: 'none',
     borderRadius: 3,
     bgcolor: 'white',
     boxShadow: '0 8px 32px -8px rgba(0,0,0,0.12), 0 4px 16px -4px rgba(0,0,0,0.06)',
     overflow: 'hidden',
     display: 'flex',
     flexDirection: 'column',
    },
   }}
  >
   {/* Header */}
   <Box
    sx={{
     p: 2,
     borderBottom: '1px solid #f1f5f9',
     bgcolor: 'white',
    }}
   >
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
     <Box
      sx={{
       width: 36,
       height: 36,
       borderRadius: 2,
       background: 'linear-gradient(135deg, #84cc16 0%, #65a30d 100%)',
       display: 'flex',
       alignItems: 'center',
       justifyContent: 'center',
       boxShadow: '0 2px 8px rgba(132, 204, 22, 0.3)',
      }}
     >
      <AutoAwesome sx={{ fontSize: 18, color: 'white' }} />
     </Box>
     <Box sx={{ flex: 1 }}>
      <Typography sx={{ fontSize: 15, fontWeight: 700, color: '#1e293b' }}>
       Nodes
      </Typography>
      <Typography sx={{ fontSize: 11, color: '#64748b' }}>
       Drag to add to workflow
      </Typography>
     </Box>
     <IconButton
      size="small"
      onClick={onClose}
      sx={{
       color: '#94a3b8',
       bgcolor: '#f1f5f9',
       width: 28,
       height: 28,
       '&:hover': { bgcolor: '#e2e8f0', color: '#64748b' },
      }}
     >
      <ChevronLeft sx={{ fontSize: 18 }} />
     </IconButton>
    </Box>

    <TextField
     fullWidth
     size="small"
     placeholder="Search nodes..."
     value={searchQuery}
     onChange={(e) => setSearchQuery(e.target.value)}
     InputProps={{
      startAdornment: (
       <InputAdornment position="start">
        <Search sx={{ fontSize: 18, color: '#94a3b8' }} />
       </InputAdornment>
      ),
     }}
     sx={{
      '& .MuiOutlinedInput-root': {
       bgcolor: '#f8fafc',
       fontSize: 13,
       borderRadius: 2,
       '& fieldset': { borderColor: '#e2e8f0' },
       '&:hover fieldset': { borderColor: '#cbd5e1' },
       '&.Mui-focused fieldset': { borderColor: '#84cc16' },
      },
     }}
    />
   </Box>

   {/* Categories */}
   <Box sx={{ flex: 1, overflow: 'auto', p: 1.5 }}>
    {nodeCategories.map(cat => {
     const filteredItems = cat.items.filter(item =>
      nodeConfigs[item]?.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      nodeConfigs[item]?.description.toLowerCase().includes(searchQuery.toLowerCase())
     );

     if (filteredItems.length === 0) return null;

     const CatIcon = cat.icon;
     const isExpanded = expandedCategories.includes(cat.id);

     return (
      <Box key={cat.id} sx={{ mb: 1 }}>
       {/* Category Header */}
       <Box
        onClick={() => toggleCategory(cat.id)}
        sx={{
         display: 'flex',
         alignItems: 'center',
         gap: 1,
         px: 1.5,
         py: 1,
         borderRadius: 2,
         cursor: 'pointer',
         transition: 'all 0.15s',
         '&:hover': { bgcolor: alpha(cat.color, 0.06) },
        }}
       >
        <Box
         sx={{
          width: 24,
          height: 24,
          borderRadius: 1.5,
          bgcolor: alpha(cat.color, 0.1),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
         }}
        >
         <CatIcon sx={{ fontSize: 14, color: cat.color }} />
        </Box>
        <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#64748b', flex: 1, textTransform: 'uppercase', letterSpacing: 0.5 }}>
         {cat.name}
        </Typography>
        <Chip
         size="small"
         label={filteredItems.length}
         sx={{
          height: 18,
          fontSize: 10,
          fontWeight: 600,
          bgcolor: alpha(cat.color, 0.1),
          color: cat.color,
         }}
        />
        {isExpanded ? (
         <ExpandLess sx={{ fontSize: 16, color: '#94a3b8' }} />
        ) : (
         <ExpandMore sx={{ fontSize: 16, color: '#94a3b8' }} />
        )}
       </Box>

       {/* Category Items */}
       <Collapse in={isExpanded}>
        <Box sx={{ py: 0.5, pl: 0.5, pr: 0.5 }}>
         {filteredItems.map(nodeType => {
          const cfg = nodeConfigs[nodeType];
          if (!cfg) return null;
          const NodeIcon = cfg.icon;

          return (
           <Box
            key={nodeType}
            draggable
            onDragStart={(e) => handleDragStart(e, nodeType)}
            sx={{
             display: 'flex',
             alignItems: 'center',
             gap: 1.5,
             p: 1.25,
             mb: 0.5,
             borderRadius: 2,
             cursor: 'grab',
             bgcolor: '#fafbfc',
             border: '1px solid #f1f5f9',
             transition: 'all 0.15s ease',
             '&:hover': {
              bgcolor: alpha(cfg.color, 0.04),
              borderColor: alpha(cfg.color, 0.2),
              boxShadow: `0 2px 8px ${alpha(cfg.color, 0.12)}`,
              transform: 'translateX(2px)',
             },
             '&:active': {
              cursor: 'grabbing',
              transform: 'scale(0.98)',
             },
            }}
           >
            <Box
             sx={{
              width: 32,
              height: 32,
              borderRadius: 1.5,
              bgcolor: alpha(cfg.color, 0.1),
              border: `1px solid ${alpha(cfg.color, 0.12)}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
             }}
            >
             <NodeIcon sx={{ fontSize: 16, color: cfg.color }} />
            </Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>
             <Typography sx={{ fontSize: 12, fontWeight: 600, color: '#334155' }}>
              {cfg.label}
             </Typography>
             <Typography sx={{ fontSize: 10, color: '#94a3b8' }}>
              {cfg.description}
             </Typography>
            </Box>
           </Box>
          );
         })}
        </Box>
       </Collapse>
      </Box>
     );
    })}
   </Box>
  </Drawer>
 );
}
