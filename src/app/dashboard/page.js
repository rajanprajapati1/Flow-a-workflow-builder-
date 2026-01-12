'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActionArea,
  Button,
  IconButton,
  Chip,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  TextField,
  InputAdornment,
  Divider,
  Skeleton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tooltip,
  Snackbar,
  Alert,
} from '@mui/material';
import {
  Add,
  Search,
  MoreVert,
  Edit,
  Delete,
  PlayArrow,
  CheckCircle,
  AccountTree,
  TrendingUp,
  Refresh,
  AccessTime,
  Speed,
  SmartToy,
  Email,
  Webhook,
  Timer,
  Schedule,
  Notifications,
  Http,
} from '@mui/icons-material';
import { useAuthStore } from '@/store/authStore';
import { useWorkflowStore } from '@/store/workflowStore';

const nodeIcons = {
  trigger: PlayArrow,
  schedule: Schedule,
  webhook: Webhook,
  aiChat: SmartToy,
  email: Email,
  httpRequest: Http,
  notification: Notifications,
  transform: AccountTree,
  condition: AccountTree,
  delay: Timer,
};

const nodeColors = {
  trigger: '#10b981',
  schedule: '#f43f5e',
  webhook: '#f97316',
  aiChat: '#8b5cf6',
  email: '#3b82f6',
  httpRequest: '#06b6d4',
  notification: '#ec4899',
  transform: '#10b981',
  condition: '#eab308',
  delay: '#a855f7',
};

const formatTimeAgo = (date) => {
  if (!date) return 'Never';
  const now = new Date();
  const diff = now - new Date(date);
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return new Date(date).toLocaleDateString();
};

