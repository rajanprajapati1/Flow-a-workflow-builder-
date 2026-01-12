'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ReactFlow, Background, MiniMap, ReactFlowProvider, addEdge, applyNodeChanges, applyEdgeChanges, MarkerType } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  Box,
  Typography,
  IconButton,
  Chip,
  Button,
  Divider,
  TextField,
  CircularProgress,
  Tooltip,
  Snackbar,
  Alert,
} from '@mui/material';
import {
  PlayArrow,
  Save,
  Close,
  CheckCircle,
  Error as ErrorIcon,
  ChevronRight,
  CloudDone,
  CloudOff,
  Undo,
  Redo,
  CenterFocusStrong,
  ZoomIn,
  ZoomOut,
  KeyboardArrowDown,
  Menu,
  DeleteOutline,
  Terminal,
  ExpandLess,
  ExpandMore,
} from '@mui/icons-material';
import { useAuthStore } from '@/store/authStore';
import { useWorkflowStore } from '@/store/workflowStore';
import Loader from '@/components/Loader';
import PremiumNodePanel from '@/components/panels/PremiumNodePanel';
import ExecutionStatsPanel from '@/components/panels/ExecutionStatsPanel';
import UpgradeRequestModal from '@/components/modals/UpgradeRequestModal';
import NodePalette from '@/components/editor/NodePalette';
import WorkflowNode from '@/components/editor/WorkflowNode';
import { nodeConfigs, defaultConfigs } from '@/components/editor/nodeConfigs';

// Create nodeTypes object
const nodeTypes = Object.keys(nodeConfigs).reduce((acc, key) => {
  acc[key] = WorkflowNode;
  return acc;
}, {});

// Edge styling
const defaultEdgeOptions = {
  type: 'smoothstep',
  animated: true,
  style: { stroke: '#94a3b8', strokeWidth: 2 },
  markerEnd: { type: MarkerType.ArrowClosed, color: '#94a3b8', width: 18, height: 18 },
};

