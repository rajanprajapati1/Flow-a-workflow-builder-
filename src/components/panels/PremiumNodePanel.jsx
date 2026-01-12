'use client';

import { useState, useEffect, useMemo } from 'react';
import { useGmailConnection } from '@/hooks/useGmailConnection';
import {
  Box,
  Typography,
  IconButton,
  TextField,
  Button,
  Divider,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  FormControlLabel,
  Switch,
  Chip,
  Slider,
  Tabs,
  Tab,
  Tooltip,
  Collapse,
  alpha,
  InputAdornment,
  Badge,
  CircularProgress,
  Alert,
  Modal,
  Fade,
  Backdrop,
} from '@mui/material';
import {
  Close,
  ExpandMore,
  ExpandLess,
  PlayArrow,
  SmartToy,
  Email,
  Webhook,
  CallSplit,
  Timer,
  Notifications,
  Http,
  DataObject,
  Storage,
  Schedule,
  Settings,
  Input as InputIcon,
  Output,
  BugReport,
  CheckCircle,
  ContentCopy,
  Add,
  Delete,
  DragIndicator,
  Code,
  AutoAwesome,
  Tune,
  AccountTree,
  LinkOff,
  Link as LinkIcon,
  Mail,
  MarkEmailRead,
  Send,
  Fullscreen,
  FullscreenExit,
  Edit,
  ChevronLeft,
  ChevronRight,
  Science,
} from '@mui/icons-material';

// Node configurations
const nodeConfigs = {
  trigger: { icon: PlayArrow, color: '#10b981', label: 'Trigger', description: 'Start your workflow' },
  schedule: { icon: Schedule, color: '#f43f5e', label: 'Schedule', description: 'Run on a schedule' },
  webhook: { icon: Webhook, color: '#f97316', label: 'Webhook', description: 'Receive external data' },
  aiChat: { icon: SmartToy, color: '#8b5cf6', label: 'AI Chat', description: 'AI language model' },
  aiAgent: { icon: SmartToy, color: '#6366f1', label: 'AI Agent', description: 'Autonomous AI agent' },
  condition: { icon: CallSplit, color: '#eab308', label: 'Condition', description: 'Branch workflow' },
  delay: { icon: Timer, color: '#a855f7', label: 'Delay', description: 'Wait for duration' },
  email: { icon: Email, color: '#f97316', label: 'Email', description: 'Send email' },
  gmailTrigger: { icon: Mail, color: '#ea4335', label: 'Gmail Trigger', description: 'New email trigger' },
  gmailSend: { icon: Send, color: '#ea4335', label: 'Gmail Send', description: 'Send via Gmail' },
  httpRequest: { icon: Http, color: '#06b6d4', label: 'HTTP Request', description: 'Make HTTP calls' },
  transform: { icon: DataObject, color: '#10b981', label: 'Transform', description: 'Transform data' },
  notification: { icon: Notifications, color: '#f59e0b', label: 'Notification', description: 'Send notification' },
  router: { icon: AccountTree, color: '#ec4899', label: 'Router', description: 'Route to paths' },
};

// Config Section Component - Zapier style
function ConfigSection({ title, children, defaultExpanded = true, required = false }) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <Box sx={{ mb: 3 }}>
      <Box
        onClick={() => setExpanded(!expanded)}
        sx={{
          display: 'flex',
          alignItems: 'center',
          cursor: 'pointer',
          mb: expanded ? 1.5 : 0,
          '&:hover': { opacity: 0.8 },
        }}
      >
        <Typography sx={{ fontSize: 14, fontWeight: 600, color: '#1a1a2e', flex: 1 }}>
          {title}
          {required && <span style={{ color: '#ea4335', marginLeft: 4 }}>*</span>}
        </Typography>
        {expanded ? (
          <ExpandLess sx={{ fontSize: 20, color: '#6b7280' }} />
        ) : (
          <ExpandMore sx={{ fontSize: 20, color: '#6b7280' }} />
        )}
      </Box>
      <Collapse in={expanded}>
        {children}
      </Collapse>
    </Box>
  );
}
// Available variables that can be used in node configurations
const availableVariables = [
  { name: 'aiResponse', description: 'AI Chat response', category: 'AI' },
  { name: 'agentResponse', description: 'AI Agent response', category: 'AI' },
  { name: 'httpResponse', description: 'HTTP request response', category: 'Data' },
  { name: 'conditionResult', description: 'Condition result (true/false)', category: 'Logic' },
  { name: 'emailSent', description: 'Email sent status', category: 'Email' },
  { name: 'triggerData', description: 'Trigger input data', category: 'Trigger' },
  { name: 'lastOutput', description: 'Previous node output', category: 'Data' },
  { name: 'timestamp', description: 'Current timestamp', category: 'System' },
  { name: 'workflowId', description: 'Current workflow ID', category: 'System' },
];