export default function DashboardPage() {
  const router = useRouter();
  const { user, token, isAuthenticated, isLoading, checkAuth } = useAuthStore();
  const { setCurrentWorkflow, clearWorkflow } = useWorkflowStore();

  const [workflows, setWorkflows] = useState([]);
  const [loadingWorkflows, setLoadingWorkflows] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedWorkflow, setSelectedWorkflow] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [runningWorkflows, setRunningWorkflows] = useState(new Set());

  useEffect(() => { checkAuth(); }, [checkAuth]);
  useEffect(() => { if (!isLoading && !isAuthenticated) router.push('/login'); }, [isAuthenticated, isLoading, router]);

  const fetchWorkflows = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/workflows', { headers: { 'Authorization': `Bearer ${token}` } });
      if (res.ok) {
        const data = await res.json();
        setWorkflows(data.workflows || []);
      }
    } catch (error) {
      console.error('Error fetching workflows:', error);
    } finally {
      setLoadingWorkflows(false);
    }
  }, [token]);

  useEffect(() => {
    if (isAuthenticated && token) fetchWorkflows();
  }, [isAuthenticated, token, fetchWorkflows]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchWorkflows();
    setIsRefreshing(false);
    setSnackbar({ open: true, message: '✓ Refreshed', severity: 'success' });
  };

  const handleCreateWorkflow = () => {
    clearWorkflow();
    router.push('/editor');
  };

  const handleOpenWorkflow = (workflow) => {
    setCurrentWorkflow(workflow);
    router.push(`/editor?id=${workflow._id}`);
  };

  const handleDeleteWorkflow = async () => {
    if (!selectedWorkflow) return;
    try {
      const res = await fetch(`/api/workflows/${selectedWorkflow._id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (res.ok) {
        setWorkflows(workflows.filter((w) => w._id !== selectedWorkflow._id));
        setSnackbar({ open: true, message: '✓ Deleted', severity: 'success' });
      }
    } catch (error) {
      setSnackbar({ open: true, message: '✗ Error', severity: 'error' });
    }
    setDeleteDialogOpen(false);
    setAnchorEl(null);
  };

  const handleRunWorkflow = async (workflow) => {
    setRunningWorkflows(prev => new Set([...prev, workflow._id]));
    setAnchorEl(null);
    try {
      const res = await fetch(`/api/workflows/${workflow._id}/execute`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: {} }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSnackbar({ open: true, message: `✓ "${workflow.name}" executed`, severity: 'success' });
        await fetchWorkflows();
      } else {
        setSnackbar({ open: true, message: `✗ Failed`, severity: 'error' });
      }
    } catch (error) {
      setSnackbar({ open: true, message: '✗ Error', severity: 'error' });
    }
    setRunningWorkflows(prev => { const next = new Set(prev); next.delete(workflow._id); return next; });
  };

  const filteredWorkflows = workflows.filter((w) =>
    w.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    w.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const stats = {
    total: workflows.length,
    active: workflows.filter((w) => w.status === 'active').length,
    totalExecutions: workflows.reduce((sum, w) => sum + (w.executionCount || 0), 0),
    avgSuccessRate: workflows.length > 0 && workflows.some(w => w.executionCount > 0)
      ? (workflows.reduce((sum, w) => sum + (w.successRate || 0), 0) / workflows.filter(w => w.executionCount > 0).length).toFixed(1)
      : 0,
  };

  if (isLoading) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#f1f5f9' }}>
        <Box sx={{ width: 48, height: 48, borderRadius: 2, bgcolor: '#6366f1', animation: 'pulse 1.5s infinite' }} />
      </Box>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f1f5f9', pl: '92px' }}>
      {/* Main Content - Offset for floating sidebar */}
      <Box sx={{ py: 4, px: 3 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#1e293b', mb: 0.5 }}>
              Welcome back, {user?.name?.split(' ')[0] || 'User'} 👋
            </Typography>
            <Typography sx={{ color: '#64748b' }}>
              {stats.total > 0 ? `${stats.active} active workflows • ${stats.totalExecutions} total executions` : 'Create your first workflow to get started'}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <TextField
              size="small"
              placeholder="Search workflows..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: <InputAdornment position="start"><Search sx={{ color: '#94a3b8', fontSize: 20 }} /></InputAdornment>,
              }}
              sx={{
                width: 280,
                '& .MuiOutlinedInput-root': {
                  bgcolor: 'white',
                  borderRadius: 2.5,
                  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                },
              }}
            />
            <Tooltip title="Refresh">
              <IconButton
                onClick={handleRefresh}
                sx={{
                  bgcolor: 'white',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                  borderRadius: 2,
                  '&:hover': { bgcolor: '#f8fafc' },
                  animation: isRefreshing ? 'spin 1s linear infinite' : 'none',
                  '@keyframes spin': { from: { transform: 'rotate(0deg)' }, to: { transform: 'rotate(360deg)' } },
                }}
              >
                <Refresh sx={{ fontSize: 20, color: '#64748b' }} />
              </IconButton>
            </Tooltip>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={handleCreateWorkflow}
              sx={{
                bgcolor: '#84cc16',
                borderRadius: 2.5,
                px: 2.5,
                color: '#18181b',
                fontWeight: 600,
                boxShadow: '0 4px 14px rgba(132, 204, 22, 0.35)',
                '&:hover': { bgcolor: '#65a30d', boxShadow: '0 6px 20px rgba(132, 204, 22, 0.45)' },
              }}
            >
              New Workflow
            </Button>
          </Box>
        </Box>

        {/* Stats Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {[
            { label: 'Total Workflows', value: stats.total, icon: AccountTree, color: '#6366f1', bg: '#eef2ff' },
            { label: 'Active', value: stats.active, icon: CheckCircle, color: '#10b981', bg: '#ecfdf5' },
            { label: 'Total Executions', value: stats.totalExecutions.toLocaleString(), icon: TrendingUp, color: '#3b82f6', bg: '#eff6ff' },
            { label: 'Success Rate', value: stats.avgSuccessRate > 0 ? `${stats.avgSuccessRate}%` : '-', icon: Speed, color: '#f59e0b', bg: '#fffbeb' },
          ].map((stat) => (
            <Grid key={stat.label} size={{ xs: 6, lg: 3 }}>
              <Card
                sx={{
                  bgcolor: 'white',
                  borderRadius: 3,
                  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                  border: '1px solid rgba(0,0,0,0.03)',
                  transition: 'all 0.2s ease',
                  '&:hover': { boxShadow: '0 8px 24px rgba(0,0,0,0.08)', transform: 'translateY(-2px)' },
                }}
              >
                <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2.5, p: 3 }}>
                  <Box sx={{ width: 52, height: 52, borderRadius: 2.5, bgcolor: stat.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <stat.icon sx={{ color: stat.color, fontSize: 24 }} />
                  </Box>
                  <Box>
                    <Typography sx={{ color: '#64748b', fontSize: 13, fontWeight: 500 }}>{stat.label}</Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: '#1e293b' }}>{stat.value}</Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Workflows */}
        <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e293b' }}>Workflows</Typography>
          <Chip label={`${filteredWorkflows.length}`} size="small" sx={{ bgcolor: '#e2e8f0', color: '#475569', fontWeight: 600, fontSize: 12 }} />
        </Box>

        <Grid container spacing={3}>
          {/* Create Card */}
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
            <Card
              sx={{
                height: 220,
                bgcolor: 'white',
                border: '2px dashed #e2e8f0',
                borderRadius: 3,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                '&:hover': { borderColor: '#84cc16', bgcolor: '#f7fee7', transform: 'translateY(-2px)' },
              }}
              onClick={handleCreateWorkflow}
            >
              <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1.5 }}>
                <Box sx={{ width: 60, height: 60, borderRadius: 3, bgcolor: '#ecfccb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Add sx={{ fontSize: 28, color: '#84cc16' }} />
                </Box>
                <Typography sx={{ color: '#65a30d', fontWeight: 600, fontSize: 15 }}>Create Workflow</Typography>
                <Typography sx={{ color: '#94a3b8', fontSize: 12, textAlign: 'center' }}>Build automations with AI</Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Loading */}
          {loadingWorkflows && [1, 2, 3].map((i) => (
            <Grid key={i} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
              <Card sx={{ height: 220, bgcolor: 'white', borderRadius: 3 }}>
                <CardContent sx={{ p: 3 }}>
                  <Skeleton variant="text" width="60%" height={24} />
                  <Skeleton variant="text" width="100%" />
                  <Skeleton variant="text" width="80%" />
                  <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
                    <Skeleton variant="circular" width={24} height={24} />
                    <Skeleton variant="circular" width={24} height={24} />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}

          {/* Workflow Cards */}
          {!loadingWorkflows && filteredWorkflows.map((workflow) => (
            <Grid key={workflow._id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
              <Card
                sx={{
                  height: 220,
                  bgcolor: 'white',
                  borderRadius: 3,
                  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                  border: '1px solid rgba(0,0,0,0.03)',
                  transition: 'all 0.2s ease',
                  '&:hover': { boxShadow: '0 12px 32px rgba(0,0,0,0.1)', transform: 'translateY(-4px)' },
                }}
              >
                <CardActionArea onClick={() => handleOpenWorkflow(workflow)} sx={{ height: '100%' }}>
                  <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column', p: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography sx={{ fontWeight: 600, color: '#1e293b', fontSize: 15, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                        {workflow.name}
                      </Typography>
                      <IconButton size="small" onClick={(e) => { e.stopPropagation(); setAnchorEl(e.currentTarget); setSelectedWorkflow(workflow); }} sx={{ ml: 1 }}>
                        <MoreVert sx={{ fontSize: 18, color: '#94a3b8' }} />
                      </IconButton>
                    </Box>

                    <Typography sx={{ color: '#64748b', fontSize: 13, flex: 1, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                      {workflow.description || 'No description'}
                    </Typography>

                    <Box sx={{ display: 'flex', gap: 0.5, my: 1.5 }}>
                      {workflow.nodes?.slice(0, 4).map((node, i) => {
                        const Icon = nodeIcons[node.type] || AccountTree;
                        const color = nodeColors[node.type] || '#6366f1';
                        return (
                          <Box key={i} sx={{ width: 26, height: 26, borderRadius: 1.5, bgcolor: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Icon sx={{ fontSize: 13, color }} />
                          </Box>
                        );
                      })}
                      {(workflow.nodes?.length || 0) > 4 && (
                        <Box sx={{ width: 26, height: 26, borderRadius: 1.5, bgcolor: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Typography sx={{ fontSize: 10, color: '#64748b', fontWeight: 600 }}>+{workflow.nodes.length - 4}</Typography>
                        </Box>
                      )}
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Chip size="small" label={workflow.status} sx={{
                        height: 22,
                        fontSize: 10,
                        fontWeight: 600,
                        bgcolor: workflow.status === 'active' ? '#dcfce7' : workflow.status === 'paused' ? '#fef3c7' : '#f1f5f9',
                        color: workflow.status === 'active' ? '#166534' : workflow.status === 'paused' ? '#92400e' : '#64748b',
                      }} />
                      <Typography sx={{ fontSize: 11, color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <AccessTime sx={{ fontSize: 12 }} />
                        {formatTimeAgo(workflow.lastExecutedAt)}
                      </Typography>
                    </Box>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Menu */}
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)} slotProps={{ paper: { sx: { borderRadius: 2.5, boxShadow: '0 8px 24px rgba(0,0,0,0.12)', minWidth: 160 } } }}>
        <MenuItem onClick={() => { handleOpenWorkflow(selectedWorkflow); setAnchorEl(null); }}>
          <ListItemIcon><Edit sx={{ fontSize: 18 }} /></ListItemIcon>
          <ListItemText>Edit</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => handleRunWorkflow(selectedWorkflow)}>
          <ListItemIcon><PlayArrow sx={{ fontSize: 18, color: '#10b981' }} /></ListItemIcon>
          <ListItemText sx={{ '& .MuiTypography-root': { color: '#10b981' } }}>Run</ListItemText>
        </MenuItem>
        <Divider sx={{ my: 0.5 }} />
        <MenuItem onClick={() => { setDeleteDialogOpen(true); }}>
          <ListItemIcon><Delete sx={{ fontSize: 18, color: '#ef4444' }} /></ListItemIcon>
          <ListItemText sx={{ '& .MuiTypography-root': { color: '#ef4444' } }}>Delete</ListItemText>
        </MenuItem>
      </Menu>

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} slotProps={{ paper: { sx: { borderRadius: 3 } } }}>
        <DialogTitle sx={{ fontWeight: 600 }}>Delete Workflow</DialogTitle>
        <DialogContent>
          <Typography>Delete "{selectedWorkflow?.name}"? This cannot be undone.</Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDeleteDialogOpen(false)} sx={{ borderRadius: 2 }}>Cancel</Button>
          <Button onClick={handleDeleteWorkflow} color="error" variant="contained" sx={{ borderRadius: 2 }}>Delete</Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ ...snackbar, open: false })} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ borderRadius: 2.5, boxShadow: '0 4px 16px rgba(0,0,0,0.12)' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
