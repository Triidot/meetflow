import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Video, Calendar, History, Shield, User, LogOut, Plus, LogIn, Menu, X, Settings } from 'lucide-react';

export const Header = ({ onOpenCreateModal, onOpenJoinModal }) => {
  const { user, logout, isAdmin, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 glass-nav">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/25 group-hover:scale-105 transition-transform">
            <Video className="w-5 h-5 text-white" />
          </div>
          <span className="font-heading font-extrabold text-2xl tracking-tight text-white">
            Meet<span className="text-gradient">Flow</span>
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-1">
          {isAuthenticated ? (
            <>
              <Link
                to="/dashboard"
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive('/dashboard') ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                Dashboard
              </Link>
              <Link
                to="/calendar"
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive('/calendar') ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                Calendar
              </Link>
              <Link
                to="/history"
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive('/history') ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                Meetings
              </Link>
              <Link
                to="/personal-room"
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive('/personal-room') ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                Personal Room
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    isActive('/admin') ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' : 'text-cyan-400/80 hover:text-cyan-300 hover:bg-cyan-950/30'
                  }`}
                >
                  <Shield className="w-4 h-4" />
                  Admin
                </Link>
              )}
            </>
          ) : (
            <>
              <a href="#features" className="px-3.5 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white transition-colors">
                Features
              </a>
              <a href="#security" className="px-3.5 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white transition-colors">
                Security
              </a>
              <a href="#pricing" className="px-3.5 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white transition-colors">
                Pricing
              </a>
            </>
          )}
        </nav>

        {/* Action Buttons & Profile */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <button
                onClick={onOpenCreateModal}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-md shadow-indigo-600/20 flex items-center gap-1.5 transition-all active:scale-95"
              >
                <Plus className="w-4 h-4" />
                New Meeting
              </button>

              <button
                onClick={onOpenJoinModal}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-sm font-semibold transition-all active:scale-95"
              >
                Join
              </button>

              {/* User Avatar Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="w-10 h-10 rounded-full border-2 border-indigo-500/30 p-0.5 overflow-hidden focus:outline-none hover:border-indigo-400 transition-colors"
                >
                  <img
                    src={user?.profile_image || 'https://ui-avatars.com/api/?name=User'}
                    alt={user?.name}
                    className="w-full h-full rounded-full object-cover"
                  />
                </button>

                {userDropdownOpen && (
                  <div
                    className="absolute right-0 mt-2 w-56 rounded-xl glass-panel shadow-2xl py-2 z-50 border border-slate-700/60 animate-in fade-in slide-in-from-top-2"
                    onMouseLeave={() => setUserDropdownOpen(false)}
                  >
                    <div className="px-4 py-2.5 border-b border-slate-700/60">
                      <p className="text-sm font-semibold text-white leading-tight">{user?.name}</p>
                      <p className="text-xs text-slate-400 truncate mt-0.5">{user?.email}</p>
                      <span className="inline-block mt-1.5 px-2 py-0.5 text-[10px] font-bold rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase tracking-wider">
                        {user?.role}
                      </span>
                    </div>

                    <Link
                      to="/profile"
                      onClick={() => setUserDropdownOpen(false)}
                      className="px-4 py-2 text-sm text-slate-300 hover:text-white hover:bg-slate-800/60 flex items-center gap-2 transition-colors"
                    >
                      <User className="w-4 h-4" />
                      Profile & Settings
                    </Link>

                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        logout();
                        navigate('/login');
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-rose-400 hover:bg-rose-500/10 flex items-center gap-2 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-semibold text-slate-300 hover:text-white transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/login?signup=true"
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-md shadow-indigo-600/20 transition-all active:scale-95"
              >
                Get Started Free
              </Link>
            </>
          )}
        </div>

        {/* Mobile Hamburger Toggle */}
        <div className="flex md:hidden items-center gap-2">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 focus:outline-none"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden glass-panel border-b border-slate-800 px-4 pt-3 pb-6 space-y-3">
          {isAuthenticated ? (
            <>
              <div className="flex items-center gap-3 pb-3 border-b border-slate-800">
                <img src={user?.profile_image} alt={user?.name} className="w-10 h-10 rounded-full" />
                <div>
                  <p className="font-semibold text-white">{user?.name}</p>
                  <p className="text-xs text-slate-400">{user?.email}</p>
                </div>
              </div>
              <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-slate-200 font-medium">Dashboard</Link>
              <Link to="/calendar" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-slate-200 font-medium">Calendar</Link>
              <Link to="/history" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-slate-200 font-medium">Meetings</Link>
              <Link to="/personal-room" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-slate-200 font-medium">Personal Room</Link>
              <Link to="/profile" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-slate-200 font-medium">Profile</Link>
              {isAdmin && <Link to="/admin" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-cyan-400 font-semibold">Admin Panel</Link>}
              
              <div className="pt-2 flex flex-col gap-2">
                <button onClick={() => { setMobileMenuOpen(false); onOpenCreateModal(); }} className="w-full py-2.5 rounded-lg bg-indigo-600 text-white font-semibold">New Meeting</button>
                <button onClick={() => { setMobileMenuOpen(false); onOpenJoinModal(); }} className="w-full py-2.5 rounded-lg bg-slate-800 text-slate-200 font-semibold border border-slate-700">Join Meeting</button>
                <button onClick={() => { setMobileMenuOpen(false); logout(); navigate('/login'); }} className="w-full py-2.5 rounded-lg bg-rose-600/20 text-rose-300 font-semibold border border-rose-500/30">Sign Out</button>
              </div>
            </>
          ) : (
            <div className="flex flex-col gap-2 pt-2">
              <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="w-full py-2.5 text-center text-slate-200 font-semibold">Sign In</Link>
              <Link to="/login?signup=true" onClick={() => setMobileMenuOpen(false)} className="w-full py-2.5 text-center bg-indigo-600 text-white font-semibold rounded-lg">Get Started Free</Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
