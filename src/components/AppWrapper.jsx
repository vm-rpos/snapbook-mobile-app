// src/components/AppWrapper.jsx
import React, { useState, useEffect } from 'react';
import { Network } from '@capacitor/network';
import { Toast } from '@capacitor/toast';
import './AppWrapper.css';

const AppWrapper = ({ children }) => {
  const [isOnline, setIsOnline] = useState(true); // Start optimistic
  const [canAccessBackend, setCanAccessBackend] = useState(true); // Start optimistic
  const [showOfflinePage, setShowOfflinePage] = useState(false);
  const backendUrl = 'https://snapbook-be-render-zqky.onrender.com';
  const timeoutDuration = 5000; // 5 second timeout for fetch requests
  const [retryCount, setRetryCount] = useState(0);
  const maxRetries = 2;

  // Function to check network status using Capacitor or browser API
  const updateOnlineStatus = async () => {
    try {
      // First try Capacitor's Network plugin
      const status = await Network.getStatus();
      const online = status.connected;
      setIsOnline(online);
      
      if (!online) {
        setCanAccessBackend(false);
        setShowOfflinePage(true);
      }
      
      return online;
    } catch (error) {
      // Fallback to navigator.onLine
      const online = navigator.onLine;
      setIsOnline(online);
      
      if (!online) {
        setCanAccessBackend(false);
        setShowOfflinePage(true);
      }
      
      return online;
    }
  };

  // More efficient backend check using NetworkDetector pattern
  const checkBackendStatus = async () => {
    if (!isOnline) {
      setCanAccessBackend(false);
      setShowOfflinePage(true);
      return false;
    }

    try {
      setRetryCount(0);
      
      // First try a faster HEAD request to favicon (minimal data transfer)
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeoutDuration);
      
      try {
        await fetch(`${backendUrl}/favicon.ico`, {
          method: 'HEAD',
          cache: 'no-cache',
          signal: controller.signal,
          mode: 'no-cors'
        });
        
        clearTimeout(timeoutId);
        setCanAccessBackend(true);
        setShowOfflinePage(false);
        return true;
      } catch (initialError) {
        // If favicon check fails, try the login endpoint as fallback
        if (retryCount < maxRetries) {
          setRetryCount(prev => prev + 1);
          
          const retryController = new AbortController();
          const retryTimeoutId = setTimeout(() => retryController.abort(), timeoutDuration);
          
          try {
            const response = await fetch(`${backendUrl}/login`, {
              method: 'HEAD', // HEAD is faster than GET
              cache: 'no-cache',
              signal: retryController.signal,
              mode: 'no-cors'
            });
            
            clearTimeout(retryTimeoutId);
            setCanAccessBackend(true);
            setShowOfflinePage(false);
            return true;
          } catch (retryError) {
            clearTimeout(retryTimeoutId);
            setCanAccessBackend(false);
            setShowOfflinePage(true);
            console.error('Backend retry check failed:', retryError);
            return false;
          }
        }
        
        setCanAccessBackend(false);
        setShowOfflinePage(true);
        console.error('Initial backend check failed:', initialError);
        return false;
      }
    } catch (error) {
      setCanAccessBackend(false);
      setShowOfflinePage(true);
      console.error('All backend checks failed:', error);
      return false;
    }
  };

  useEffect(() => {
    // Initialize with optimistic assumptions, then check actual status
    const initializeConnection = async () => {
      // Assume online initially to show content faster
      setShowOfflinePage(false);
      
      // Check actual connectivity in the background
      const isActuallyOnline = await updateOnlineStatus();
      
      if (isActuallyOnline) {
        // Use setTimeout to avoid blocking the UI
        setTimeout(() => {
          checkBackendStatus();
        }, 100);
      }
    };
    
    initializeConnection();

    // Capacitor network status listener
    const capacitorListener = Network.addListener('networkStatusChange', async (status) => {
      const online = status.connected;
      setIsOnline(online);
      
      if (online) {
        await checkBackendStatus();
        if (canAccessBackend) {
          showToast('Back online');
        }
      } else {
        setCanAccessBackend(false);
        setShowOfflinePage(true);
        showToast('Connection lost');
      }
    });

    // Standard browser listeners as fallback
    const handleOnline = async () => {
      setIsOnline(true);
      await checkBackendStatus();
      if (canAccessBackend) {
        showToast('Back online');
      }
    };
    
    const handleOffline = () => {
      setIsOnline(false);
      setCanAccessBackend(false);
      setShowOfflinePage(true);
      showToast('Connection lost');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      capacitorListener.remove();
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const showToast = async (message) => {
    try {
      await Toast.show({
        text: message,
        position: 'bottom',
      });
    } catch (error) {
      console.error('Toast error:', error);
    }
  };

  const handleRetry = async () => {
    const wasOnline = isOnline;
    const currentlyOnline = await updateOnlineStatus();
    
    if (currentlyOnline) {
      const canAccess = await checkBackendStatus();
      if (!canAccess) {
        showToast('Online but backend unavailable');
      } else {
        showToast('Connection restored');
        
        // Only reload if we were previously offline and now everything is working
        if (!wasOnline || !canAccessBackend) {
          window.location.reload();
        }
      }
    } else {
      showToast('Still offline. Check connection.');
    }
  };

  if (showOfflinePage) {
    return (
      <div className="app-wrapper">
        <OfflinePage 
          onRetry={handleRetry} 
          isBackendDown={isOnline && !canAccessBackend}
        />
      </div>
    );
  }

  return <div className="app-wrapper">{children}</div>;
};

const OfflinePage = ({ onRetry, isBackendDown }) => {
  return (
    <div className="offline-page">
      <h1>{isBackendDown ? 'Service Unavailable' : 'You\'re Offline'}</h1>
      <p>
        {isBackendDown 
          ? 'Our servers are currently unavailable. Please try again later.'
          : 'Please check your internet connection and try again.'}
      </p>
      <button onClick={onRetry} className="retry-button">
        Retry Connection
      </button>
    </div>
  );
};

export default AppWrapper;