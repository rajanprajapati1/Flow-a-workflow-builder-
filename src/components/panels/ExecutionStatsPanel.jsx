'use client';

import { useState, useEffect, useCallback } from 'react';
import {
 Box,
 Typography,
 IconButton,
 Chip,
 LinearProgress,
 Tooltip,
 Button,
 Collapse,
 Divider,
 CircularProgress,
 Fade,
} from '@mui/material';
import {
 Speed,
 AccessTime,
 Bolt,
 SmartToy,
 Folder,
 ExpandMore,
 ExpandLess,
 TrendingUp,
 Close,
 Refresh,
} from '@mui/icons-material';
import { useAuthStore } from '@/store/authStore';

export default function ExecutionStatsPanel({
 visible = true,
 onClose,
 onUpgrade,
 lastExecutionTime = null,
 isExecuting = false,
}) {
 const { token, user } = useAuthStore();
 const [expanded, setExpanded] = useState(true);
 const [stats, setStats] = useState(null);
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState(null);

 const fetchStats = useCallback(async () => {
  if (!token) return;

  try {
   setLoading(true);
   const res = await fetch('/api/usage', {
    headers: { 'Authorization': `Bearer ${token}` },
   });
   const data = await res.json();

   if (data.success) {
    setStats(data);
    setError(null);
   } else {
    setError(data.message);
   }
  } catch (e) {
   setError(e.message);
  } finally {
   setLoading(false);
  }
 }, [token]);

 useEffect(() => {
  fetchStats();
  const interval = setInterval(fetchStats, 30000);
  return () => clearInterval(interval);
 }, [fetchStats]);

 useEffect(() => {
  if (lastExecutionTime) {
   fetchStats();
  }
 }, [lastExecutionTime, fetchStats]);

 if (!visible) return null;

 const formatTime = (seconds) => {
  if (seconds === 'Unlimited') return '∞';
  if (seconds < 60) return `${Math.round(seconds)}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${Math.round(seconds % 60)}s`;
  return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
 };

 const getUsagePercent = (used, max) => {
  if (max === -1 || max === 'Unlimited') return 0;
  return Math.min(100, (used / max) * 100);
 };

 const tierColors = {
  free: '#64748b',
  starter: '#3b82f6',
  pro: '#8b5cf6',
  enterprise: '#f59e0b',
 };

 return (
  <Fade in={visible}>
   <Box
    sx={{
     position: 'absolute', // Changed from fixed
     top: 68,
     right: 16,
     width: 260,
     bgcolor: 'white',
     borderRadius: 2.5,
     boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
     border: '1px solid #e2e8f0',
     overflow: 'hidden',
     zIndex: 100,
     transition: 'all 0.3s ease',
    }}
   >
    {/* Header */}
    <Box
     sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 1,
      px: 2,
      py: 1.25,
      bgcolor: '#f8fafc',
      borderBottom: '1px solid #e2e8f0',
      cursor: 'pointer',
     }}
     onClick={() => setExpanded(!expanded)}
    >
     <Speed sx={{ fontSize: 16, color: '#6366f1' }} />
     <Typography sx={{ fontSize: 13, fontWeight: 600, color: '#1e293b', flex: 1 }}>
      Usage Stats
     </Typography>
     {stats?.limits?.tierName && (
      <Chip
       size="small"
       label={stats.limits.tierName}
       sx={{
        height: 20,
        fontSize: 10,
        fontWeight: 600,
        bgcolor: `${tierColors[stats.usage?.tier] || '#6366f1'}15`,
        color: tierColors[stats.usage?.tier] || '#6366f1',
        border: `1px solid ${tierColors[stats.usage?.tier] || '#6366f1'}30`,
       }}
      />
     )}
     <IconButton size="small" sx={{ color: '#94a3b8', p: 0.25 }}>
      {expanded ? <ExpandLess sx={{ fontSize: 16 }} /> : <ExpandMore sx={{ fontSize: 16 }} />}
     </IconButton>
     {onClose && (
      <IconButton size="small" onClick={(e) => { e.stopPropagation(); onClose(); }} sx={{ color: '#94a3b8', p: 0.25 }}>
       <Close sx={{ fontSize: 14 }} />
      </IconButton>
     )}
    </Box>

    <Collapse in={expanded}>
     <Box sx={{ p: 2 }}>
      {loading && !stats ? (
       <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
        <CircularProgress size={20} sx={{ color: '#6366f1' }} />
       </Box>
      ) : error ? (
       <Box sx={{ textAlign: 'center', py: 2 }}>
        <Typography sx={{ fontSize: 12, color: '#ef4444', mb: 1 }}>{error}</Typography>
        <Button size="small" onClick={fetchStats} startIcon={<Refresh sx={{ fontSize: 14 }} />} sx={{ color: '#6366f1' }}>
         Retry
        </Button>
       </Box>
      ) : stats && (
       <>
        {/* Last Execution Time */}
        {lastExecutionTime && (
         <Box sx={{ mb: 2, p: 1.5, bgcolor: '#f0fdf4', borderRadius: 2, border: '1px solid #bbf7d0' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
           <AccessTime sx={{ fontSize: 14, color: '#22c55e' }} />
           <Typography sx={{ fontSize: 11, color: '#16a34a', fontWeight: 600 }}>
            Last Execution
           </Typography>
          </Box>
          <Typography sx={{ fontSize: 20, fontWeight: 700, color: '#166534', mt: 0.5 }}>
           {formatTime(lastExecutionTime / 1000)}
          </Typography>
         </Box>
        )}

        {isExecuting && (
         <Box sx={{ mb: 2, p: 1.5, bgcolor: '#f0f9ff', borderRadius: 2, border: '1px solid #bae6fd' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
           <CircularProgress size={12} sx={{ color: '#0284c7' }} />
           <Typography sx={{ fontSize: 11, color: '#0284c7', fontWeight: 600 }}>
            Currently executing...
           </Typography>
          </Box>
         </Box>
        )}

        {/* Stat Rows */}
        <StatRow
         icon={<Bolt sx={{ fontSize: 14 }} />}
         label="Executions Today"
         used={stats.usage?.executionsToday || 0}
         max={stats.limits?.maxDailyExecutions}
         remaining={stats.remaining?.dailyExecutions}
        />

        <StatRow
         icon={<AccessTime sx={{ fontSize: 14 }} />}
         label="Execution Time"
         used={formatTime(stats.usage?.executionTimeToday || 0)}
         max={formatTime(stats.limits?.maxExecutionTimePerDay)}
         remaining={formatTime(stats.remaining?.dailyExecutionTime)}
         percent={getUsagePercent(stats.usage?.executionTimeToday || 0, stats.limits?.maxExecutionTimePerDay)}
        />

        <StatRow
         icon={<SmartToy sx={{ fontSize: 14 }} />}
         label="AI Calls Today"
         used={stats.usage?.aiCallsToday || 0}
         max={stats.limits?.maxDailyAiCalls}
         remaining={stats.remaining?.dailyAiCalls}
        />

        <StatRow
         icon={<Folder sx={{ fontSize: 14 }} />}
         label="Workflows"
         used={stats.usage?.workflowCount || 0}
         max={stats.limits?.maxWorkflows}
         remaining={stats.remaining?.workflows}
        />

        <Divider sx={{ my: 1.5 }} />

        {/* Monthly Stats */}
        <Typography sx={{ fontSize: 10, color: '#64748b', fontWeight: 600, mb: 1, textTransform: 'uppercase', letterSpacing: 0.5 }}>
         This Month
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
         <Typography sx={{ fontSize: 11, color: '#64748b' }}>Executions</Typography>
         <Typography sx={{ fontSize: 11, color: '#1e293b', fontWeight: 600 }}>
          {stats.usage?.executionsThisMonth || 0} / {stats.limits?.maxMonthlyExecutions === -1 ? '∞' : stats.limits?.maxMonthlyExecutions}
         </Typography>
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
         <Typography sx={{ fontSize: 11, color: '#64748b' }}>Total Time</Typography>
         <Typography sx={{ fontSize: 11, color: '#1e293b', fontWeight: 600 }}>
          {formatTime(stats.usage?.executionTimeThisMonth || 0)}
         </Typography>
        </Box>

        {/* Upgrade prompt for free tier */}
        {stats.usage?.tier === 'free' && (
         <Box sx={{ mt: 2, p: 1.5, bgcolor: '#faf5ff', borderRadius: 2, border: '1px solid #e9d5ff', textAlign: 'center' }}>
          <TrendingUp sx={{ fontSize: 18, color: '#8b5cf6', mb: 0.5 }} />
          <Typography sx={{ fontSize: 11, color: '#7c3aed', mb: 1 }}>
           Upgrade for more executions
          </Typography>
          {onUpgrade && (
           <Button
            size="small"
            variant="contained"
            onClick={onUpgrade}
            sx={{
             bgcolor: '#8b5cf6',
             fontSize: 11,
             fontWeight: 600,
             px: 2,
             py: 0.5,
             borderRadius: 1.5,
             textTransform: 'none',
             '&:hover': { bgcolor: '#7c3aed' },
             color: '#fff'
            }}
           >
            Request Upgrade
           </Button>
          )}
         </Box>
        )}
       </>
      )}
     </Box>
    </Collapse>
   </Box>
  </Fade>
 );
}

// Stat Row Component - Light Theme
function StatRow({ icon, label, used, max, remaining, percent }) {
 const isUnlimited = max === -1 || max === 'Unlimited';
 const calculatedPercent = percent ?? (isUnlimited ? 0 : (used / max) * 100);

 const getColor = () => {
  if (isUnlimited) return '#22c55e';
  if (calculatedPercent >= 90) return '#ef4444';
  if (calculatedPercent >= 70) return '#f59e0b';
  return '#22c55e';
 };

 return (
  <Box sx={{ mb: 1.5 }}>
   <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
     <Box sx={{ color: '#94a3b8' }}>{icon}</Box>
     <Typography sx={{ fontSize: 11, color: '#64748b' }}>{label}</Typography>
    </Box>
    <Typography sx={{ fontSize: 11, color: '#1e293b', fontWeight: 600 }}>
     {typeof used === 'number' ? used : used} / {isUnlimited ? '∞' : max}
    </Typography>
   </Box>
   <LinearProgress
    variant="determinate"
    value={Math.min(100, calculatedPercent)}
    sx={{
     height: 4,
     borderRadius: 2,
     bgcolor: '#f1f5f9',
     '& .MuiLinearProgress-bar': {
      bgcolor: getColor(),
      borderRadius: 2,
     },
    }}
   />
   {remaining !== undefined && !isUnlimited && (
    <Typography sx={{ fontSize: 10, color: getColor(), mt: 0.25 }}>
     {remaining} remaining
    </Typography>
   )}
  </Box>
 );
}
