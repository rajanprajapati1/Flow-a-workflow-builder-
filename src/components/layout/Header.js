'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
 AppBar,
 Toolbar,
 Typography,
 Button,
 IconButton,
 Box,
 Menu,
 MenuItem,
 ListItemIcon,
 ListItemText,
 Divider,
 Avatar,
 Chip,
 TextField,
 Tooltip,
 CircularProgress,
} from '@mui/material';
import {
 AutoAwesome,
 PlayArrow,
 Save,
 MoreVert,
 Settings,
 Logout,
 Dashboard,
 KeyboardArrowDown,
 FolderOpen,
 Add,
 Edit,
 Check,
 Close,
} from '@mui/icons-material';
import { useAuthStore } from '@/store/authStore';
import { useWorkflowStore } from '@/store/workflowStore';

export default function Header() {
 const router = useRouter();
 const { user, logout } = useAuthStore();
 const { currentWorkflow, nodes, edges, isExecuting, setExecuting, addExecutionLog, clearExecutionLogs } = useWorkflowStore();

 const [anchorEl, setAnchorEl] = useState(null);
 const [workflowMenuAnchor, setWorkflowMenuAnchor] = useState(null);
 const [isEditingName, setIsEditingName] = useState(false);
 const [workflowName, setWorkflowName] = useState(currentWorkflow?.name || 'Untitled Workflow');
 const [isSaving, setIsSaving] = useState(false);

 const handleProfileMenuOpen = (event) => {
  setAnchorEl(event.currentTarget);
 };

 const handleProfileMenuClose = () => {
  setAnchorEl(null);
 };

 const handleLogout = () => {
  logout();
  router.push('/login');
 };

 const handleSave = async () => {
  setIsSaving(true);
  // Simulate save - in real app, call API
  await new Promise((resolve) => setTimeout(resolve, 1000));
  setIsSaving(false);
 };

 const handleExecute = async () => {
  if (nodes.length === 0) return;

  setExecuting(true);
  clearExecutionLogs();

  // Simulate workflow execution
  for (const node of nodes) {
   addExecutionLog({
    nodeId: node.id,
    nodeName: node.data.label,
    status: 'running',
    startTime: new Date(),
   });

   await new Promise((resolve) => setTimeout(resolve, 500 + Math.random() * 1000));

   addExecutionLog({
    nodeId: node.id,
    nodeName: node.data.label,
    status: Math.random() > 0.1 ? 'success' : 'error',
    endTime: new Date(),
    duration: Math.floor(Math.random() * 500 + 200),
   });
  }

  setExecuting(false);
 };

 return (
  <AppBar
   position="fixed"
   elevation={0}
   sx={{
    background: 'rgba(10, 10, 15, 0.9)',
    backdropFilter: 'blur(20px)',
    borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
    zIndex: (theme) => theme.zIndex.drawer + 1,
   }}
  >
   <Toolbar sx={{ px: { xs: 2, sm: 3 }, gap: 2 }}>
    {/* Logo */}
    <Box
     sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 1.5,
      cursor: 'pointer',
     }}
     onClick={() => router.push('/dashboard')}
    >
     <Box
      sx={{
       width: 36,
       height: 36,
       borderRadius: 1.5,
       background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
       display: 'flex',
       alignItems: 'center',
       justifyContent: 'center',
       boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)',
      }}
     >
      <AutoAwesome sx={{ fontSize: 20, color: 'white' }} />
     </Box>
     <Typography
      variant="h6"
      sx={{
       fontWeight: 700,
       background: 'linear-gradient(135deg, #fff 0%, #a5b4fc 100%)',
       WebkitBackgroundClip: 'text',
       WebkitTextFillColor: 'transparent',
       display: { xs: 'none', sm: 'block' },
      }}
     >
      FlowBuilder
     </Typography>
    </Box>

    <Divider orientation="vertical" flexItem sx={{ mx: 1, borderColor: 'rgba(255, 255, 255, 0.1)' }} />

    {/* Workflow Name */}
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
     {isEditingName ? (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
       <TextField
        size="small"
        value={workflowName}
        onChange={(e) => setWorkflowName(e.target.value)}
        autoFocus
        sx={{
         '& .MuiOutlinedInput-root': {
          height: 32,
          fontSize: 14,
          '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.2)' },
          '&:hover fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' },
          '&.Mui-focused fieldset': { borderColor: '#6366f1' },
         },
         '& input': { color: 'white', py: 0 },
        }}
       />
       <IconButton size="small" onClick={() => setIsEditingName(false)} sx={{ color: '#22c55e' }}>
        <Check sx={{ fontSize: 18 }} />
       </IconButton>
       <IconButton size="small" onClick={() => setIsEditingName(false)} sx={{ color: '#ef4444' }}>
        <Close sx={{ fontSize: 18 }} />
       </IconButton>
      </Box>
     ) : (
      <Button
       onClick={() => setIsEditingName(true)}
       endIcon={<Edit sx={{ fontSize: 14 }} />}
       sx={{
        color: 'white',
        textTransform: 'none',
        fontSize: 14,
        fontWeight: 500,
        '&:hover': { background: 'rgba(255, 255, 255, 0.05)' },
       }}
      >
       {workflowName}
      </Button>
     )}
     <Chip
      label="Draft"
      size="small"
      sx={{
       height: 22,
       fontSize: 11,
       fontWeight: 600,
       backgroundColor: 'rgba(245, 158, 11, 0.15)',
       color: '#fbbf24',
       border: 'none',
      }}
     />
    </Box>

    <Box sx={{ flex: 1 }} />

    {/* Action Buttons */}
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
     <Tooltip title="Save workflow" arrow>
      <Button
       variant="outlined"
       startIcon={isSaving ? <CircularProgress size={16} sx={{ color: 'inherit' }} /> : <Save />}
       onClick={handleSave}
       disabled={isSaving}
       sx={{
        borderColor: 'rgba(255, 255, 255, 0.15)',
        color: 'white',
        fontSize: 13,
        '&:hover': {
         borderColor: 'rgba(255, 255, 255, 0.3)',
         background: 'rgba(255, 255, 255, 0.05)',
        },
       }}
      >
       Save
      </Button>
     </Tooltip>

     <Tooltip title="Execute workflow" arrow>
      <Button
       variant="contained"
       startIcon={
        isExecuting ? (
         <CircularProgress size={16} sx={{ color: 'white' }} />
        ) : (
         <PlayArrow />
        )
       }
       onClick={handleExecute}
       disabled={isExecuting || nodes.length === 0}
       sx={{
        background: 'linear-gradient(135deg, #22c55e, #16a34a)',
        fontSize: 13,
        boxShadow: '0 4px 12px rgba(34, 197, 94, 0.3)',
        '&:hover': {
         background: 'linear-gradient(135deg, #16a34a, #15803d)',
        },
        '&:disabled': {
         background: 'rgba(34, 197, 94, 0.3)',
         color: 'rgba(255, 255, 255, 0.5)',
        },
       }}
      >
       {isExecuting ? 'Running...' : 'Execute'}
      </Button>
     </Tooltip>
    </Box>

    <Divider orientation="vertical" flexItem sx={{ mx: 1, borderColor: 'rgba(255, 255, 255, 0.1)' }} />

    {/* User Menu */}
    <Box sx={{ display: 'flex', alignItems: 'center' }}>
     <IconButton
      onClick={handleProfileMenuOpen}
      sx={{
       p: 0.5,
       border: '2px solid transparent',
       '&:hover': { borderColor: 'rgba(99, 102, 241, 0.5)' },
      }}
     >
      <Avatar
       sx={{
        width: 34,
        height: 34,
        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
        fontSize: 14,
        fontWeight: 600,
       }}
      >
       {user?.name?.charAt(0)?.toUpperCase() || 'U'}
      </Avatar>
     </IconButton>
    </Box>

    <Menu
     anchorEl={anchorEl}
     open={Boolean(anchorEl)}
     onClose={handleProfileMenuClose}
     transformOrigin={{ horizontal: 'right', vertical: 'top' }}
     anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
     PaperProps={{
      sx: {
       mt: 1,
       minWidth: 200,
       background: 'rgba(18, 18, 26, 0.98)',
       backdropFilter: 'blur(20px)',
       border: '1px solid rgba(255, 255, 255, 0.1)',
      },
     }}
    >
     <Box sx={{ px: 2, py: 1.5 }}>
      <Typography sx={{ fontWeight: 600, color: 'white' }}>
       {user?.name || 'User'}
      </Typography>
      <Typography sx={{ fontSize: 12, color: 'rgba(255, 255, 255, 0.5)' }}>
       {user?.email || 'user@example.com'}
      </Typography>
     </Box>
     <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.1)' }} />
     <MenuItem onClick={() => router.push('/dashboard')}>
      <ListItemIcon>
       <Dashboard sx={{ fontSize: 20, color: 'rgba(255, 255, 255, 0.7)' }} />
      </ListItemIcon>
      <ListItemText primary="Dashboard" primaryTypographyProps={{ fontSize: 14 }} />
     </MenuItem>
     <MenuItem onClick={handleProfileMenuClose}>
      <ListItemIcon>
       <Settings sx={{ fontSize: 20, color: 'rgba(255, 255, 255, 0.7)' }} />
      </ListItemIcon>
      <ListItemText primary="Settings" primaryTypographyProps={{ fontSize: 14 }} />
     </MenuItem>
     <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.1)' }} />
     <MenuItem onClick={handleLogout}>
      <ListItemIcon>
       <Logout sx={{ fontSize: 20, color: '#f87171' }} />
      </ListItemIcon>
      <ListItemText
       primary="Logout"
       primaryTypographyProps={{ fontSize: 14, color: '#f87171' }}
      />
     </MenuItem>
    </Menu>
   </Toolbar>
  </AppBar>
 );
}
