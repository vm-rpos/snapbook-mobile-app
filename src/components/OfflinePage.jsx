// src/components/OfflinePage.jsx
import React from 'react';
import { Button } from 'react-bootstrap'; // or your preferred UI library

const OfflinePage = ({ onRetry }) => {
  return (
    <div className="offline-page">
      <h1>You're Offline</h1>
      <p>Please check your internet connection and try again.</p>
      <Button 
        variant="primary" 
        onClick={onRetry}
        className="retry-button"
      >
        Retry Connection
      </Button>
    </div>
  );
};

export default OfflinePage;