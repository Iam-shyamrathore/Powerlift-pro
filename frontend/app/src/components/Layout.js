import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navigation from './Navigation';
import Header from './Header';
import InstallPrompt from './InstallPrompt';
import { usePWA } from '../contexts/PWAContext';

const Layout = () => {
  const location = useLocation();
  const { isOnline } = usePWA();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Offline indicator */}
      {!isOnline && (
        <div className="bg-red-600 text-white text-center py-2 text-sm">
          <span className="inline-flex items-center">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 5.636l-12.728 12.728m0-12.728l12.728 12.728" />
            </svg>
            You are offline. Some features may be limited.
          </span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Header />
        
        <main className="py-8">
          <Outlet />
        </main>
        
        <Navigation />
      </div>
      
      <InstallPrompt />
    </div>
  );
};

export default Layout;