// Variable Picker Input with variable suggestions
function VariablePicker({ label, value, onChange, placeholder, multiline = false, rows = 1, required = false, showVariables = false }) {
  const [showVarMenu, setShowVarMenu] = useState(false);

  const insertVariable = (varName) => {
    const newValue = (value || '') + `{{${varName}}}`;
    onChange(newValue);
    setShowVarMenu(false);
  };

  return (
    <Box sx={{ mb: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.75 }}>
        <Typography sx={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>
          {label}
          {required && <span style={{ color: '#ea4335', marginLeft: 4 }}>*</span>}
        </Typography>
        {showVariables !== false && (
          <Tooltip title="Insert variable">
            <IconButton
              size="small"
              onClick={() => setShowVarMenu(!showVarMenu)}
              sx={{ p: 0.25, color: '#6366f1' }}
            >
              <Code sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
        )}
      </Box>

      {/* Variable suggestions */}
      <Collapse in={showVarMenu}>
        <Box sx={{
          mb: 1.5,
          p: 1.5,
          bgcolor: '#f5f3ff',
          borderRadius: 1.5,
          border: '1px solid #e9d5ff'
        }}>
          <Typography sx={{ fontSize: 11, color: '#7c3aed', fontWeight: 600, mb: 1 }}>
            Available Variables (click to insert)
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
            {availableVariables.map((v) => (
              <Chip
                key={v.name}
                label={`{{${v.name}}}`}
                size="small"
                onClick={() => insertVariable(v.name)}
                sx={{
                  fontSize: 11,
                  height: 24,
                  bgcolor: 'white',
                  border: '1px solid #c4b5fd',
                  color: '#5b21b6',
                  cursor: 'pointer',
                  '&:hover': { bgcolor: '#ede9fe', borderColor: '#8b5cf6' },
                }}
              />
            ))}
          </Box>
        </Box>
      </Collapse>

      <TextField
        fullWidth
        size="small"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        multiline={multiline}
        rows={rows}
        sx={{
          '& .MuiOutlinedInput-root': {
            bgcolor: 'white',
            fontSize: 14,
            borderRadius: 1.5,
            fontFamily: value?.includes('{{') ? 'monospace' : 'inherit',
            '& fieldset': { borderColor: '#e5e7eb' },
            '&:hover fieldset': { borderColor: '#c7d2fe' },
            '&.Mui-focused fieldset': { borderColor: '#6366f1', borderWidth: 2 },
          },
        }}
      />
      {value?.includes('{{') && (
        <Typography sx={{ fontSize: 11, color: '#6b7280', mt: 0.5 }}>
          Variables will be replaced with actual values at runtime
        </Typography>
      )}
    </Box>
  );
}

// Tab Panel
function TabPanel({ children, value, index }) {
  return (
    <Box hidden={value !== index} sx={{ pt: 3 }}>
      {value === index && children}
    </Box>
  );
}

export default function PremiumNodePanel({
  selectedNode,
  onClose,
  onUpdateConfig,
  onUpdateLabel,
  onTestNode,
  connectedInputNodes = [],
  workflowId,
}) {
  const [activeTab, setActiveTab] = useState(0);
  const [config, setConfig] = useState({});
  const [label, setLabel] = useState('');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isEditingLabel, setIsEditingLabel] = useState(false);

  // Gmail connection hook
  const gmail = useGmailConnection();

  const nodeType = selectedNode?.data?.type || 'trigger';
  const nodeCfg = nodeConfigs[nodeType] || nodeConfigs.trigger;
  const Icon = nodeCfg.icon;
  const color = nodeCfg.color;

  useEffect(() => {
    if (selectedNode) {
      setConfig(selectedNode.data?.config || {});
      setLabel(selectedNode.data?.label || '');
      setTestResult(null);
    }
  }, [selectedNode]);

  const handleConfigChange = (key, value) => {
    const newConfig = { ...config, [key]: value };
    setConfig(newConfig);
    onUpdateConfig?.(newConfig);
  };

  const handleLabelChange = (newLabel) => {
    setLabel(newLabel);
    onUpdateLabel?.(newLabel);
  };

  const handleTestNode = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const result = await onTestNode?.(selectedNode, config);
      setTestResult({ success: true, data: result });
    } catch (error) {
      setTestResult({ success: false, error: error.message });
    }
    setTesting(false);
  };

  // Render settings content based on node type
  const renderSettingsContent = () => {
    switch (nodeType) {
      case 'trigger':
        return (
          <ConfigSection title="Trigger Configuration" required>
            <FormControl fullWidth size="small">
              <Select
                value={config.triggerType || 'manual'}
                onChange={(e) => handleConfigChange('triggerType', e.target.value)}
                sx={{
                  bgcolor: 'white',
                  borderRadius: 1.5,
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: '#e5e7eb' },
                  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#c7d2fe' },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#6366f1' },
                }}
              >
                <MenuItem value="manual">Manual - Click to run</MenuItem>
                <MenuItem value="webhook">Webhook - HTTP trigger</MenuItem>
                <MenuItem value="schedule">Schedule - Cron trigger</MenuItem>
              </Select>
            </FormControl>
          </ConfigSection>
        );

      case 'aiChat':
        return (
          <>
            <ConfigSection title="AI Model" required>
              <FormControl fullWidth size="small">
                <Select
                  value={config.model || 'meta-llama/llama-4-maverick-17b-128e-instruct'}
                  onChange={(e) => handleConfigChange('model', e.target.value)}
                  sx={{
                    bgcolor: 'white',
                    borderRadius: 1.5,
                    fontSize: 14,
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: '#e5e7eb' },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#c7d2fe' },
                  }}
                >
                  <MenuItem value="meta-llama/llama-4-maverick-17b-128e-instruct">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <AutoAwesome sx={{ fontSize: 16, color: '#f59e0b' }} />
                      Llama 4 Maverick 17B ⚡ NEW
                    </Box>
                  </MenuItem>
                  <MenuItem value="llama-3.3-70b-versatile">Llama 3.3 70B (Versatile)</MenuItem>
                  <MenuItem value="llama-3.1-8b-instant">Llama 3.1 8B (Fast)</MenuItem>
                  <MenuItem value="qwen/qwen3-32b">Qwen 3 32B</MenuItem>
                  <MenuItem value="groq/compound">Groq Compound</MenuItem>
                </Select>
              </FormControl>

              <Box sx={{ mt: 2 }}>
                <Typography sx={{ fontSize: 13, fontWeight: 500, color: '#374151', mb: 1 }}>
                  Temperature: {config.temperature || 0.7}
                </Typography>
                <Slider
                  value={config.temperature || 0.7}
                  onChange={(_, v) => handleConfigChange('temperature', v)}
                  min={0}
                  max={2}
                  step={0.1}
                  sx={{ color: '#6366f1' }}
                />
              </Box>
            </ConfigSection>

            <ConfigSection title="Prompts">
              <VariablePicker
                label="System Prompt"
                value={config.systemPrompt}
                onChange={(v) => handleConfigChange('systemPrompt', v)}
                placeholder="You are a helpful assistant..."
                multiline
                rows={3}
                showVariables
              />
              <VariablePicker
                label="User Prompt"
                value={config.prompt}
                onChange={(v) => handleConfigChange('prompt', v)}
                placeholder="Use {{variable}} to insert data from previous steps"
                multiline
                rows={4}
                required
                showVariables
              />
            </ConfigSection>
          </>
        );

      case 'gmailSend':
        return (
          <>
            <ConfigSection title="Account" required>
              {gmail.loading ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 2, bgcolor: '#f9fafb', borderRadius: 2 }}>
                  <CircularProgress size={18} />
                  <Typography sx={{ fontSize: 13, color: '#6b7280' }}>Checking connection...</Typography>
                </Box>
              ) : !gmail.configured ? (
                // Gmail OAuth not configured on server
                <Box sx={{ p: 3, bgcolor: '#fef3c7', borderRadius: 2, border: '1px solid #fcd34d' }}>
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, mb: 2 }}>
                    <Notifications sx={{ fontSize: 20, color: '#d97706', mt: 0.25 }} />
                    <Box>
                      <Typography sx={{ fontSize: 14, fontWeight: 600, color: '#92400e', mb: 0.5 }}>
                        Gmail OAuth Not Configured
                      </Typography>
                      <Typography sx={{ fontSize: 13, color: '#a16207' }}>
                        {gmail.configError || 'Server requires Google OAuth credentials to use Gmail features.'}
                      </Typography>
                    </Box>
                  </Box>
                  {gmail.setupGuide && (
                    <Box sx={{ mt: 2, p: 2, bgcolor: 'white', borderRadius: 1.5, border: '1px solid #fcd34d' }}>
                      <Typography sx={{ fontSize: 12, fontWeight: 600, color: '#78350f', mb: 1 }}>
                        Setup Instructions:
                      </Typography>
                      <Box component="ol" sx={{ pl: 2, m: 0, fontSize: 12, color: '#92400e' }}>
                        {Object.entries(gmail.setupGuide).filter(([k]) => k.startsWith('step')).map(([key, value]) => (
                          <li key={key} style={{ marginBottom: 4 }}>{value}</li>
                        ))}
                      </Box>
                    </Box>
                  )}
                </Box>
              ) : gmail.connected ? (
                <Box sx={{ p: 2, bgcolor: '#f0fdf4', borderRadius: 2, border: '1px solid #bbf7d0' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                    <CheckCircle sx={{ fontSize: 20, color: '#10b981' }} />
                    <Box>
                      <Typography sx={{ fontSize: 14, fontWeight: 600, color: '#166534' }}>
                        {gmail.email}
                      </Typography>
                      <Typography sx={{ fontSize: 12, color: '#15803d' }}>
                        Connected
                      </Typography>
                    </Box>
                  </Box>
                  <Button
                    size="small"
                    onClick={gmail.disconnectGmail}
                    sx={{ color: '#dc2626', fontSize: 12, textTransform: 'none' }}
                  >
                    Disconnect
                  </Button>
                </Box>
              ) : (
                <Box sx={{ p: 3, bgcolor: '#f9fafb', borderRadius: 2, border: '1px dashed #d1d5db', textAlign: 'center' }}>
                  <Typography sx={{ fontSize: 14, color: '#374151', mb: 2 }}>
                    Connect your Gmail account
                  </Typography>
                  <Button
                    variant="contained"
                    onClick={() => gmail.connectGmail(selectedNode?.id, workflowId)}
                    sx={{
                      bgcolor: '#6366f1',
                      color: 'white',
                      textTransform: 'none',
                      fontWeight: 600,
                      px: 4,
                      '&:hover': { bgcolor: '#4f46e5' },
                    }}
                  >
                    Sign in with Gmail
                  </Button>
                </Box>
              )}
            </ConfigSection>

            <ConfigSection title="Email Settings" required>
              <VariablePicker
                label="To"
                value={config.to}
                onChange={(v) => handleConfigChange('to', v)}
                placeholder="recipient@example.com"
                required
                showVariables
              />
              <VariablePicker
                label="Subject"
                value={config.subject}
                onChange={(v) => handleConfigChange('subject', v)}
                placeholder="Email Subject"
                required
                showVariables
              />
              <VariablePicker
                label="Body"
                value={config.body}
                onChange={(v) => handleConfigChange('body', v)}
                placeholder="Use {{aiResponse}} to include AI output"
                multiline
                rows={5}
                required
                showVariables
              />
            </ConfigSection>

            <Alert severity="info" sx={{ borderRadius: 2, fontSize: 13 }}>
              <strong>Tip:</strong> Use <code style={{ backgroundColor: '#e5e7eb', padding: '2px 6px', borderRadius: 4 }}>{'{{aiResponse}}'}</code> to include the AI Chat response,
              or <code style={{ backgroundColor: '#e5e7eb', padding: '2px 6px', borderRadius: 4 }}>{'{{agentResponse}}'}</code> for AI Agent output.
              <br /><strong>Note:</strong> Variables must use double curly braces: {'{{variable}}'} not [[variable]]
            </Alert>
          </>
        );

      case 'gmailTrigger':
        return (
          <>
            <ConfigSection title="Account" required>
              {gmail.connected ? (
                <Box sx={{ p: 2, bgcolor: '#f0fdf4', borderRadius: 2, border: '1px solid #bbf7d0' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <CheckCircle sx={{ fontSize: 20, color: '#10b981' }} />
                    <Typography sx={{ fontSize: 14, fontWeight: 600, color: '#166534' }}>
                      {gmail.email} - Connected
                    </Typography>
                  </Box>
                </Box>
              ) : (
                <Box sx={{ p: 3, bgcolor: '#f9fafb', borderRadius: 2, border: '1px dashed #d1d5db', textAlign: 'center' }}>
                  <Button
                    variant="contained"
                    onClick={() => gmail.connectGmail(selectedNode?.id, workflowId)}
                    sx={{ bgcolor: '#6366f1', textTransform: 'none', fontWeight: 600 }}
                  >
                    Sign in with Gmail
                  </Button>
                </Box>
              )}
            </ConfigSection>

            <ConfigSection title="Trigger Settings">
              <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                <Typography sx={{ fontSize: 13, fontWeight: 500, color: '#374151', mb: 0.75 }}>
                  Trigger On
                </Typography>
                <Select
                  value={config.triggerOn || 'newEmail'}
                  onChange={(e) => handleConfigChange('triggerOn', e.target.value)}
                  sx={{ bgcolor: 'white', borderRadius: 1.5 }}
                >
                  <MenuItem value="newEmail">New Email Received</MenuItem>
                  <MenuItem value="labeledEmail">Email with Specific Label</MenuItem>
                  <MenuItem value="fromSender">Email from Specific Sender</MenuItem>
                </Select>
              </FormControl>
            </ConfigSection>
          </>
        );

      case 'aiAgent':
        return (
          <>
            <ConfigSection title="Agent Configuration" required>
              <VariablePicker
                label="Goal"
                value={config.goal}
                onChange={(v) => handleConfigChange('goal', v)}
                placeholder="What should this agent accomplish?"
                multiline
                rows={3}
                required
              />
            </ConfigSection>

            <ConfigSection title="AI Model">
              <FormControl fullWidth size="small">
                <Select
                  value={config.model || 'meta-llama/llama-4-maverick-17b-128e-instruct'}
                  onChange={(e) => handleConfigChange('model', e.target.value)}
                  sx={{ bgcolor: 'white', borderRadius: 1.5 }}
                >
                  <MenuItem value="meta-llama/llama-4-maverick-17b-128e-instruct">Llama 4 Maverick 17B</MenuItem>
                  <MenuItem value="llama-3.3-70b-versatile">Llama 3.3 70B</MenuItem>
                </Select>
              </FormControl>
            </ConfigSection>
          </>
        );

      case 'notification':
        return (
          <ConfigSection title="Notification Settings" required>
            <VariablePicker
              label="Title"
              value={config.title}
              onChange={(v) => handleConfigChange('title', v)}
              placeholder="Notification Title"
              required
            />
            <VariablePicker
              label="Body"
              value={config.body}
              onChange={(v) => handleConfigChange('body', v)}
              placeholder="Notification message body"
              multiline
              rows={2}
              required
            />
            <FormControl fullWidth size="small" sx={{ mt: 2 }}>
              <Typography sx={{ fontSize: 13, fontWeight: 500, color: '#374151', mb: 0.75 }}>
                Type
              </Typography>
              <Select
                value={config.type || 'info'}
                onChange={(e) => handleConfigChange('type', e.target.value)}
                sx={{ bgcolor: 'white', borderRadius: 1.5 }}
              >
                <MenuItem value="info">Info</MenuItem>
                <MenuItem value="success">Success</MenuItem>
                <MenuItem value="warning">Warning</MenuItem>
                <MenuItem value="error">Error</MenuItem>
              </Select>
            </FormControl>
          </ConfigSection>
        );

      case 'condition':
        return (
          <>
            <ConfigSection title="Condition Logic" required>
              <Alert severity="info" sx={{ mb: 2, borderRadius: 2, fontSize: 12 }}>
                The condition will evaluate to true or false based on your settings.
              </Alert>

              <VariablePicker
                label="Field to Check"
                value={config.field}
                onChange={(v) => handleConfigChange('field', v)}
                placeholder="e.g., aiResponse, lastOutput.status"
                showVariables
              />

              <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                <Typography sx={{ fontSize: 13, fontWeight: 500, color: '#374151', mb: 0.75 }}>
                  Operator
                </Typography>
                <Select
                  value={config.operator || 'contains'}
                  onChange={(e) => handleConfigChange('operator', e.target.value)}
                  sx={{ bgcolor: 'white', borderRadius: 1.5 }}
                >
                  <MenuItem value="equals">Equals (==)</MenuItem>
                  <MenuItem value="notEquals">Not Equals (!=)</MenuItem>
                  <MenuItem value="contains">Contains</MenuItem>
                  <MenuItem value="notContains">Does Not Contain</MenuItem>
                  <MenuItem value="startsWith">Starts With</MenuItem>
                  <MenuItem value="endsWith">Ends With</MenuItem>
                  <MenuItem value="greaterThan">Greater Than (&gt;)</MenuItem>
                  <MenuItem value="lessThan">Less Than (&lt;)</MenuItem>
                  <MenuItem value="greaterThanOrEqual">Greater Than or Equal (&gt;=)</MenuItem>
                  <MenuItem value="lessThanOrEqual">Less Than or Equal (&lt;=)</MenuItem>
                  <MenuItem value="isEmpty">Is Empty</MenuItem>
                  <MenuItem value="isNotEmpty">Is Not Empty</MenuItem>
                  <MenuItem value="isTrue">Is True</MenuItem>
                  <MenuItem value="isFalse">Is False</MenuItem>
                  <MenuItem value="exists">Exists</MenuItem>
                  <MenuItem value="regex">Matches Regex</MenuItem>
                </Select>
              </FormControl>

              {!['isEmpty', 'isNotEmpty', 'isTrue', 'isFalse', 'exists'].includes(config.operator) && (
                <VariablePicker
                  label="Compare Value"
                  value={config.value}
                  onChange={(v) => handleConfigChange('value', v)}
                  placeholder="Value to compare against"
                  showVariables
                />
              )}
            </ConfigSection>

            <Alert severity="warning" sx={{ borderRadius: 2, fontSize: 12 }}>
              Connect the <strong>right handle</strong> for TRUE branch and <strong>bottom handle</strong> for FALSE branch.
            </Alert>
          </>
        );

      case 'delay':
        return (
          <ConfigSection title="Delay Settings" required>
            <Typography sx={{ fontSize: 13, fontWeight: 500, color: '#374151', mb: 1 }}>
              Wait Duration: {config.duration || 1000} {config.unit || 'ms'}
            </Typography>
            <Slider
              value={config.duration || 1000}
              onChange={(e, v) => handleConfigChange('duration', v)}
              min={100}
              max={30000}
              step={100}
              sx={{ color: '#6366f1', mb: 2 }}
            />
            <FormControl fullWidth size="small">
              <Typography sx={{ fontSize: 13, fontWeight: 500, color: '#374151', mb: 0.75 }}>
                Time Unit
              </Typography>
              <Select
                value={config.unit || 'ms'}
                onChange={(e) => handleConfigChange('unit', e.target.value)}
                sx={{ bgcolor: 'white', borderRadius: 1.5 }}
              >
                <MenuItem value="ms">Milliseconds</MenuItem>
                <MenuItem value="s">Seconds</MenuItem>
                <MenuItem value="m">Minutes</MenuItem>
              </Select>
            </FormControl>
            <Alert severity="info" sx={{ mt: 2, borderRadius: 2, fontSize: 12 }}>
              Maximum delay is 30 seconds for server-side execution.
            </Alert>
          </ConfigSection>
        );

      case 'transform':
        return (
          <>
            <ConfigSection title="Transform Operation">
              <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                <Typography sx={{ fontSize: 13, fontWeight: 500, color: '#374151', mb: 0.75 }}>
                  Operation Type
                </Typography>
                <Select
                  value={config.operation || 'custom'}
                  onChange={(e) => handleConfigChange('operation', e.target.value)}
                  sx={{ bgcolor: 'white', borderRadius: 1.5 }}
                >
                  <MenuItem value="custom">Custom Code</MenuItem>
                  <MenuItem value="stringify">Convert to JSON String</MenuItem>
                  <MenuItem value="parse">Parse JSON</MenuItem>
                  <MenuItem value="pick">Pick Specific Fields</MenuItem>
                  <MenuItem value="extractJson">Extract JSON from Text</MenuItem>
                </Select>
              </FormControl>

              {config.operation === 'pick' && (
                <VariablePicker
                  label="Fields to Pick"
                  value={config.fields}
                  onChange={(v) => handleConfigChange('fields', v)}
                  placeholder="field1, field2, lastOutput.aiResponse"
                />
              )}

              {(!config.operation || config.operation === 'custom') && (
                <VariablePicker
                  label="Transform Code (JavaScript)"
                  value={config.code}
                  onChange={(v) => handleConfigChange('code', v)}
                  placeholder="return { result: data.lastOutput.aiResponse };"
                  multiline
                  rows={6}
                  showVariables
                />
              )}
            </ConfigSection>

            <Alert severity="info" sx={{ borderRadius: 2, fontSize: 12 }}>
              Use <code style={{ backgroundColor: '#e5e7eb', padding: '2px 6px', borderRadius: 4 }}>data</code> to access input data.
              Return an object with your transformed data.
            </Alert>
          </>
        );

      case 'httpRequest':
        return (
          <>
            <ConfigSection title="HTTP Request" required>
              <VariablePicker
                label="URL"
                value={config.url}
                onChange={(v) => handleConfigChange('url', v)}
                placeholder="https://api.example.com/endpoint"
                required
                showVariables
              />

              <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                <Typography sx={{ fontSize: 13, fontWeight: 500, color: '#374151', mb: 0.75 }}>
                  Method
                </Typography>
                <Select
                  value={config.method || 'GET'}
                  onChange={(e) => handleConfigChange('method', e.target.value)}
                  sx={{ bgcolor: 'white', borderRadius: 1.5 }}
                >
                  <MenuItem value="GET">GET</MenuItem>
                  <MenuItem value="POST">POST</MenuItem>
                  <MenuItem value="PUT">PUT</MenuItem>
                  <MenuItem value="PATCH">PATCH</MenuItem>
                  <MenuItem value="DELETE">DELETE</MenuItem>
                </Select>
              </FormControl>

              <VariablePicker
                label="Headers (JSON)"
                value={config.headers}
                onChange={(v) => handleConfigChange('headers', v)}
                placeholder='{"Authorization": "Bearer {{token}}"}'
                multiline
                rows={2}
              />

              {['POST', 'PUT', 'PATCH'].includes(config.method) && (
                <VariablePicker
                  label="Request Body"
                  value={config.body}
                  onChange={(v) => handleConfigChange('body', v)}
                  placeholder='{"data": "{{aiResponse}}"}'
                  multiline
                  rows={4}
                  showVariables
                />
              )}
            </ConfigSection>
          </>
        );

      default:
        return (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Settings sx={{ fontSize: 48, color: '#e5e7eb', mb: 2 }} />
            <Typography sx={{ fontSize: 14, color: '#6b7280' }}>
              No configuration options for this node type.
            </Typography>
          </Box>
        );
    }
  };

  // Panel width based on fullscreen
  const panelWidth = isFullscreen ? '100%' : 420;

  return (
    <>
      {/* Backdrop for fullscreen */}
      {isFullscreen && (
        <Backdrop
          open={true}
          sx={{ bgcolor: 'rgba(107, 114, 128, 0.75)', zIndex: 1100 }}
          onClick={() => setIsFullscreen(false)}
        />
      )}

      <Box
        sx={{
          position: 'fixed',
          ...(isFullscreen ? {
            top: 32,
            bottom: 32,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 'calc(100% - 64px)',
            maxWidth: 580,
            height: 'auto',
          } : {
            top: 0,
            right: 0,
            width: panelWidth,
            height: '100vh',
          }),
          bgcolor: 'white',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: isFullscreen
            ? '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
            : '-4px 0 24px -8px rgba(0,0,0,0.1)',
          borderRadius: isFullscreen ? 2 : 0,
          zIndex: 1200,
        }}
      >
        {/* Header - Zapier Style */}
        <Box
          sx={{
            px: 3,
            py: 2,
            borderBottom: '1px solid #e5e7eb',
            bgcolor: 'white',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {/* Node Icon */}
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2,
                bgcolor: alpha(color, 0.1),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon sx={{ fontSize: 22, color }} />
            </Box>

            {/* Title */}
            <Box sx={{ flex: 1 }}>
              {isEditingLabel ? (
                <TextField
                  value={label}
                  onChange={(e) => handleLabelChange(e.target.value)}
                  onBlur={() => setIsEditingLabel(false)}
                  onKeyDown={(e) => e.key === 'Enter' && setIsEditingLabel(false)}
                  autoFocus
                  size="small"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      fontSize: 16,
                      fontWeight: 600,
                    },
                  }}
                />
              ) : (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography sx={{ fontSize: 16, fontWeight: 600, color: '#1a1a2e' }}>
                    {label || nodeCfg.label}
                  </Typography>
                  <IconButton size="small" onClick={() => setIsEditingLabel(true)}>
                    <Edit sx={{ fontSize: 14, color: '#9ca3af' }} />
                  </IconButton>
                </Box>
              )}
              <Typography sx={{ fontSize: 12, color: '#6b7280' }}>
                {nodeCfg.description}
              </Typography>
            </Box>

            {/* Action Buttons */}
            <Tooltip title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}>
              <IconButton onClick={() => setIsFullscreen(!isFullscreen)}>
                {isFullscreen ? (
                  <FullscreenExit sx={{ fontSize: 20, color: '#6b7280' }} />
                ) : (
                  <Fullscreen sx={{ fontSize: 20, color: '#6b7280' }} />
                )}
              </IconButton>
            </Tooltip>
            <IconButton onClick={onClose}>
              <Close sx={{ fontSize: 20, color: '#6b7280' }} />
            </IconButton>
          </Box>
        </Box>

        {/* Tabs - Zapier Style */}
        <Box sx={{ px: 3, borderBottom: '1px solid #e5e7eb' }}>
          <Tabs
            value={activeTab}
            onChange={(_, v) => setActiveTab(v)}
            sx={{
              minHeight: 44,
              '& .MuiTab-root': {
                minHeight: 44,
                textTransform: 'none',
                fontSize: 14,
                fontWeight: 500,
                color: '#6b7280',
                '&.Mui-selected': { color: '#1a1a2e', fontWeight: 600 },
              },
              '& .MuiTabs-indicator': { bgcolor: '#6366f1', height: 3, borderRadius: '3px 3px 0 0' },
            }}
          >
            <Tab label="Setup" />
            <Tab
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  Test
                  {testResult && (
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        bgcolor: testResult.success ? '#10b981' : '#ef4444',
                      }}
                    />
                  )}
                </Box>
              }
            />
          </Tabs>
        </Box>

        {/* Content */}
        <Box sx={{ flex: 1, overflow: 'auto', px: 3, py: 3, bgcolor: '#fafafa' }}>
          <TabPanel value={activeTab} index={0}>
            {renderSettingsContent()}
          </TabPanel>

          <TabPanel value={activeTab} index={1}>
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Science sx={{ fontSize: 48, color: '#e5e7eb', mb: 2 }} />
              <Typography sx={{ fontSize: 14, color: '#6b7280', mb: 3 }}>
                Test this step to see sample data
              </Typography>
              <Button
                variant="contained"
                onClick={handleTestNode}
                disabled={testing}
                startIcon={testing ? <CircularProgress size={16} color="inherit" /> : <PlayArrow />}
                sx={{
                  bgcolor: '#6366f1',
                  textTransform: 'none',
                  fontWeight: 600,
                  px: 4,
                  '&:hover': { bgcolor: '#4f46e5' },
                }}
              >
                {testing ? 'Testing...' : 'Test step'}
              </Button>

              {testResult && (
                <Box sx={{ mt: 3, textAlign: 'left' }}>
                  <Alert
                    severity={testResult.success ? 'success' : 'error'}
                    sx={{ borderRadius: 2 }}
                  >
                    {testResult.success ? 'Test passed!' : testResult.error}
                  </Alert>
                  {testResult.data && (
                    <Box
                      sx={{
                        mt: 2,
                        p: 2,
                        bgcolor: 'white',
                        borderRadius: 2,
                        border: '1px solid #e5e7eb',
                        fontFamily: 'monospace',
                        fontSize: 12,
                        overflow: 'auto',
                        maxHeight: 200,
                      }}
                    >
                      <pre>{JSON.stringify(testResult.data, null, 2)}</pre>
                    </Box>
                  )}
                </Box>
              )}
            </Box>
          </TabPanel>
        </Box>

        {/* Footer - Zapier Style */}
        <Box
          sx={{
            px: 3,
            py: 2,
            borderTop: '1px solid #e5e7eb',
            bgcolor: '#f5f5f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Button
            onClick={onClose}
            sx={{
              color: '#6b7280',
              textTransform: 'none',
              fontWeight: 500,
            }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={onClose}
            sx={{
              bgcolor: '#6366f1',
              color: 'white',
              textTransform: 'none',
              fontWeight: 600,
              px: 4,
              '&:hover': { bgcolor: '#4f46e5' },
            }}
          >
            Apply Changes
          </Button>
        </Box>
      </Box>
    </>
  );
}
