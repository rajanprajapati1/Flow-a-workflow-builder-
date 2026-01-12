'use client';

import { Box } from '@mui/material';

export default function FlowLogo({ size = 40, color = '#18181b' }) {
 return (
  <Box
   sx={{
    width: size,
    height: size,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
   }}
  >
   <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
   >
    {/* Geometric arrow/triangles logo */}
    <path
     d="M25 75L50 25L75 75"
     stroke={color}
     strokeWidth="8"
     strokeLinecap="round"
     strokeLinejoin="round"
     fill="none"
    />
    <path
     d="M15 55L40 55L65 15"
     stroke={color}
     strokeWidth="8"
     strokeLinecap="round"
     strokeLinejoin="round"
     fill="none"
    />
    <path
     d="M35 85L60 45L85 45"
     stroke={color}
     strokeWidth="8"
     strokeLinecap="round"
     strokeLinejoin="round"
     fill="none"
    />
   </svg>
  </Box>
 );
}
