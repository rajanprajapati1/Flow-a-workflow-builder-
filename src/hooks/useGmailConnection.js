'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';

export function useGmailConnection() {
 const { token, user } = useAuthStore();
 const [gmailStatus, setGmailStatus] = useState({
  loading: true,
  connected: false,
  email: null,
  name: null,
  picture: null,
  expired: false,
  configured: true, // Whether OAuth is configured on server
  configError: null,
  setupGuide: null,
 });

 // Check Gmail connection status
 const checkStatus = useCallback(async () => {
  if (!token) {
   setGmailStatus(prev => ({ ...prev, loading: false }));
   return;
  }

  try {
   // First check if OAuth is configured on server
   const configRes = await fetch('/api/gmail/auth?checkConfig=true');
   const configData = await configRes.json();

   if (!configData.config?.ready) {
    setGmailStatus({
     loading: false,
     connected: false,
     email: null,
     name: null,
     picture: null,
     expired: false,
     configured: false,
     configError: configData.message || 'Gmail OAuth not configured',
     setupGuide: configData.setupGuide,
    });
    return;
   }

   // Check user's Gmail connection status
   const res = await fetch('/api/gmail/status', {
    headers: { Authorization: `Bearer ${token}` },
   });
   const data = await res.json();

   setGmailStatus({
    loading: false,
    connected: data.connected || false,
    email: data.email || null,
    name: data.name || null,
    picture: data.picture || null,
    expired: data.expired || false,
    configured: true,
    configError: null,
    setupGuide: null,
   });
  } catch (error) {
   console.error('Gmail status check error:', error);
   setGmailStatus(prev => ({ ...prev, loading: false }));
  }
 }, [token]);

 // Initial check
 useEffect(() => {
  checkStatus();
 }, [checkStatus]);

 // Connect Gmail - opens OAuth popup
 const connectGmail = useCallback(async (nodeId, workflowId) => {
  if (!token || !user) {
   console.error('User not authenticated');
   return { success: false, error: 'User not authenticated' };
  }

  try {
   const userId = user._id || user.id;
   const res = await fetch(
    `/api/gmail/auth?userId=${userId}&nodeId=${nodeId}&workflowId=${workflowId}`,
    { headers: { Authorization: `Bearer ${token}` } }
   );
   const data = await res.json();

   if (!data.success) {
    // Gmail not configured on server
    setGmailStatus(prev => ({
     ...prev,
     configured: false,
     configError: data.message,
     setupGuide: data.setupGuide,
    }));
    return { success: false, error: data.message, setupGuide: data.setupGuide };
   }

   if (data.authUrl) {
    // Open OAuth in popup
    const width = 600;
    const height = 700;
    const left = window.screenX + (window.innerWidth - width) / 2;
    const top = window.screenY + (window.innerHeight - height) / 2;

    const popup = window.open(
     data.authUrl,
     'gmail-oauth',
     `width=${width},height=${height},left=${left},top=${top}`
    );

    // Check for popup close and refresh status
    const checkClosed = setInterval(() => {
     if (popup?.closed) {
      clearInterval(checkClosed);
      checkStatus();
     }
    }, 1000);

    return { success: true };
   }
  } catch (error) {
   console.error('Gmail connect error:', error);
   return { success: false, error: error.message };
  }
 }, [token, user, checkStatus]);

 // Disconnect Gmail
 const disconnectGmail = useCallback(async () => {
  if (!token) return;

  try {
   const res = await fetch('/api/gmail/status', {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
   });
   const data = await res.json();

   if (data.success) {
    setGmailStatus(prev => ({
     ...prev,
     connected: false,
     email: null,
     name: null,
     picture: null,
     expired: false,
    }));
   }
  } catch (error) {
   console.error('Gmail disconnect error:', error);
  }
 }, [token]);

 return {
  ...gmailStatus,
  checkStatus,
  connectGmail,
  disconnectGmail,
 };
}

