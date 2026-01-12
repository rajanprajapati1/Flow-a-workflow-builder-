'use client';

import { useCallback, useRef, useState, useEffect } from 'react';
import {
 ReactFlow,
 Background,
 Controls,
 MiniMap,
 useReactFlow,
 ReactFlowProvider,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Box, Typography, Chip } from '@mui/material';
import CustomNode from '@/components/nodes/CustomNode';
import { useWorkflowStore } from '@/store/workflowStore';

const nodeTypes = {
 trigger: CustomNode,
 aiChat: CustomNode,
 email: CustomNode,
 webhook: CustomNode,
 condition: CustomNode,
 delay: CustomNode,
 notification: CustomNode,
 httpRequest: CustomNode,
 transform: CustomNode,
 database: CustomNode,
 schedule: CustomNode,
 filter: CustomNode,
 merge: CustomNode,
 split: CustomNode,
};

const defaultEdgeOptions = {
 type: 'smoothstep',
 animated: true,
 style: {
  stroke: '#6366f1',
  strokeWidth: 2,
 },
};

function FlowEditor() {
 const reactFlowWrapper = useRef(null);
 const { screenToFlowPosition, fitView } = useReactFlow();
 const [showGuide, setShowGuide] = useState(true);

 const {
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onConnect,
  addNode,
  viewport,
  setViewport,
 } = useWorkflowStore();

 useEffect(() => {
  if (nodes.length > 0) {
   setShowGuide(false);
  }
 }, [nodes]);

 const onDragOver = useCallback((event) => {
  event.preventDefault();
  event.dataTransfer.dropEffect = 'move';
 }, []);

 const onDrop = useCallback(
  (event) => {
   event.preventDefault();

   const type = event.dataTransfer.getData('application/reactflow');
   if (!type) return;

   const position = screenToFlowPosition({
    x: event.clientX,
    y: event.clientY,
   });

   addNode(type, position);
   setShowGuide(false);
  },
  [screenToFlowPosition, addNode]
 );

 const onMoveEnd = useCallback(
  (event, viewportData) => {
   setViewport(viewportData);
  },
  [setViewport]
 );

 return (
  <Box
   ref={reactFlowWrapper}
   sx={{
    width: '100%',
    height: '100%',
    position: 'relative',
   }}
  >
   <ReactFlow
    nodes={nodes}
    edges={edges}
    onNodesChange={onNodesChange}
    onEdgesChange={onEdgesChange}
    onConnect={onConnect}
    onDrop={onDrop}
    onDragOver={onDragOver}
    onMoveEnd={onMoveEnd}
    nodeTypes={nodeTypes}
    defaultEdgeOptions={defaultEdgeOptions}
    defaultViewport={viewport}
    fitView={nodes.length > 0}
    snapToGrid
    snapGrid={[15, 15]}
    deleteKeyCode={['Backspace', 'Delete']}
    multiSelectionKeyCode="Shift"
    selectionOnDrag
    panOnScroll
    zoomOnScroll
    zoomOnDoubleClick
    minZoom={0.2}
    maxZoom={2}
    proOptions={{ hideAttribution: true }}
   >
    <Background
     variant="dots"
     gap={20}
     size={1}
     color="rgba(255, 255, 255, 0.08)"
    />
    <Controls
     position="bottom-left"
     style={{ marginLeft: 12, marginBottom: 12 }}
    />
    <MiniMap
     position="bottom-right"
     style={{
      marginRight: 12,
      marginBottom: 12,
      background: '#12121a',
      borderRadius: 12,
     }}
     nodeColor={(node) => {
      const colors = {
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
      return colors[node.type] || '#6366f1';
     }}
     maskColor="rgba(0, 0, 0, 0.7)"
    />
   </ReactFlow>

   {/* Empty State Guide */}
   {showGuide && nodes.length === 0 && (
    <Box
     sx={{
      position: 'absolute',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      textAlign: 'center',
      pointerEvents: 'none',
      zIndex: 10,
     }}
    >
     <Box
      sx={{
       width: 80,
       height: 80,
       mx: 'auto',
       mb: 3,
       borderRadius: 3,
       background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(139, 92, 246, 0.2))',
       border: '2px dashed rgba(99, 102, 241, 0.4)',
       display: 'flex',
       alignItems: 'center',
       justifyContent: 'center',
       animation: 'pulse 2s ease-in-out infinite',
       '@keyframes pulse': {
        '0%, 100%': { opacity: 1, transform: 'scale(1)' },
        '50%': { opacity: 0.7, transform: 'scale(0.95)' },
       },
      }}
     >
      <Typography sx={{ fontSize: 32 }}>🎯</Typography>
     </Box>
     <Typography
      variant="h5"
      sx={{
       fontWeight: 600,
       color: 'white',
       mb: 1,
      }}
     >
      Start Building Your Workflow
     </Typography>
     <Typography
      sx={{
       color: 'rgba(255, 255, 255, 0.5)',
       maxWidth: 400,
       mb: 3,
      }}
     >
      Drag nodes from the left panel onto the canvas to start building your automation workflow.
     </Typography>
     <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', flexWrap: 'wrap' }}>
      <Chip
       label="⌘ + Z to Undo"
       size="small"
       sx={{
        background: 'rgba(255, 255, 255, 0.05)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        color: 'rgba(255, 255, 255, 0.6)',
       }}
      />
      <Chip
       label="Delete to Remove"
       size="small"
       sx={{
        background: 'rgba(255, 255, 255, 0.05)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        color: 'rgba(255, 255, 255, 0.6)',
       }}
      />
      <Chip
       label="Scroll to Zoom"
       size="small"
       sx={{
        background: 'rgba(255, 255, 255, 0.05)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        color: 'rgba(255, 255, 255, 0.6)',
       }}
      />
     </Box>
    </Box>
   )}
  </Box>
 );
}

export default function WorkflowCanvas() {
 return (
  <ReactFlowProvider>
   <FlowEditor />
  </ReactFlowProvider>
 );
}
