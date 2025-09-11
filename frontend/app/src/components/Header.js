import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { usePWA } from '../contexts/PWAContext';
import { Bell, LogOut, Download, User } from 'lucide-react';

const Header = () => {
  const { user, logout } = useAuth();
  const { promptInstall, canInstall } = usePWA();

  return (
    <header className="py-4 sm:py-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        {/* Logo and App Name - Links to Dashboard */}
        <Link to="/" className="flex items-center gap-2">
          <div className="text-3xl font-bold text-orange-500">
            💪
            <span className="hidden sm:inline"> PowerLift Pro</span>
          </div>
        </Link>
        
        {/* Action Icons and User Info */}
        <div className="flex items-center space-x-2 sm:space-x-4">
          {canInstall && (
            <button
              onClick={promptInstall}
              className="text-gray-300 hover:text-white p-2 rounded-full transition-colors"
              title="Install App"
            >
              <Download className="w-5 h-5" />
            </button>
          )}
          
          <button
            className="text-gray-300 hover:text-white p-2 rounded-full transition-colors"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
          </button>
          
          {/* User Profile and Logout */}
          <div className="flex items-center space-x-3">
            <Link to="/profile" className="flex items-center gap-3 bg-white/5 hover:bg-white/10 p-2 rounded-full transition-colors">
               <div className="bg-orange-500/80 rounded-full p-1.5">
                  <User className="w-4 h-4 text-white"/>
               </div>
               <div className="text-right hidden md:block">
                <div className="text-sm font-medium text-white leading-tight">
                  {user?.username}
                </div>
                <div className="text-xs text-gray-400 leading-tight">
                  {user?.weightClass} category
                </div>
              </div>
            </Link>
            
            <button
              onClick={logout}
              className="text-gray-300 hover:text-red-400 p-2 rounded-full transition-colors"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;

