'use client';

import { useState } from 'react';
import {
 Box,
 Drawer,
 Typography,
 Tabs,
 Tab,
 IconButton,
 Divider,
 List,
 ListItemButton,
 ListItemIcon,
 ListItemText,
 Badge,
 Chip,
} from '@mui/material';
import {
 Category,
 History,
 PlayArrowRounded,
 CheckCircle,
 Error,
 Schedule,
 ChevronLeft,
 ChevronRight,
} from '@mui/icons-material';
import NodePalette from './NodePalette';
import { useWorkflowStore } from '@/store/workflowStore';

const drawerWidth = 280;

export default function Sidebar() {
 const { isSidebarOpen, toggleSidebar, activePanel, setActivePanel, executionLogs } = useWorkflowStore();
 const [tabValue, setTabValue] = useState(0);

 const handleTabChange = (event, newValue) => {
  setTabValue(newValue);
  setActivePanel(newValue === 0 ? 'nodes' : 'execution');
 };

 return (
  <>
   <Drawer
    variant="persistent"
    anchor="left"
    open={isSidebarOpen}
    sx={{
     width: isSidebarOpen ? drawerWidth : 0,
     flexShrink: 0,
     transition: 'width 0.3s ease',
     '& .MuiDrawer-paper': {
      width: drawerWidth,
      boxSizing: 'border-box',
      background: 'rgba(18, 18, 26, 0.95)',
      backdropFilter: 'blur(20px)',
      borderRight: '1px solid rgba(255, 255, 255, 0.06)',
      pt: '64px', // Height of AppBar
     },
    }}
   >
    {/* Tabs */}
    <Box sx={{ borderBottom: 1, borderColor: 'rgba(255, 255, 255, 0.06)' }}>
     <Tabs
      value={tabValue}
      onChange={handleTabChange}
      variant="fullWidth"
      sx={{
       minHeight: 48,
       '& .MuiTab-root': {
        minHeight: 48,
        fontSize: 13,
        fontWeight: 500,
       },
       '& .MuiTabs-indicator': {
        backgroundColor: '#6366f1',
        height: 2,
       },
      }}
     >
      <Tab
       icon={<Category sx={{ fontSize: 18 }} />}
       iconPosition="start"
       label="Nodes"
       sx={{ gap: 1 }}
      />
      <Tab
       icon={
        <Badge badgeContent={executionLogs.length} color="primary" max={9}>
         <History sx={{ fontSize: 18 }} />
        </Badge>
       }
       iconPosition="start"
       label="Logs"
       sx={{ gap: 1 }}
      />
     </Tabs>
    </Box>

    {/* Content */}
    <Box sx={{ flex: 1, overflow: 'auto' }}>
     {tabValue === 0 && <NodePalette />}
     {tabValue === 1 && (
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
        Execution History
       </Typography>

       {executionLogs.length === 0 ? (
        <Box
         sx={{
          textAlign: 'center',
          py: 6,
          px: 2,
         }}
        >
         <Box
          sx={{
           width: 56,
           height: 56,
           mx: 'auto',
           mb: 2,
           borderRadius: 2,
           background: 'rgba(255, 255, 255, 0.05)',
           display: 'flex',
           alignItems: 'center',
           justifyContent: 'center',
          }}
         >
          <History sx={{ fontSize: 28, color: 'rgba(255, 255, 255, 0.3)' }} />
         </Box>
         <Typography sx={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: 14 }}>
          No executions yet
         </Typography>
         <Typography sx={{ color: 'rgba(255, 255, 255, 0.3)', fontSize: 12, mt: 0.5 }}>
          Run your workflow to see logs here
         </Typography>
        </Box>
       ) : (
        <List dense disablePadding>
         {executionLogs.map((log, index) => (
          <ListItemButton
           key={index}
           sx={{
            borderRadius: 2,
            mb: 0.5,
            py: 1.5,
            px: 1.5,
            border: '1px solid rgba(255, 255, 255, 0.05)',
            '&:hover': {
             background: 'rgba(255, 255, 255, 0.05)',
            },
           }}
          >
           <ListItemIcon sx={{ minWidth: 36 }}>
            {log.status === 'success' && (
             <CheckCircle sx={{ fontSize: 20, color: '#22c55e' }} />
            )}
            {log.status === 'error' && (
             <Error sx={{ fontSize: 20, color: '#ef4444' }} />
            )}
            {log.status === 'running' && (
             <PlayArrowRounded sx={{ fontSize: 20, color: '#6366f1' }} />
            )}
            {log.status === 'pending' && (
             <Schedule sx={{ fontSize: 20, color: '#f59e0b' }} />
            )}
           </ListItemIcon>
           <ListItemText
            primary={log.nodeName}
            secondary={log.duration ? `${log.duration}ms` : 'Running...'}
            primaryTypographyProps={{
             fontSize: 13,
             fontWeight: 500,
             color: 'white',
            }}
            secondaryTypographyProps={{
             fontSize: 11,
             color: 'rgba(255, 255, 255, 0.5)',
            }}
           />
           <Chip
            label={log.status}
            size="small"
            sx={{
             height: 20,
             fontSize: 10,
             fontWeight: 600,
             textTransform: 'uppercase',
             backgroundColor:
              log.status === 'success'
               ? 'rgba(34, 197, 94, 0.1)'
               : log.status === 'error'
                ? 'rgba(239, 68, 68, 0.1)'
                : 'rgba(99, 102, 241, 0.1)',
             color:
              log.status === 'success'
               ? '#4ade80'
               : log.status === 'error'
                ? '#f87171'
                : '#818cf8',
             border: 'none',
            }}
           />
          </ListItemButton>
         ))}
        </List>
       )}
      </Box>
     )}
    </Box>
   </Drawer>

   {/* Toggle Button */}
   <IconButton
    onClick={toggleSidebar}
    sx={{
     position: 'fixed',
     left: isSidebarOpen ? drawerWidth - 16 : 8,
     top: 80,
     zIndex: 1200,
     width: 32,
     height: 32,
     background: 'rgba(18, 18, 26, 0.95)',
     border: '1px solid rgba(255, 255, 255, 0.1)',
     backdropFilter: 'blur(10px)',
     transition: 'left 0.3s ease',
     '&:hover': {
      background: 'rgba(99, 102, 241, 0.2)',
      borderColor: '#6366f1',
     },
    }}
   >
    {isSidebarOpen ? (
     <ChevronLeft sx={{ fontSize: 18, color: 'white' }} />
    ) : (
     <ChevronRight sx={{ fontSize: 18, color: 'white' }} />
    )}
   </IconButton>
  </>
 );
}
