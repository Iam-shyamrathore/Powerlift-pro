import React, { useState, useEffect } from 'react';
import { usePWA } from '../contexts/PWAContext';

const InstallPrompt = () => {
  const { canInstall, promptInstall, isInstalled } = usePWA();
  const [showPrompt, setShowPrompt] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const hasBeenDismissed = localStorage.getItem('install-prompt-dismissed');
    if (canInstall && !isInstalled && !hasBeenDismissed) {
      const timer = setTimeout(() => setShowPrompt(true), 3000);
      return () => clearTimeout(timer);
    }
  }, [canInstall, isInstalled]);

  const handleInstall = async () => {
    const installed = await promptInstall();
    if (installed) {
      setShowPrompt(false);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    setDismissed(true);
    localStorage.setItem('install-prompt-dismissed', 'true');
  };

  if (!showPrompt || isInstalled || dismissed) return null;

  return (
    <div className="fixed bottom-20 left-4 right-4 bg-gradient-to-r from-orange-500 to-red-600 rounded-lg p-4 shadow-lg z-50 max-w-sm mx-auto">
      <div className="flex items-start space-x-3">
        <div className="text-2xl">📱</div>
        <div className="flex-1">
          <h3 className="text-white font-semibold text-sm">Install PowerLift Pro</h3>
          <p className="text-orange-100 text-xs mt-1">
            Install our app for the best experience with offline support!
          </p>
        </div>
        <button
          onClick={handleDismiss}
          className="text-orange-200 hover:text-white"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="flex space-x-2 mt-3">
        <button
          onClick={handleInstall}
          className="bg-white text-orange-600 px-3 py-1 rounded text-sm font-medium hover:bg-orange-50 transition-colors flex-1"
        >
          Install
        </button>
        <button
          onClick={handleDismiss}
          className="border border-orange-200 text-white px-3 py-1 rounded text-sm hover:bg-orange-600 transition-colors"
        >
          Later
        </button>
      </div>
    </div>
  );
};

export default InstallPrompt;