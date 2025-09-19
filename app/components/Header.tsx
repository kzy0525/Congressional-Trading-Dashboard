'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu, X, Upload, Settings, User as UserIcon, TrendingUp } from 'lucide-react';

import { User } from '../types';

interface HeaderProps {
  onUploadClick?: () => void;
  user?: User | null;
  onSignIn?: () => void;
  onSignOut?: () => void;
}

export default function Header({ onUploadClick, user, onSignIn, onSignOut }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="bg-dark-800 border-b border-dark-700">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-2">
            <TrendingUp className="h-8 w-8 text-primary-500" />
            <h1 className="text-xl font-bold text-white">
              Congressional Trades
            </h1>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link href="/" className="text-gray-300 hover:text-white transition-colors">
              Dashboard
            </Link>
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center space-x-4">
            <button 
              onClick={onUploadClick}
              className="flex items-center space-x-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              <Upload className="h-4 w-4" />
              <span className="hidden sm:inline">Upload Data</span>
            </button>
            
            <button className="p-2 text-gray-300 hover:text-white transition-colors">
              <Settings className="h-5 w-5" />
            </button>
            
            {user ? (
              <div className="flex items-center space-x-2">
                <div className="text-sm text-gray-300">
                  Welcome, {user.name}
                </div>
                <button
                  onClick={onSignOut}
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                onClick={onSignIn}
                className="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors"
              >
                <UserIcon className="h-5 w-5" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 text-gray-300 hover:text-white transition-colors"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-dark-700">
            <nav className="flex flex-col space-y-4">
              <Link href="/" className="text-gray-300 hover:text-white transition-colors">
                Dashboard
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
