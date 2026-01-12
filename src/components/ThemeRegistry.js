'use client';

import { createTheme, ThemeProvider, CssBaseline } from '@mui/material';

const theme = createTheme({
 palette: {
  mode: 'light',
  primary: {
   main: '#84cc16',
   light: '#a3e635',
   dark: '#65a30d',
  },
  secondary: {
   main: '#18181b',
   light: '#3f3f46',
   dark: '#09090b',
  },
  background: {
   default: '#f1f5f9',
   paper: '#ffffff',
  },
  text: {
   primary: '#18181b',
   secondary: '#64748b',
  },
  divider: '#e5e7eb',
  success: {
   main: '#84cc16',
   light: '#a3e635',
   dark: '#65a30d',
  },
  warning: {
   main: '#f59e0b',
   light: '#fbbf24',
   dark: '#d97706',
  },
  error: {
   main: '#ef4444',
   light: '#f87171',
   dark: '#dc2626',
  },
 },
 typography: {
  fontFamily: '"Nunito", sans-serif !important',
  h1: { fontWeight: 700 },
  h2: { fontWeight: 700 },
  h3: { fontWeight: 600 },
  h4: { fontWeight: 600 },
  h5: { fontWeight: 600 },
  h6: { fontWeight: 600 },
  button: {
   textTransform: 'none',
   fontWeight: 600,
  },
 },
 shape: {
  borderRadius: 8,
 },
 shadows: [
  'none',
  '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
  '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
  '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
  '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
  ...Array(18).fill('0 25px 50px -12px rgba(0, 0, 0, 0.25)'),
 ],
 components: {
  MuiCssBaseline: {
   styleOverrides: {
    body: {
     fontFamily: '"Nunito", sans-serif',
     backgroundColor: '#f1f5f9',
     scrollbarWidth: 'thin',
     scrollbarColor: '#d1d5db transparent',
    },
   },
  },
  MuiButton: {
   styleOverrides: {
    root: {
     borderRadius: 6,
     padding: '8px 16px',
     fontSize: '0.875rem',
     fontWeight: 600,
    },
    contained: {
     boxShadow: 'none',
     '&:hover': {
      boxShadow: '0 4px 12px rgba(132, 204, 22, 0.3)',
     },
    },
    outlined: {
     borderColor: '#e5e7eb',
     '&:hover': {
      borderColor: '#84cc16',
      backgroundColor: 'rgba(132, 204, 22, 0.05)',
     },
    },
   },
  },
  MuiTextField: {
   styleOverrides: {
    root: {
     '& .MuiOutlinedInput-root': {
      borderRadius: 6,
      backgroundColor: '#ffffff',
      '& fieldset': {
       borderColor: '#e5e7eb',
      },
      '&:hover fieldset': {
       borderColor: '#84cc16',
      },
      '&.Mui-focused fieldset': {
       borderColor: '#84cc16',
       borderWidth: 2,
      },
     },
    },
   },
  },
  MuiCard: {
   styleOverrides: {
    root: {
     borderRadius: 12,
     boxShadow: '0 1px 3px rgba(0, 0, 0, 0.08)',
     border: 'none',
    },
   },
  },
  MuiChip: {
   styleOverrides: {
    root: {
     fontWeight: 500,
     borderRadius: 6,
    },
   },
  },
  MuiIconButton: {
   styleOverrides: {
    root: {
     borderRadius: 8,
    },
   },
  },
  MuiMenu: {
   styleOverrides: {
    paper: {
     borderRadius: 10,
     boxShadow: '0 10px 40px rgba(0, 0, 0, 0.12)',
     border: '1px solid #e5e7eb',
    },
   },
  },
  MuiMenuItem: {
   styleOverrides: {
    root: {
     borderRadius: 6,
     margin: '2px 6px',
     padding: '8px 12px',
     '&:hover': {
      backgroundColor: '#f7fee7',
     },
    },
   },
  },
  MuiDrawer: {
   styleOverrides: {
    paper: {
     borderRight: '1px solid #e5e7eb',
    },
   },
  },
  MuiDialog: {
   styleOverrides: {
    paper: {
     borderRadius: 12,
     boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    },
   },
  },
  MuiDialogTitle: {
   styleOverrides: {
    root: {
     fontSize: '1.125rem',
     fontWeight: 600,
    },
   },
  },
  MuiTooltip: {
   styleOverrides: {
    tooltip: {
     backgroundColor: '#18181b',
     fontSize: '0.75rem',
     borderRadius: 6,
     padding: '6px 10px',
    },
    arrow: {
     color: '#18181b',
    },
   },
  },
  MuiAlert: {
   styleOverrides: {
    root: {
     borderRadius: 8,
    },
    standardSuccess: {
     backgroundColor: '#ecfccb',
     color: '#3f6212',
    },
    standardError: {
     backgroundColor: '#fee2e2',
     color: '#991b1b',
    },
   },
  },
  MuiAvatar: {
   styleOverrides: {
    root: {
     fontWeight: 600,
    },
   },
  },
  MuiDivider: {
   styleOverrides: {
    root: {
     borderColor: '#e5e7eb',
    },
   },
  },
 },
});

export default function ThemeRegistry({ children }) {
 return (
  <ThemeProvider theme={theme}>
   <CssBaseline />
   {children}
  </ThemeProvider>
 );
}
