'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Typography,
  TextField,
  Button,
  Link,
  Alert,
  CircularProgress,
} from '@mui/material';
import { useAuthStore } from '@/store/authStore';
import FlowLogo from '@/components/FlowLogo';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuthStore();

  const [isLogin, setIsLogin] = useState(true);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleNext = () => {
    if (step === 1 && formData.email) {
      setStep(2);
    }
  };

  const handleBack = () => {
    setStep(1);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isLogin && step === 1) {
      if (formData.email) handleNext();
      return;
    }

    if (!isLogin && (!formData.name || !formData.email || !formData.password)) {
      setError('Please provide name, email, and password');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
      const body = isLogin
        ? { email: formData.email, password: formData.password }
        : formData;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Something went wrong');
      }

      login(data.user, data.token);
      router.push('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setStep(1);
    setError('');
    setFormData({ name: '', email: '', password: '' });
  };

  const inputStyle = {
    flex: 1,
    '& .MuiOutlinedInput-root': {
      borderRadius: 0,
      bgcolor: 'white',
      '& fieldset': { borderColor: '#d1d5db' },
      '&:hover fieldset': { borderColor: '#a1a1aa' },
      '&.Mui-focused fieldset': { borderColor: '#a1a1aa', borderWidth: 1 },
    },
    '& .MuiInputBase-input': {
      padding: '10px 14px',
      fontSize: 14,
      fontFamily: '"Nunito", sans-serif',
    },
  };

  const buttonStyle = {
    bgcolor: '#84cc16',
    color: '#18181b',
    fontWeight: 700,
    px: 3,
    height: 44,
    borderRadius: 0,
    textTransform: 'none',
    fontSize: 14,
    minWidth: 70,
    boxShadow: 'none',
    fontFamily: '"Nunito", sans-serif',
    '&:hover': { bgcolor: '#65a30d', boxShadow: 'none' },
    '&:disabled': { bgcolor: '#d4d4d4', color: '#737373' },
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'white', fontFamily: '"Nunito", sans-serif' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 3, py: 2, position: 'absolute', top: 0, left: 0, right: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <FlowLogo size={24} color="#18181b" />
          <Typography sx={{ fontSize: 18, fontWeight: 700, color: '#18181b', fontFamily: '"Nunito", sans-serif' }}>Flow</Typography>
        </Box>
        <Button
          variant="outlined"
          size="small"
          onClick={toggleMode}
          sx={{
            borderColor: '#84cc16',
            color: '#18181b',
            fontWeight: 600,
            px: 2.5,
            py: 0.5,
            borderRadius: 1,
            textTransform: 'none',
            fontSize: 13,
            fontFamily: '"Nunito", sans-serif',
            '&:hover': { borderColor: '#65a30d', bgcolor: 'transparent' },
          }}
        >
          {isLogin ? 'Sign Up' : 'Sign In'}
        </Button>
      </Box>

      {/* Main Content */}
      <Box sx={{ width: '100%', maxWidth: 420, mx: 'auto', pt: 14, px: 2 }}>
        {/* Logo */}
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2.5 }}>
          <Box sx={{ width: 48, height: 48, borderRadius: 2, bgcolor: '#84cc16', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FlowLogo size={28} color="#18181b" />
          </Box>
        </Box>

        {/* Title */}
        <Typography sx={{ fontSize: 26, fontWeight: 700, color: '#18181b', textAlign: 'center', mb: 4, fontFamily: '"Nunito", sans-serif' }}>
          {isLogin ? 'Sign in to Flow' : 'Create your account'}
        </Typography>

        {/* Error */}
        {error && (
          <Alert severity="warning" sx={{ mb: 3, borderRadius: 1, bgcolor: '#fef3c7', color: '#92400e', fontFamily: '"Nunito", sans-serif' }}>
            {error}
          </Alert>
        )}

        {/* Form */}
        <Box component="form" onSubmit={handleSubmit}>
          {/* SIGN IN */}
          {isLogin && (
            <>
              {step === 1 && (
                <>
                  <Typography sx={{ fontSize: 13, fontWeight: 600, color: '#18181b', mb: 1, fontFamily: '"Nunito", sans-serif' }}>
                    Email <span style={{ color: '#84cc16' }}>or username</span>
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'stretch', border: '1px solid #d1d5db', borderRadius: 0, overflow: 'hidden', height: 44 }}>
                    <TextField
                      fullWidth
                      name="email"
                      type="email"
                      placeholder="Enter your email or username..."
                      value={formData.email}
                      onChange={handleChange}
                      required
                      variant="outlined"
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 0,
                          height: '100%',
                          '& fieldset': { border: 'none' },
                        },
                        '& .MuiInputBase-input': { padding: '0 14px', fontSize: 14, fontFamily: '"Nunito", sans-serif', height: '100%' },
                      }}
                    />
                    <Button type="submit" sx={{ bgcolor: '#84cc16', color: '#18181b', fontWeight: 700, px: 3, borderRadius: 0, textTransform: 'none', fontSize: 14, minWidth: 70, boxShadow: 'none', borderLeft: '1px solid #d1d5db', alignSelf: 'stretch', '&:hover': { bgcolor: '#65a30d' } }}>Next</Button>
                  </Box>
                </>
              )}

              {step === 2 && (
                <>
                  <Box sx={{ mb: 3 }}>
                    <Typography sx={{ fontSize: 13, color: '#71717a', mb: 0.5, fontFamily: '"Nunito", sans-serif' }}>Signing in as</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography sx={{ fontSize: 14, fontWeight: 600, color: '#18181b', fontFamily: '"Nunito", sans-serif' }}>{formData.email}</Typography>
                      <Link component="button" type="button" onClick={handleBack} sx={{ fontSize: 13, color: '#84cc16', fontWeight: 600, textDecoration: 'none', fontFamily: '"Nunito", sans-serif' }}>Change</Link>
                    </Box>
                  </Box>

                  <Typography sx={{ fontSize: 13, fontWeight: 600, color: '#18181b', mb: 1, fontFamily: '"Nunito", sans-serif' }}>Password</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'stretch', border: '1px solid #d1d5db', borderRadius: 0, overflow: 'hidden', height: 44 }}>
                    <TextField
                      fullWidth
                      name="password"
                      type="password"
                      placeholder="Enter your password..."
                      value={formData.password}
                      onChange={handleChange}
                      required
                      autoFocus
                      variant="outlined"
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 0,
                          height: '100%',
                          '& fieldset': { border: 'none' },
                        },
                        '& .MuiInputBase-input': { padding: '0 14px', fontSize: 14, fontFamily: '"Nunito", sans-serif', height: '100%' },
                      }}
                    />
                    <Button type="submit" disabled={loading} sx={{ bgcolor: '#84cc16', color: '#18181b', fontWeight: 700, px: 2.5, borderRadius: 0, textTransform: 'none', fontSize: 13, minWidth: 95, boxShadow: 'none', borderLeft: '1px solid #d1d5db', alignSelf: 'stretch', '&:hover': { bgcolor: '#65a30d' }, '&:disabled': { bgcolor: '#d4d4d4' } }}>
                      {loading ? <CircularProgress size={16} sx={{ color: '#18181b' }} /> : <>Sign In</>}
                    </Button>
                  </Box>
                </>
              )}
            </>
          )}

          {/* SIGN UP */}
          {!isLogin && (
            <>
              <Typography sx={{ fontSize: 13, fontWeight: 600, color: '#18181b', mb: 1, fontFamily: '"Nunito", sans-serif' }}>Full name</Typography>
              <Box sx={{ border: '1px solid #d1d5db', borderRadius: 0, mb: 2.5 }}>
                <TextField
                  fullWidth
                  name="name"
                  placeholder="Enter your full name..."
                  value={formData.name}
                  onChange={handleChange}
                  required
                  variant="outlined"
                  sx={{
                    '& .MuiOutlinedInput-root': { borderRadius: 0, height: 44, '& fieldset': { border: 'none' } },
                    '& .MuiInputBase-input': { padding: '0 14px', fontSize: 14, fontFamily: '"Nunito", sans-serif' },
                  }}
                />
              </Box>

              <Typography sx={{ fontSize: 13, fontWeight: 600, color: '#18181b', mb: 1, fontFamily: '"Nunito", sans-serif' }}>Email</Typography>
              <Box sx={{ border: '1px solid #d1d5db', borderRadius: 0, mb: 2.5 }}>
                <TextField
                  fullWidth
                  name="email"
                  type="email"
                  placeholder="Enter your email..."
                  value={formData.email}
                  onChange={handleChange}
                  required
                  variant="outlined"
                  sx={{
                    '& .MuiOutlinedInput-root': { borderRadius: 0, height: 44, '& fieldset': { border: 'none' } },
                    '& .MuiInputBase-input': { padding: '0 14px', fontSize: 14, fontFamily: '"Nunito", sans-serif' },
                  }}
                />
              </Box>

              <Typography sx={{ fontSize: 13, fontWeight: 600, color: '#18181b', mb: 1, fontFamily: '"Nunito", sans-serif' }}>Password</Typography>
              <Box sx={{ display: 'flex', alignItems: 'stretch', border: '1px solid #d1d5db', borderRadius: 0, overflow: 'hidden', height: 44 }}>
                <TextField
                  fullWidth
                  name="password"
                  type="password"
                  placeholder="Enter your password..."
                  value={formData.password}
                  onChange={handleChange}
                  required
                  variant="outlined"
                  sx={{
                    '& .MuiOutlinedInput-root': { borderRadius: 0, height: '100%', '& fieldset': { border: 'none' } },
                    '& .MuiInputBase-input': { padding: '0 14px', fontSize: 14, fontFamily: '"Nunito", sans-serif', height: '100%' },
                  }}
                />
                <Button type="submit" disabled={loading} sx={{ bgcolor: '#84cc16', color: '#18181b', fontWeight: 700, px: 3, borderRadius: 0, textTransform: 'none', fontSize: 14, minWidth: 70, boxShadow: 'none', borderLeft: '1px solid #d1d5db', alignSelf: 'stretch', '&:hover': { bgcolor: '#65a30d' }, '&:disabled': { bgcolor: '#d4d4d4' } }}>
                  {loading ? <CircularProgress size={18} sx={{ color: '#18181b' }} /> : 'Next'}
                </Button>
              </Box>
            </>
          )}

          {/* Toggle Link */}
          <Box sx={{ textAlign: 'center', mt: 3 }}>
            <Link
              component="button"
              type="button"
              onClick={toggleMode}
              sx={{ fontSize: 14, color: '#84cc16', fontWeight: 600, textDecoration: 'none', fontFamily: '"Nunito", sans-serif', '&:hover': { textDecoration: 'underline' } }}
            >
              {isLogin ? 'Create an account' : 'Already have an account? Sign in'}
            </Link>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
