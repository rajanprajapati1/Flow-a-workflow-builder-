'use client';

import { usePathname, useRouter } from 'next/navigation';
import { Box, IconButton, Tooltip, Avatar, Divider, Typography } from '@mui/material';
import {
 Dashboard,
 FolderOpen,
 Settings,
 Logout,
 Add,
 HelpOutline,
} from '@mui/icons-material';
import { useAuthStore } from '@/store/authStore';
import FlowLogo from './FlowLogo';

export default function FloatingSidebar() {
 const pathname = usePathname();
 const router = useRouter();
 const { user, logout, isAuthenticated } = useAuthStore();

 // Don't show on login page
 if (pathname === '/login' || pathname === '/' || !isAuthenticated) {
  return null;
 }

 const navItems = [
  { icon: Dashboard, label: 'Dashboard', path: '/dashboard' },
  { icon: FolderOpen, label: 'Editor', path: '/editor' },
 ];

 const bottomItems = [
  { icon: HelpOutline, label: 'Help', action: () => { } },
  { icon: Settings, label: 'Settings', action: () => { } },
 ];

 return (
  <Box
   sx={{
    position: 'fixed',
    top: 16,
    left: 16,
    bottom: 16,
    width: 60,
    bgcolor: '#18181b',
    borderRadius: 1.5,
    boxShadow: '0 8px 32px -8px rgba(0,0,0,0.4)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    py: 2,
    zIndex: 1000,
    border: '1px solid rgba(255,255,255,0.06)',
   }}
  >
   {/* Logo */}
   <Box
    sx={{
     width: 40,
     height: 40,
     borderRadius: 1.5,
     bgcolor: '#84cc16',
     display: 'flex',
     alignItems: 'center',
     justifyContent: 'center',
     cursor: 'pointer',
     mb: 0.5,
     transition: 'all 0.2s ease',
     '&:hover': {
      transform: 'scale(1.05)',
      bgcolor: '#a3e635',
     },
    }}
    onClick={() => router.push('/dashboard')}
   >
    <FlowLogo size={24} color="#18181b" />
   </Box>

   <Typography sx={{ fontSize: 9, fontWeight: 700, color: '#84cc16', letterSpacing: 1, mb: 1.5 }}>
    FLOW
   </Typography>

   <Divider sx={{ width: 32, borderColor: 'rgba(255,255,255,0.08)', mb: 1.5 }} />

   {/* Quick Add */}
   <Tooltip title="New Workflow" placement="right" arrow>
    <IconButton
     onClick={() => router.push('/editor')}
     sx={{
      width: 36,
      height: 36,
      mb: 1,
      bgcolor: 'rgba(132, 204, 22, 0.1)',
      color: '#84cc16',
      border: '1px solid rgba(132, 204, 22, 0.2)',
      transition: 'all 0.2s ease',
      '&:hover': {
       bgcolor: 'rgba(132, 204, 22, 0.2)',
       color: '#a3e635',
       transform: 'scale(1.05)',
      },
     }}
    >
     <Add sx={{ fontSize: 20 }} />
    </IconButton>
   </Tooltip>

   <Divider sx={{ width: 32, borderColor: 'rgba(255,255,255,0.08)', my: 1 }} />

   {/* Nav Items */}
   {navItems.map((item) => {
    const Icon = item.icon;
    const isActive = pathname === item.path || (item.path === '/editor' && pathname.startsWith('/editor'));
    return (
     <Tooltip key={item.path} title={item.label} placement="right" arrow>
      <IconButton
       onClick={() => router.push(item.path)}
       sx={{
        width: 40,
        height: 40,
        mb: 0.5,
        borderRadius: 1.5,
        color: isActive ? '#84cc16' : '#71717a',
        bgcolor: isActive ? 'rgba(132, 204, 22, 0.1)' : 'transparent',
        transition: 'all 0.2s ease',
        '&:hover': {
         bgcolor: 'rgba(255,255,255,0.06)',
         color: isActive ? '#a3e635' : 'white',
        },
       }}
      >
       <Icon sx={{ fontSize: 22 }} />
      </IconButton>
     </Tooltip>
    );
   })}

   <Box sx={{ flex: 1 }} />

   {/* Bottom Items */}
   {bottomItems.map((item, idx) => {
    const Icon = item.icon;
    return (
     <Tooltip key={idx} title={item.label} placement="right" arrow>
      <IconButton
       onClick={item.action}
       sx={{
        width: 40,
        height: 40,
        mb: 0.5,
        borderRadius: 1.5,
        color: '#71717a',
        transition: 'all 0.2s ease',
        '&:hover': {
         bgcolor: 'rgba(255,255,255,0.06)',
         color: 'white',
        },
       }}
      >
       <Icon sx={{ fontSize: 20 }} />
      </IconButton>
     </Tooltip>
    );
   })}

   <Tooltip title="Logout" placement="right" arrow>
    <IconButton
     onClick={() => { logout(); router.push('/login'); }}
     sx={{
      width: 40,
      height: 40,
      mb: 1,
      borderRadius: 1.5,
      color: '#71717a',
      transition: 'all 0.2s ease',
      '&:hover': {
       bgcolor: 'rgba(239, 68, 68, 0.1)',
       color: '#f87171',
      },
     }}
    >
     <Logout sx={{ fontSize: 20 }} />
    </IconButton>
   </Tooltip>

   {/* User Avatar */}
   <Tooltip title={user?.name || 'User'} placement="right" arrow>
    <Avatar
     sx={{
      width: 36,
      height: 36,
      bgcolor: '#84cc16',
      color: '#18181b',
      fontSize: 14,
      fontWeight: 700,
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      '&:hover': {
       bgcolor: '#a3e635',
       transform: 'scale(1.05)',
      },
     }}
    >
     {user?.name?.[0]?.toUpperCase() || 'U'}
    </Avatar>
   </Tooltip>
  </Box>
 );
}
