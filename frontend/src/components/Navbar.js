import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from './ui/button';
import { LogOut, Home, PenTool, User } from 'lucide-react';

export default function Navbar({ user, onLogout }) {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* Desktop Navigation */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 hidden md:block" data-testid="navbar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center space-x-2" data-testid="logo-link">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
                <PenTool className="w-5 h-5 text-white" />
              </div>
              <span className="text-2xl font-bold text-gray-800">
                StoryForge
              </span>
            </Link>

            <div className="flex items-center space-x-2">
              <Link to="/" data-testid="home-nav-link">
                <Button
                  variant={isActive('/') ? 'default' : 'ghost'}
                  className="btn-hover"
                >
                  <Home className="w-4 h-4 mr-2" />
                  Home
                </Button>
              </Link>
              <Link to="/create" data-testid="create-nav-link">
                <Button
                  variant={isActive('/create') ? 'default' : 'ghost'}
                  className="btn-hover"
                >
                  <PenTool className="w-4 h-4 mr-2" />
                  Create
                </Button>
              </Link>
              <Link to="/account" data-testid="account-nav-link">
                <Button
                  variant={isActive('/account') ? 'default' : 'ghost'}
                  className="btn-hover"
                >
                  <User className="w-4 h-4 mr-2" />
                  Account
                </Button>
              </Link>
              <Button
                variant="outline"
                onClick={onLogout}
                className="btn-hover"
                data-testid="logout-button"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Top Bar */}
      <div className="md:hidden bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="flex justify-between items-center h-14 px-4">
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-9 h-9 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center">
              <PenTool className="w-4 h-4 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-800">StoryForge</span>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            onClick={onLogout}
            data-testid="mobile-logout-button"
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-nav md:hidden" data-testid="mobile-nav">
        <div className="flex justify-around items-center h-16 px-4">
          <Link to="/" className="flex flex-col items-center" data-testid="mobile-home-link">
            <div className={`p-2 rounded-lg ${isActive('/') ? 'bg-emerald-100' : ''}`}>
              <Home className={`w-5 h-5 ${isActive('/') ? 'text-emerald-600' : 'text-gray-600'}`} />
            </div>
            <span className={`text-xs mt-1 ${isActive('/') ? 'text-emerald-600 font-medium' : 'text-gray-600'}`}>Home</span>
          </Link>
          <Link to="/create" className="flex flex-col items-center" data-testid="mobile-create-link">
            <div className={`p-2 rounded-lg ${isActive('/create') ? 'bg-emerald-100' : ''}`}>
              <PenTool className={`w-5 h-5 ${isActive('/create') ? 'text-emerald-600' : 'text-gray-600'}`} />
            </div>
            <span className={`text-xs mt-1 ${isActive('/create') ? 'text-emerald-600 font-medium' : 'text-gray-600'}`}>Create</span>
          </Link>
          <Link to="/account" className="flex flex-col items-center" data-testid="mobile-account-link">
            <div className={`p-2 rounded-lg ${isActive('/account') ? 'bg-emerald-100' : ''}`}>
              <User className={`w-5 h-5 ${isActive('/account') ? 'text-emerald-600' : 'text-gray-600'}`} />
            </div>
            <span className={`text-xs mt-1 ${isActive('/account') ? 'text-emerald-600 font-medium' : 'text-gray-600'}`}>Account</span>
          </Link>
        </div>
      </nav>
    </>
  );
}