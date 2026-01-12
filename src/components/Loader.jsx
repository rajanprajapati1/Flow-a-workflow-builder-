import React from 'react';
import Box from '@mui/material/Box'

const Loader = () => {
 return (
  <Box sx={{
   display: 'flex',
   alignItems: 'center',
   justifyContent: 'center',
   width: '100%',
   height: '100vh'
  }} >
   <span className="loader_flow"></span>
  </Box>
 )
}

export default Loader