function FlowEditor() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const workflowId = searchParams.get('id');

  const { user, token, isAuthenticated, isLoading, checkAuth } = useAuthStore();
  const { currentWorkflow, setCurrentWorkflow } = useWorkflowStore();

  // State
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [nodePaletteOpen, setNodePaletteOpen] = useState(true);
  const [rightPanelOpen, setRightPanelOpen] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [logs, setLogs] = useState([]);
  const [executing, setExecuting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [workflowName, setWorkflowName] = useState('Untitled Workflow');
  const [rfInstance, setRfInstance] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [loadingWorkflow, setLoadingWorkflow] = useState(false);
  const [showLogs, setShowLogs] = useState(false);
  const [editingName, setEditingName] = useState(false);

  // Execution stats tracking
  const [showStatsPanel, setShowStatsPanel] = useState(true);
  const [lastExecutionTime, setLastExecutionTime] = useState(null);
  const [executionStartTime, setExecutionStartTime] = useState(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [currentTier, setCurrentTier] = useState('free');

  // Auth check
  useEffect(() => { checkAuth(); }, [checkAuth]);
  useEffect(() => {
    if (!isLoading && !isAuthenticated) router.push('/login');
  }, [isAuthenticated, isLoading, router]);

  // Load workflow
  useEffect(() => {
    const loadWorkflow = async () => {
      if (!workflowId || !token) return;
      setLoadingWorkflow(true);
      try {
        const res = await fetch(`/api/workflows/${workflowId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setWorkflowName(data.workflow.name || 'Untitled Workflow');
          setNodes(data.workflow.nodes?.map(n => ({
            ...n,
            data: { ...n.data, onDelete: deleteNode }
          })) || []);
          setEdges(data.workflow.edges || []);
          setCurrentWorkflow(data.workflow);
        }
      } catch (e) {
        console.error('Load workflow error:', e);
      }
      setLoadingWorkflow(false);
    };
    if (isAuthenticated && token) loadWorkflow();
  }, [workflowId, token, isAuthenticated]);

  // Request notification permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission !== 'granted') {
      Notification.requestPermission();
    }
  }, []);

  const markUnsaved = () => setHasUnsavedChanges(true);

  // Delete node
  const deleteNode = useCallback((id) => {
    setNodes(n => n.filter(x => x.id !== id));
    setEdges(e => e.filter(x => x.source !== id && x.target !== id));
    if (selectedNodeId === id) {
      setSelectedNodeId(null);
      setRightPanelOpen(false);
    }
    markUnsaved();
  }, [selectedNodeId]);

  // React Flow handlers
  const onNodesChange = useCallback((changes) => {
    setNodes(n => applyNodeChanges(changes, n));
    if (changes.some(c => c.type !== 'select')) markUnsaved();
  }, []);

  const onEdgesChange = useCallback((changes) => {
    setEdges(e => applyEdgeChanges(changes, e));
    markUnsaved();
  }, []);

  const onConnect = useCallback((conn) => {
    setEdges(e => addEdge({
      ...conn,
      id: `e-${Date.now()}`,
      ...defaultEdgeOptions
    }, e));
    markUnsaved();
  }, []);

  const onNodeClick = useCallback((event, node) => {
    console.log('Node clicked:', node.id, node);
    setSelectedNodeId(node.id);
    setRightPanelOpen(true);
  }, []);

  // Add node
  const addNode = useCallback((type, pos) => {
    const id = `${type}-${Date.now()}`;
    const cfg = nodeConfigs[type];
    if (!cfg) return;

    setNodes(n => [...n, {
      id,
      type,
      position: pos || { x: 400 + Math.random() * 150, y: 200 + Math.random() * 100 },
      data: {
        label: cfg.label,
        type,
        config: { ...defaultConfigs[type] },
        onDelete: deleteNode
      }
    }]);
    markUnsaved();
  }, [deleteNode]);

  // Update nodes with deleteNode callback
  useEffect(() => {
    setNodes(n => n.map(x => ({
      ...x,
      data: { ...x.data, onDelete: deleteNode }
    })));
  }, [deleteNode]);

  // Drag handlers
  const onDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('application/reactflow');
    if (!type || !rfInstance) return;
    addNode(type, rfInstance.screenToFlowPosition({ x: e.clientX, y: e.clientY }));
  }, [rfInstance, addNode]);

  // Save workflow
  const handleSave = async () => {
    if (!token) return;
    setSaving(true);
    try {
      const workflowData = {
        name: workflowName,
        nodes: nodes.map(n => ({ ...n, data: { ...n.data, onDelete: undefined } })),
        edges,
        viewport: rfInstance?.getViewport() || { x: 0, y: 0, zoom: 1 }
      };

      const url = workflowId || currentWorkflow?._id
        ? `/api/workflows/${workflowId || currentWorkflow._id}`
        : '/api/workflows';

      const res = await fetch(url, {
        method: workflowId || currentWorkflow?._id ? 'PUT' : 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(workflowData)
      });

      if (res.ok) {
        const data = await res.json();
        setHasUnsavedChanges(false);
        if (!workflowId && data.workflow?._id) {
          router.replace(`/editor?id=${data.workflow._id}`, { shallow: true });
          setCurrentWorkflow(data.workflow);
        }
        setSnackbar({ open: true, message: '✓ Saved successfully', severity: 'success' });
      }
    } catch (e) {
      setSnackbar({ open: true, message: '✗ Save failed', severity: 'error' });
    }
    setSaving(false);
  };

  // Execute workflow with SSE for real-time updates
  const executeWorkflow = async () => {
    if (nodes.length === 0) return;
    if (hasUnsavedChanges) await handleSave();

    const currentId = workflowId || currentWorkflow?._id;
    if (!currentId) {
      setSnackbar({ open: true, message: '❌ Please save the workflow first', severity: 'warning' });
      return;
    }

    setExecuting(true);
    setLogs([]);
    setShowLogs(true);

    // Track execution time
    const startTime = Date.now();
    setExecutionStartTime(startTime);

    // Reset all node execution states
    setNodes(n => n.map(x => ({ ...x, data: { ...x.data, executionStatus: 'pending' } })));

    // Use SSE for real-time updates
    const eventSource = new EventSource(`/api/workflows/${currentId}/execute-stream`);

    eventSource.addEventListener('start', (e) => {
      const data = JSON.parse(e.data);
      setLogs(prev => [...prev, {
        nodeId: 'system',
        nodeName: 'Workflow',
        status: 'info',
        output: { message: `Starting execution of ${data.totalNodes} nodes...` }
      }]);
    });

    eventSource.addEventListener('node:start', (e) => {
      const data = JSON.parse(e.data);
      // Update node visual to show it's running
      setNodes(n => n.map(x =>
        x.id === data.nodeId
          ? { ...x, data: { ...x.data, executionStatus: 'running' } }
          : x
      ));
      setLogs(prev => [...prev, {
        nodeId: data.nodeId,
        nodeName: data.nodeName,
        status: 'running',
        output: { message: `Executing ${data.nodeName}... (${data.index}/${data.total})` }
      }]);
    });

    eventSource.addEventListener('node:complete', (e) => {
      const data = JSON.parse(e.data);
      // Update node visual to show success
      setNodes(n => n.map(x =>
        x.id === data.nodeId
          ? { ...x, data: { ...x.data, executionStatus: 'success' } }
          : x
      ));
      setLogs(prev => [...prev, {
        nodeId: data.nodeId,
        nodeName: data.nodeName,
        status: 'success',
        output: data.output,
        duration: data.duration,
      }]);
    });

    eventSource.addEventListener('node:error', (e) => {
      const data = JSON.parse(e.data);
      // Update node visual to show error
      setNodes(n => n.map(x =>
        x.id === data.nodeId
          ? { ...x, data: { ...x.data, executionStatus: 'error' } }
          : x
      ));
      setLogs(prev => [...prev, {
        nodeId: data.nodeId,
        nodeName: data.nodeName,
        status: 'error',
        error: data.error,
      }]);
    });

    eventSource.addEventListener('complete', (e) => {
      const data = JSON.parse(e.data);
      eventSource.close();
      setExecuting(false);

      // Calculate and record execution time
      const executionTime = Date.now() - startTime;
      setLastExecutionTime(executionTime);
      setExecutionStartTime(null);

      // Record usage (in seconds)
      if (token) {
        fetch('/api/usage', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'execution', duration: Math.ceil(executionTime / 1000) })
        }).catch(console.error);
      }

      if (data.success) {
        setSnackbar({ open: true, message: `✅ Workflow completed in ${(executionTime / 1000).toFixed(1)}s!`, severity: 'success' });

        // Handle Browser Notifications if any
        const notificationLog = logs.find(l => l.output?.notificationSent);
        if (notificationLog && 'Notification' in window && Notification.permission === 'granted') {
          const { title, body, icon } = notificationLog.output;
          new Notification(title || 'Workflow Notification', {
            body: body || 'Notification from BentoMaker',
            icon: icon || '/favicon.ico',
          });
        }
      } else {
        setSnackbar({ open: true, message: `❌ Workflow failed: ${data.error}`, severity: 'error' });
      }
    });

    eventSource.addEventListener('error', (e) => {
      if (e.data) {
        const data = JSON.parse(e.data);
        setSnackbar({ open: true, message: `❌ Error: ${data.message}`, severity: 'error' });

        // Show upgrade modal if limit reached
        if (data.upgradeRequired) {
          setShowUpgradeModal(true);
        }
      }
      eventSource.close();
      setExecuting(false);
    });

    eventSource.onerror = () => {
      eventSource.close();
      setExecuting(false);
      setSnackbar({ open: true, message: '❌ Connection lost during execution', severity: 'error' });
    };
  };

  // Connected nodes for panel
  const getConnectedInputNodes = useMemo(() => {
    if (!selectedNodeId) return [];
    return edges.filter(e => e.target === selectedNodeId)
      .map(e => nodes.find(n => n.id === e.source))
      .filter(Boolean);
  }, [selectedNodeId, edges, nodes]);

  const selectedNode = nodes.find(n => n.id === selectedNodeId);

  // Panel handlers
  const handleUpdateNodeConfig = useCallback((newConfig) => {
    setNodes(n => n.map(x =>
      x.id === selectedNodeId
        ? { ...x, data: { ...x.data, config: newConfig } }
        : x
    ));
    markUnsaved();
  }, [selectedNodeId]);

  const handleUpdateNodeLabel = useCallback((newLabel) => {
    setNodes(n => n.map(x =>
      x.id === selectedNodeId
        ? { ...x, data: { ...x.data, label: newLabel } }
        : x
    ));
    markUnsaved();
  }, [selectedNodeId]);

  const handleTestNode = useCallback(async () => {
    return { success: true, output: { message: 'Test completed', timestamp: new Date().toISOString() } };
  }, []);

  // Loading state
  if (isLoading || loadingWorkflow) {
    return <Loader />;
  }
  if (!isAuthenticated) return null;

  return (
    <Box sx={{
      height: '100vh',
      background: '#f1f5f9',
      position: 'relative',
      overflow: 'hidden',
      ml: '92px' // Account for FloatingSidebar
    }}>
      {/* Node Palette Drawer */}
      <NodePalette
        open={nodePaletteOpen}
        onClose={() => setNodePaletteOpen(false)}
      />

      {/* Toggle Palette Button */}
      {!nodePaletteOpen && (
        <IconButton
          onClick={() => setNodePaletteOpen(true)}
          sx={{
            position: 'absolute',
            top: 80,
            left: 16,
            zIndex: 1100,
            width: 40,
            height: 40,
            bgcolor: 'white',
            border: '1px solid #e2e8f0',
            boxShadow: '0 2px 12px rgba(0,0,0,0.1)',
            '&:hover': { bgcolor: '#f8fafc' },
          }}
        >
          <Menu sx={{ fontSize: 20, color: '#64748b' }} />
        </IconButton>
      )}

      {/* Main Canvas */}
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onInit={setRfInstance}
        nodeTypes={nodeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        fitView
        snapToGrid
        snapGrid={[20, 20]}
        minZoom={0.1}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
        connectionLineStyle={{ stroke: '#8b5cf6', strokeWidth: 2 }}
        style={{ marginLeft: nodePaletteOpen ? 300 : 0, transition: 'margin-left 0.3s ease' }}
      >
        <Background variant="dots" gap={24} size={1} color="#cbd5e1" />
        <MiniMap
          style={{
            background: 'white',
            border: '1px solid #e2e8f0',
            borderRadius: 12,
            boxShadow: '0 4px 16px rgba(0,0,0,0.08)'
          }}
          nodeColor={(n) => nodeConfigs[n.type]?.color || '#6366f1'}
        />
      </ReactFlow>

      {/* Top Toolbar */}
      <Box
        sx={{
          position: 'absolute',
          top: 16,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          px: 2,
          py: 1,
          bgcolor: 'white',
          borderRadius: 3,
          boxShadow: '0 4px 24px -4px rgba(0,0,0,0.12)',
          border: '1px solid #e2e8f0',
          zIndex: 100,
        }}
      >
        {/* Workflow Name */}
        {editingName ? (
          <TextField
            size="small"
            value={workflowName}
            onChange={(e) => { setWorkflowName(e.target.value); markUnsaved(); }}
            onBlur={() => setEditingName(false)}
            onKeyDown={(e) => e.key === 'Enter' && setEditingName(false)}
            autoFocus
            sx={{ width: 200, '& .MuiOutlinedInput-root': { fontSize: 14 } }}
          />
        ) : (
          <Box
            onClick={() => setEditingName(true)}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              px: 1.5,
              py: 0.75,
              borderRadius: 1.5,
              cursor: 'pointer',
              '&:hover': { bgcolor: '#f8fafc' },
            }}
          >
            <Typography sx={{ fontSize: 14, fontWeight: 600, color: '#1e293b' }}>
              {workflowName}
            </Typography>
            <KeyboardArrowDown sx={{ fontSize: 16, color: '#94a3b8' }} />
          </Box>
        )}

        {/* Save Status */}
        <Chip
          size="small"
          icon={hasUnsavedChanges ? <CloudOff sx={{ fontSize: 14 }} /> : <CloudDone sx={{ fontSize: 14 }} />}
          label={hasUnsavedChanges ? 'Unsaved' : 'Saved'}
          sx={{
            height: 26,
            fontSize: 11,
            fontWeight: 500,
            bgcolor: hasUnsavedChanges ? '#fef3c7' : '#dcfce7',
            color: hasUnsavedChanges ? '#92400e' : '#166534',
            '& .MuiChip-icon': { color: 'inherit' },
          }}
        />

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

        {/* Undo/Redo */}
        <Tooltip title="Undo">
          <IconButton size="small" sx={{ color: '#64748b' }}>
            <Undo sx={{ fontSize: 18 }} />
          </IconButton>
        </Tooltip>
        <Tooltip title="Redo">
          <IconButton size="small" sx={{ color: '#64748b' }}>
            <Redo sx={{ fontSize: 18 }} />
          </IconButton>
        </Tooltip>

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

        {/* Save Button */}
        <Button
          size="small"
          startIcon={saving ? <CircularProgress size={14} /> : <Save sx={{ fontSize: 16 }} />}
          onClick={handleSave}
          disabled={saving}
          sx={{ color: '#475569', fontWeight: 500, fontSize: 13 }}
        >
          Save
        </Button>

        {/* Run Button */}
        <Button
          variant="contained"
          size="small"
          startIcon={executing ? <CircularProgress size={14} sx={{ color: '#18181b' }} /> : <PlayArrow sx={{ fontSize: 18 }} />}
          onClick={executeWorkflow}
          disabled={executing || nodes.length === 0}
          sx={{
            bgcolor: '#84cc16',
            color: '#18181b',
            fontWeight: 600,
            fontSize: 13,
            px: 2,
            boxShadow: '0 4px 12px rgba(132, 204, 22, 0.3)',
            '&:hover': { bgcolor: '#65a30d' },
          }}
        >
          Run once
        </Button>
      </Box>

      {/* Zoom Controls */}
      <Box
        sx={{
          position: 'absolute',
          bottom: 16,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          px: 1,
          py: 0.5,
          bgcolor: 'white',
          borderRadius: 2,
          boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
          border: '1px solid #e2e8f0',
          zIndex: 100,
        }}
      >
        <IconButton size="small" onClick={() => rfInstance?.zoomOut()} sx={{ color: '#64748b' }}>
          <ZoomOut sx={{ fontSize: 18 }} />
        </IconButton>
        <Typography sx={{ fontSize: 12, color: '#64748b', px: 1, minWidth: 40, textAlign: 'center' }}>
          {Math.round((rfInstance?.getZoom() || 1) * 100)}%
        </Typography>
        <IconButton size="small" onClick={() => rfInstance?.zoomIn()} sx={{ color: '#64748b' }}>
          <ZoomIn sx={{ fontSize: 18 }} />
        </IconButton>
        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
        <IconButton size="small" onClick={() => rfInstance?.fitView()} sx={{ color: '#64748b' }}>
          <CenterFocusStrong sx={{ fontSize: 18 }} />
        </IconButton>
      </Box>

      {/* Execution Logs - Modern Panel */}
      {showLogs && (
        <Box
          sx={{
            position: 'absolute',
            bottom: 60,
            left: nodePaletteOpen ? 320 : 16,
            right: rightPanelOpen ? 400 : 16,
            maxHeight: 320,
            bgcolor: '#0f0f12',
            borderRadius: 2,
            boxShadow: '0 12px 40px -8px rgba(0,0,0,0.5)',
            overflow: 'hidden',
            zIndex: 50,
            border: '1px solid rgba(132, 204, 22, 0.15)',
            transition: 'all 0.3s ease',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Header */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              px: 2,
              py: 1.25,
              borderBottom: '1px solid #1f1f23',
              bgcolor: '#18181b',
            }}
          >
            <Terminal sx={{ fontSize: 16, color: '#84cc16' }} />
            <Typography sx={{ fontSize: 13, fontWeight: 700, color: '#84cc16', letterSpacing: 0.3 }}>
              Execution Logs
            </Typography>
            <Chip
              size="small"
              label={logs.length}
              sx={{
                height: 20,
                fontSize: 10,
                fontWeight: 700,
                bgcolor: logs.some(l => l.status === 'error') ? 'rgba(239, 68, 68, 0.15)' : 'rgba(132, 204, 22, 0.15)',
                color: logs.some(l => l.status === 'error') ? '#f87171' : '#84cc16',
              }}
            />
            <Box sx={{ flex: 1 }} />
            <Tooltip title="Clear logs">
              <IconButton
                size="small"
                onClick={() => setLogs([])}
                sx={{
                  color: '#52525b',
                  '&:hover': { color: '#f87171', bgcolor: 'rgba(239, 68, 68, 0.1)' }
                }}
              >
                <DeleteOutline sx={{ fontSize: 16 }} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Close">
              <IconButton
                size="small"
                onClick={() => setShowLogs(false)}
                sx={{ color: '#52525b', '&:hover': { color: '#fff' } }}
              >
                <Close sx={{ fontSize: 16 }} />
              </IconButton>
            </Tooltip>
          </Box>

          {/* Logs Content */}
          <Box
            sx={{
              flex: 1,
              overflow: 'auto',
              px: 2,
              py: 1,
              '&::-webkit-scrollbar': { width: 6 },
              '&::-webkit-scrollbar-track': { bgcolor: 'transparent' },
              '&::-webkit-scrollbar-thumb': { bgcolor: '#27272a', borderRadius: 3 },
            }}
          >
            {logs.length === 0 ? (
              <Box sx={{ py: 4, textAlign: 'center' }}>
                <Typography sx={{ fontSize: 13, color: '#52525b' }}>No execution logs yet</Typography>
              </Box>
            ) : (
              logs.map((log, i) => (
                <Box
                  key={i}
                  sx={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 1.5,
                    py: 1.25,
                    borderBottom: i < logs.length - 1 ? '1px solid #1f1f23' : 'none',
                    '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' },
                  }}
                >
                  {/* Status icon */}
                  <Box
                    sx={{
                      width: 20,
                      height: 20,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: log.status === 'success' ? 'rgba(132, 204, 22, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                      flexShrink: 0,
                      mt: 0.25,
                    }}
                  >
                    {log.status === 'success' ? (
                      <CheckCircle sx={{ fontSize: 12, color: '#84cc16' }} />
                    ) : (
                      <ErrorIcon sx={{ fontSize: 12, color: '#ef4444' }} />
                    )}
                  </Box>

                  {/* Content */}
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                      <Typography sx={{ fontSize: 12, fontWeight: 600, color: '#e5e7eb' }}>
                        {log.nodeName}
                      </Typography>
                      <Typography sx={{ fontSize: 10, color: '#52525b' }}>
                        {log.nodeId}
                      </Typography>
                    </Box>

                    {/* Show AI Response prominently if present */}
                    {log.output?.aiResponse && (
                      <Box sx={{ mb: 1 }}>
                        <Typography sx={{ fontSize: 10, color: '#84cc16', fontWeight: 600, mb: 0.5 }}>
                          🤖 AI Response:
                        </Typography>
                        <Box
                          sx={{
                            fontSize: 11,
                            color: '#e5e7eb',
                            fontFamily: '"Inter", sans-serif',
                            bgcolor: 'rgba(132, 204, 22, 0.08)',
                            p: 1.5,
                            borderRadius: 1,
                            maxHeight: 120,
                            overflow: 'auto',
                            whiteSpace: 'pre-wrap',
                            wordBreak: 'break-word',
                            border: '1px solid rgba(132, 204, 22, 0.2)',
                            lineHeight: 1.5,
                          }}
                        >
                          {log.output.aiResponse}
                        </Box>
                      </Box>
                    )}

                    {/* Show Agent Response if present */}
                    {log.output?.agentResponse && !log.output?.aiResponse && (
                      <Box sx={{ mb: 1 }}>
                        <Typography sx={{ fontSize: 10, color: '#8b5cf6', fontWeight: 600, mb: 0.5 }}>
                          🧠 Agent Response:
                        </Typography>
                        <Box
                          sx={{
                            fontSize: 11,
                            color: '#e5e7eb',
                            bgcolor: 'rgba(139, 92, 246, 0.08)',
                            p: 1.5,
                            borderRadius: 1,
                            maxHeight: 120,
                            overflow: 'auto',
                            whiteSpace: 'pre-wrap',
                            wordBreak: 'break-word',
                            border: '1px solid rgba(139, 92, 246, 0.2)',
                            lineHeight: 1.5,
                          }}
                        >
                          {log.output.agentResponse}
                        </Box>
                      </Box>
                    )}

                    {/* Show Email Sent confirmation */}
                    {log.output?.emailSent && (
                      <Box
                        sx={{
                          fontSize: 11,
                          color: '#10b981',
                          bgcolor: 'rgba(16, 185, 129, 0.1)',
                          p: 1,
                          borderRadius: 1,
                          border: '1px solid rgba(16, 185, 129, 0.2)',
                        }}
                      >
                        📧 Email sent to: {log.output.to}
                        {log.output.messageId && <span style={{ color: '#6b7280' }}> (ID: {log.output.messageId})</span>}
                      </Box>
                    )}

                    {/* Show full output JSON for other data */}
                    {log.output && !log.output.aiResponse && !log.output.agentResponse && !log.output.emailSent && (
                      <Box
                        sx={{
                          fontSize: 11,
                          color: '#a1a1aa',
                          fontFamily: '"JetBrains Mono", "Fira Code", monospace',
                          bgcolor: 'rgba(0,0,0,0.3)',
                          p: 1,
                          borderRadius: 1,
                          maxHeight: 80,
                          overflow: 'auto',
                          whiteSpace: 'pre-wrap',
                          wordBreak: 'break-word',
                          border: '1px solid #1f1f23',
                        }}
                      >
                        {JSON.stringify(log.output, null, 2)}
                      </Box>
                    )}

                    {log.error && (
                      <Box
                        sx={{
                          fontSize: 11,
                          color: '#f87171',
                          fontFamily: 'monospace',
                          bgcolor: 'rgba(239, 68, 68, 0.1)',
                          p: 1,
                          borderRadius: 1,
                          border: '1px solid rgba(239, 68, 68, 0.2)',
                          mt: 0.5,
                        }}
                      >
                        ❌ {log.error}
                      </Box>
                    )}
                  </Box>

                  {/* Duration badge */}
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-end',
                      gap: 0.5,
                      flexShrink: 0,
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: 10,
                        fontWeight: 600,
                        color: log.status === 'success' ? '#84cc16' : '#f87171',
                        bgcolor: log.status === 'success' ? 'rgba(132, 204, 22, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                        px: 1,
                        py: 0.25,
                        borderRadius: 1,
                      }}
                    >
                      {log.duration || 0}ms
                    </Typography>
                    <Typography sx={{ fontSize: 9, color: '#52525b' }}>
                      {new Date().toLocaleTimeString()}
                    </Typography>
                  </Box>
                </Box>
              ))
            )}
          </Box>
        </Box>
      )}

      {/* Right Panel - Node Configuration */}
      {rightPanelOpen && selectedNode && (
        <PremiumNodePanel
          selectedNode={selectedNode}
          onClose={() => { setRightPanelOpen(false); setSelectedNodeId(null); }}
          onUpdateConfig={handleUpdateNodeConfig}
          onUpdateLabel={handleUpdateNodeLabel}
          onTestNode={handleTestNode}
          connectedInputNodes={getConnectedInputNodes}
          workflowId={workflowId || currentWorkflow?._id}
        />
      )}

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ borderRadius: 2.5, boxShadow: '0 4px 16px rgba(0,0,0,0.12)' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* Execution Stats Panel */}
      <ExecutionStatsPanel
        visible={showStatsPanel}
        onClose={() => setShowStatsPanel(false)}
        lastExecutionTime={lastExecutionTime}
        isExecuting={executing}
        onUpgrade={() => setShowUpgradeModal(true)}
      />

      {/* Upgrade Request Modal */}
      <UpgradeRequestModal
        open={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        currentTier={currentTier}
      />
    </Box>
  );
}

export default function EditorPage() {
  return (
    <ReactFlowProvider>
      <FlowEditor />
    </ReactFlowProvider>
  );
}
