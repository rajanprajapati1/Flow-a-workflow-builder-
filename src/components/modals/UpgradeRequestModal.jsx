'use client';

import { useState } from 'react';
import {
 Dialog,
 DialogTitle,
 DialogContent,
 DialogActions,
 Box,
 Typography,
 Button,
 TextField,
 Switch,
 Chip,
 CircularProgress,
 Alert,
 IconButton,
 Fade,
 Zoom,
 Grow,
} from '@mui/material';
import {
 TrendingUp,
 CheckCircle,
 Bolt,
 SmartToy,
 Send,
 Close,
 AutoAwesome,
 Rocket,
 Diamond,
} from '@mui/icons-material';
import { useAuthStore } from '@/store/authStore';

const tiers = [
 {
  id: 'starter',
  name: 'Starter Plan',
  description: 'For individuals & freelancers',
  price: 19,
  color: '#3b82f6',
  icon: Rocket,
  features: [
   '50 daily executions',
   '500 monthly executions',
   '10 workflows',
   '100 AI calls/day',
   '30 min execution time',
  ],
 },
 {
  id: 'pro',
  name: 'Pro Plan',
  description: 'For teams & growing businesses',
  price: 49,
  color: '#8b5cf6',
  popular: true,
  icon: AutoAwesome,
  features: [
   '500 daily executions',
   '5,000 monthly executions',
   '50 workflows',
   '1,000 AI calls/day',
   '2 hours execution time',
   'All AI models',
  ],
 },
 {
  id: 'enterprise',
  name: 'Enterprise Plan',
  description: 'For agencies & corporates',
  price: 99,
  color: '#f59e0b',
  icon: Diamond,
  features: [
   'Unlimited executions',
   'Unlimited workflows',
   'Unlimited AI calls',
   'Priority support',
   'Custom integrations',
  ],
 },
];

