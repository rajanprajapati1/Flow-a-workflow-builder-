'use client';

import { useState, useCallback, useRef } from 'react';

export function useWorkflowExecution() {
 const [isExecuting, setIsExecuting] = useState(false);
 const [currentNode, setCurrentNode] = useState(null);
 const [executedNodes, setExecutedNodes] = useState(new Map());
 const [logs, setLogs] = useState([]);
 const [progress, setProgress] = useState({ current: 0, total: 0 });
 const [error, setError] = useState(null);
 const eventSourceRef = useRef(null);

 const executeWithSSE = useCallback(async (workflowId) => {
  // Reset state
  setIsExecuting(true);
  setCurrentNode(null);
  setExecutedNodes(new Map());
  setLogs([]);
  setProgress({ current: 0, total: 0 });
  setError(null);

  return new Promise((resolve, reject) => {
   const eventSource = new EventSource(`/api/workflows/${workflowId}/execute-stream`);
   eventSourceRef.current = eventSource;

   eventSource.addEventListener('start', (e) => {
    const data = JSON.parse(e.data);
    setProgress({ current: 0, total: data.totalNodes });
    setLogs(prev => [...prev, {
     type: 'info',
     message: `Starting workflow execution...`,
     timestamp: new Date(),
    }]);
   });

   eventSource.addEventListener('node:start', (e) => {
    const data = JSON.parse(e.data);
    setCurrentNode(data.nodeId);
    setProgress({ current: data.index, total: data.total });
    setExecutedNodes(prev => new Map(prev).set(data.nodeId, { status: 'running' }));
    setLogs(prev => [...prev, {
     type: 'info',
     nodeId: data.nodeId,
     message: `Executing ${data.nodeName} (${data.nodeType})...`,
     timestamp: new Date(),
    }]);
   });

   eventSource.addEventListener('node:complete', (e) => {
    const data = JSON.parse(e.data);
    setExecutedNodes(prev => new Map(prev).set(data.nodeId, {
     status: 'success',
     output: data.output,
     duration: data.duration,
    }));
    setLogs(prev => [...prev, {
     type: 'success',
     nodeId: data.nodeId,
     message: `✓ ${data.nodeName} completed in ${data.duration}ms`,
     output: data.output,
     timestamp: new Date(),
    }]);
   });

   eventSource.addEventListener('node:error', (e) => {
    const data = JSON.parse(e.data);
    setExecutedNodes(prev => new Map(prev).set(data.nodeId, {
     status: 'error',
     error: data.error
    }));
    setLogs(prev => [...prev, {
     type: 'error',
     nodeId: data.nodeId,
     message: `✗ ${data.nodeName} failed: ${data.error}`,
     timestamp: new Date(),
    }]);
   });

   eventSource.addEventListener('complete', (e) => {
    const data = JSON.parse(e.data);
    eventSource.close();
    setIsExecuting(false);
    setCurrentNode(null);

    if (data.success) {
     setLogs(prev => [...prev, {
      type: 'success',
      message: `✓ Workflow completed successfully!`,
      timestamp: new Date(),
     }]);
     resolve(data);
    } else {
     setError(data.error);
     setLogs(prev => [...prev, {
      type: 'error',
      message: `✗ Workflow failed: ${data.error}`,
      timestamp: new Date(),
     }]);
     reject(new Error(data.error));
    }
   });

   eventSource.addEventListener('error', (e) => {
    if (e.data) {
     const data = JSON.parse(e.data);
     setError(data.message);
    }
    eventSource.close();
    setIsExecuting(false);
    setCurrentNode(null);
    reject(new Error('SSE connection error'));
   });

   eventSource.onerror = () => {
    eventSource.close();
    setIsExecuting(false);
    setCurrentNode(null);
   };
  });
 }, []);

 const stopExecution = useCallback(() => {
  if (eventSourceRef.current) {
   eventSourceRef.current.close();
   setIsExecuting(false);
   setCurrentNode(null);
  }
 }, []);

 const getNodeStatus = useCallback((nodeId) => {
  if (currentNode === nodeId) return 'running';
  const executed = executedNodes.get(nodeId);
  return executed?.status || 'idle';
 }, [currentNode, executedNodes]);

 return {
  isExecuting,
  currentNode,
  executedNodes,
  logs,
  progress,
  error,
  executeWithSSE,
  stopExecution,
  getNodeStatus,
 };
}
