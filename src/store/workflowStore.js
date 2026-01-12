import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
} from '@xyflow/react';

export const useWorkflowStore = create(
  persist(
    (set, get) => ({
      // Current workflow
      currentWorkflow: null,
      nodes: [],
      edges: [],
      viewport: { x: 0, y: 0, zoom: 1 },

      // Workflow list
      workflows: [],
      isLoading: false,
      error: null,

      // Selected elements
      selectedNodes: [],
      selectedEdges: [],

      // Sidebar state
      isSidebarOpen: true,
      activePanel: 'nodes', // 'nodes' | 'settings' | 'execution'

      // Execution state
      isExecuting: false,
      executionLogs: [],
      nodeExecutionStatus: {}, // { nodeId: 'idle' | 'running' | 'success' | 'error' }
      currentExecutingNode: null,
      executionProgress: { current: 0, total: 0 },

      // Actions
      setNodes: (nodes) => set({ nodes }),
      setEdges: (edges) => set({ edges }),

      onNodesChange: (changes) => {
        set({
          nodes: applyNodeChanges(changes, get().nodes),
        });
      },

      onEdgesChange: (changes) => {
        set({
          edges: applyEdgeChanges(changes, get().edges),
        });
      },

      onConnect: (connection) => {
        const newEdge = {
          ...connection,
          id: `edge-${Date.now()}`,
          type: 'smoothstep',
          animated: true,
          style: { stroke: '#6366f1', strokeWidth: 2 },
        };
        set({
          edges: addEdge(newEdge, get().edges),
        });
      },

      addNode: (nodeType, position) => {
        const id = `${nodeType}-${Date.now()}`;
        const newNode = {
          id,
          type: nodeType,
          position,
          data: {
            label: getNodeLabel(nodeType),
            type: nodeType,
            config: getDefaultConfig(nodeType),
          },
        };
        set({ nodes: [...get().nodes, newNode] });
        return newNode;
      },

      updateNodeData: (nodeId, data) => {
        set({
          nodes: get().nodes.map((node) =>
            node.id === nodeId
              ? { ...node, data: { ...node.data, ...data } }
              : node
          ),
        });
      },

      deleteNode: (nodeId) => {
        set({
          nodes: get().nodes.filter((node) => node.id !== nodeId),
          edges: get().edges.filter(
            (edge) => edge.source !== nodeId && edge.target !== nodeId
          ),
        });
      },

      deleteEdge: (edgeId) => {
        set({
          edges: get().edges.filter((edge) => edge.id !== edgeId),
        });
      },

      setSelectedNodes: (nodes) => set({ selectedNodes: nodes }),
      setSelectedEdges: (edges) => set({ selectedEdges: edges }),

      setViewport: (viewport) => set({ viewport }),

      toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
      setActivePanel: (panel) => set({ activePanel: panel }),

      // Workflow CRUD
      setCurrentWorkflow: (workflow) => {
        set({
          currentWorkflow: workflow,
          nodes: workflow?.nodes || [],
          edges: workflow?.edges || [],
          viewport: workflow?.viewport || { x: 0, y: 0, zoom: 1 },
        });
      },

      clearWorkflow: () => {
        set({
          currentWorkflow: null,
          nodes: [],
          edges: [],
          viewport: { x: 0, y: 0, zoom: 1 },
          executionLogs: [],
        });
      },

      setWorkflows: (workflows) => set({ workflows }),
      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),

      // Execution
      setExecuting: (isExecuting) => set({ isExecuting }),
      addExecutionLog: (log) => set((state) => ({
        executionLogs: [...state.executionLogs, log],
      })),
      clearExecutionLogs: () => set({ executionLogs: [] }),

      // Node execution status for SSE
      setNodeExecutionStatus: (nodeId, status) => set((state) => ({
        nodeExecutionStatus: { ...state.nodeExecutionStatus, [nodeId]: status },
      })),
      setCurrentExecutingNode: (nodeId) => set({ currentExecutingNode: nodeId }),
      setExecutionProgress: (progress) => set({ executionProgress: progress }),
      resetExecutionStatus: () => set({
        nodeExecutionStatus: {},
        currentExecutingNode: null,
        executionProgress: { current: 0, total: 0 },
        isExecuting: false,
      }),

      // Get workflow data for saving
      getWorkflowData: () => {
        const { nodes, edges, viewport } = get();
        return { nodes, edges, viewport };
      },
    }),
    {
      name: 'workflow-storage',
      partialize: (state) => ({
        isSidebarOpen: state.isSidebarOpen,
      }),
    }
  )
);

function getNodeLabel(type) {
  const labels = {
    trigger: 'Trigger',
    aiChat: 'AI Chat',
    email: 'Send Email',
    webhook: 'Webhook',
    condition: 'Condition',
    delay: 'Delay',
    notification: 'Push Notification',
    httpRequest: 'HTTP Request',
    transform: 'Transform Data',
    database: 'Database',
    schedule: 'Schedule',
    filter: 'Filter',
    merge: 'Merge',
    split: 'Split',
  };
  return labels[type] || 'Node';
}

function getDefaultConfig(type) {
  const configs = {
    trigger: { triggerType: 'manual' },
    aiChat: { model: 'llama-3.3-70b-versatile', prompt: '', systemPrompt: '' },
    email: { to: '', subject: '', body: '', isHtml: false },
    webhook: { url: '', method: 'POST', headers: {}, body: '' },
    condition: { field: '', operator: 'equals', value: '' },
    delay: { duration: 1000, unit: 'ms' },
    notification: { title: '', body: '', icon: '', url: '' },
    httpRequest: { url: '', method: 'GET', headers: {}, body: '' },
    transform: { code: 'return data;' },
    database: { operation: 'find', collection: '', query: {} },
    schedule: { cron: '0 0 * * *' },
    filter: { conditions: [] },
    merge: { strategy: 'combine' },
    split: { field: '' },
  };
  return configs[type] || {};
}