export default function UpgradeRequestModal({ open, onClose, currentTier = 'free' }) {
 const { token, user } = useAuthStore();
 const [selectedTier, setSelectedTier] = useState('pro');
 const [reason, setReason] = useState('');
 const [loading, setLoading] = useState(false);
 const [success, setSuccess] = useState(false);
 const [error, setError] = useState(null);
 const [billingAnnual, setBillingAnnual] = useState(true);

 const handleSubmit = async () => {
  if (!token) return;

  setLoading(true);
  setError(null);

  try {
   const res = await fetch('/api/usage/upgrade-request', {
    method: 'POST',
    headers: {
     'Authorization': `Bearer ${token}`,
     'Content-Type': 'application/json',
    },
    body: JSON.stringify({
     requestedTier: selectedTier,
     reason,
     userName: user?.name,
     userEmail: user?.email,
    }),
   });

   const data = await res.json();

   if (data.success) {
    setSuccess(true);
   } else {
    setError(data.message);
   }
  } catch (e) {
   setError(e.message);
  } finally {
   setLoading(false);
  }
 };

 const handleClose = () => {
  setSuccess(false);
  setError(null);
  setReason('');
  onClose();
 };

 return (
  <Dialog
   open={open}
   onClose={handleClose}
   maxWidth="md"
   fullWidth
   TransitionComponent={Zoom}
   transitionDuration={300}
   PaperProps={{
    sx: {
     bgcolor: 'white',
     backgroundImage: 'none',
     borderRadius: 3,
     overflow: 'hidden',
    },
   }}
  >
   {/* Header with gradient */}
   <Box sx={{
    background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
    px: 4,
    py: 3,
    textAlign: 'center',
   }}>
    <Typography sx={{ fontSize: 28, fontWeight: 700, color: 'white', mb: 1 }}>
     Choose Plan
    </Typography>

    {/* Billing Toggle */}
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5 }}>
     <Typography sx={{ fontSize: 14, color: billingAnnual ? 'rgba(255,255,255,0.5)' : 'white', fontWeight: 500 }}>
      Bill monthly
     </Typography>
     <Switch
      checked={billingAnnual}
      onChange={(e) => setBillingAnnual(e.target.checked)}
      sx={{
       '& .MuiSwitch-switchBase.Mui-checked': {
        color: '#22c55e',
       },
       '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
        bgcolor: '#22c55e',
       },
      }}
     />
     <Typography sx={{ fontSize: 14, color: billingAnnual ? 'white' : 'rgba(255,255,255,0.5)', fontWeight: 500 }}>
      Bill annually
     </Typography>
     <Chip
      size="small"
      label="Save 20%"
      sx={{
       ml: 0.5,
       height: 22,
       fontSize: 11,
       fontWeight: 600,
       bgcolor: '#22c55e',
       color: 'white',
       '& .MuiChip-label': { px: 1 },
      }}
     />
    </Box>

    <IconButton
     onClick={handleClose}
     sx={{
      position: 'absolute',
      top: 12,
      right: 12,
      color: 'rgba(255,255,255,0.7)',
      '&:hover': { color: 'white' },
     }}
    >
     <Close />
    </IconButton>
   </Box>

   <DialogContent sx={{ px: 4, py: 4, bgcolor: '#0f172a' }}>
    {success ? (
     <Fade in>
      <Box sx={{ textAlign: 'center', py: 4 }}>
       <Zoom in timeout={400}>
        <CheckCircle sx={{ fontSize: 64, color: '#22c55e', mb: 2 }} />
       </Zoom>
       <Typography sx={{ fontSize: 20, fontWeight: 600, color: 'white', mb: 1 }}>
        Request Submitted!
       </Typography>
       <Typography sx={{ fontSize: 14, color: '#94a3b8', maxWidth: 400, mx: 'auto' }}>
        We've received your upgrade request. Our team will review it and get back to you within 24 hours.
       </Typography>
      </Box>
     </Fade>
    ) : (
     <>
      {error && (
       <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
        {error}
       </Alert>
      )}

      {/* Tier Cards */}
      <Box sx={{ display: 'flex', gap: 2.5, mb: 3 }}>
       {tiers.map((tier, index) => {
        const Icon = tier.icon;
        const price = billingAnnual ? Math.round(tier.price * 0.8) : tier.price;

        return (
         <Grow in key={tier.id} timeout={300 + index * 100}>
          <Box
           onClick={() => setSelectedTier(tier.id)}
           sx={{
            flex: 1,
            p: 3,
            borderRadius: 3,
            bgcolor: selectedTier === tier.id ? '#1e293b' : 'rgba(30, 41, 59, 0.5)',
            border: `2px solid ${selectedTier === tier.id ? tier.color : 'rgba(255,255,255,0.1)'}`,
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            position: 'relative',
            '&:hover': {
             borderColor: tier.color,
             transform: 'translateY(-2px)',
            },
           }}
          >
           {tier.popular && (
            <Chip
             label="Popular"
             size="small"
             sx={{
              position: 'absolute',
              top: -10,
              right: 16,
              height: 22,
              fontSize: 10,
              fontWeight: 700,
              bgcolor: tier.color,
              color: 'white',
              boxShadow: `0 2px 8px ${tier.color}50`,
             }}
            />
           )}

           {/* Icon & Title */}
           <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <Icon sx={{ fontSize: 20, color: tier.color }} />
            <Typography sx={{ fontSize: 16, fontWeight: 600, color: 'white' }}>
             {tier.name}
            </Typography>
           </Box>

           <Typography sx={{ fontSize: 12, color: '#94a3b8', mb: 2 }}>
            {tier.description}
           </Typography>

           {/* Price */}
           <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.5, mb: 2 }}>
            <Typography sx={{ fontSize: 32, fontWeight: 700, color: 'white' }}>
             {price}
            </Typography>
            <Typography sx={{ fontSize: 14, color: '#94a3b8' }}>
             USD<span style={{ fontSize: 12 }}>/mo</span>
            </Typography>
           </Box>

           {/* Features */}
           <Typography sx={{ fontSize: 12, fontWeight: 600, color: '#94a3b8', mb: 1.5 }}>
            Features & Benefits
           </Typography>
           <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {tier.features.map((feature, i) => (
             <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#22c55e' }} />
              <Typography sx={{ fontSize: 12, color: '#cbd5e1' }}>
               {feature}
              </Typography>
             </Box>
            ))}
           </Box>

           {/* Button */}
           <Button
            variant={selectedTier === tier.id ? 'contained' : 'outlined'}
            fullWidth
            sx={{
             mt: 3,
             py: 1.25,
             borderRadius: 2,
             fontSize: 13,
             fontWeight: 600,
             textTransform: 'none',
             bgcolor: selectedTier === tier.id ? tier.color : 'transparent',
             borderColor: selectedTier === tier.id ? tier.color : 'rgba(255,255,255,0.2)',
             color: selectedTier === tier.id ? 'white' : '#94a3b8',
             '&:hover': {
              bgcolor: selectedTier === tier.id ? tier.color : 'rgba(255,255,255,0.05)',
              borderColor: tier.color,
             },
            }}
           >
            {tier.id === 'pro' ? 'Subscribe' : 'Purchase'}
           </Button>
          </Box>
         </Grow>
        );
       })}
      </Box>

      {/* Reason */}
      <TextField
       fullWidth
       multiline
       rows={2}
       placeholder="Tell us about your use case and why you need more capacity (optional)"
       value={reason}
       onChange={(e) => setReason(e.target.value)}
       sx={{
        mb: 2,
        '& .MuiOutlinedInput-root': {
         bgcolor: 'rgba(255,255,255,0.03)',
         color: 'white',
         fontSize: 14,
         borderRadius: 2,
         '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' },
         '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.2)' },
         '&.Mui-focused fieldset': { borderColor: '#6366f1' },
        },
        '& .MuiInputBase-input::placeholder': { color: '#64748b' },
       }}
      />

      <Box sx={{ p: 2, bgcolor: 'rgba(99, 102, 241, 0.08)', borderRadius: 2, border: '1px solid rgba(99, 102, 241, 0.2)' }}>
       <Typography sx={{ fontSize: 12, color: '#a5b4fc' }}>
        💡 <strong>Note:</strong> Currently using <strong>{currentTier}</strong> tier.
        After approval, your limits will be increased immediately.
       </Typography>
      </Box>
     </>
    )}
   </DialogContent>

   <DialogActions sx={{ px: 4, py: 2.5, bgcolor: '#0f172a', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
    {success ? (
     <Button
      variant="contained"
      onClick={handleClose}
      sx={{
       bgcolor: '#22c55e',
       color: 'white',
       fontWeight: 600,
       px: 4,
       borderRadius: 2,
       textTransform: 'none',
       '&:hover': { bgcolor: '#16a34a' },
      }}
     >
      Done
     </Button>
    ) : (
     <>
      <Button onClick={handleClose} sx={{ color: '#94a3b8', textTransform: 'none' }}>
       Cancel
      </Button>
      <Button
       variant="contained"
       onClick={handleSubmit}
       disabled={loading}
       startIcon={loading ? <CircularProgress size={16} /> : <Send sx={{ fontSize: 16 }} />}
       sx={{
        bgcolor: '#6366f1',
        fontWeight: 600,
        px: 3,
        borderRadius: 2,
        textTransform: 'none',
        '&:hover': { bgcolor: '#4f46e5' },
       }}
      >
       {loading ? 'Submitting...' : 'Submit Request'}
      </Button>
     </>
    )}
   </DialogActions>
  </Dialog>
 );
}
