import React, { useState } from 'react';
import { useAuthBooking } from '../context/AuthBookingContext';
import { Heart, User, LogOut, FileText, Menu, X, Globe, HeartHandshake } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface NavbarProps {
  onOpenAuth: () => void;
  onScrollToBookings: () => void;
  onScrollToPackages: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  onOpenAuth, 
  onScrollToBookings, 
  onScrollToPackages 
}) => {
  const { currentUser, logoutUser, bookings } = useAuthBooking();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-md bg-white/70 border-b border-romantic-100/80 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          
          {/* Cursive Brand Logo & Slogan */}
          <div className="flex items-center space-x-2">
            <motion.div 
              whileHover={{ rotate: 15, scale: 1.1 }}
              className="w-10 h-10 rounded-full bg-linear-to-br from-pink-400 to-rose-300 flex items-center justify-center text-white shadow-xs"
            >
              <Heart className="w-5 h-5 fill-current" />
            </motion.div>
            <div>
              <span className="text-xl sm:text-2xl font-serif font-semibold tracking-wide text-rose-600 romantic-font-serif">
                Aura Promise <span className="text-rose-400 font-light font-sans text-sm sm:text-base ml-1">浪漫約定</span>
              </span>
              <p className="text-[9px] text-pink-500/70 tracking-widest uppercase font-mono hidden sm:block">Fine Art Weddings & Florals</p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            <button 
              onClick={onScrollToPackages}
              className="text-slate-600 hover:text-rose-500 font-medium text-sm transition-colors cursor-pointer"
            >
              合約方案
            </button>
            {currentUser && (
              <button 
                onClick={onScrollToBookings}
                className="text-slate-600 hover:text-rose-500 font-medium text-sm transition-colors relative cursor-pointer"
              >
                我的預約 contract
                {bookings.length > 0 && (
                  <span className="absolute -top-2.5 -right-3 px-1.5 py-0.5 rounded-full text-[10px] bg-rose-500 text-white font-bold animate-pulse">
                    {bookings.length}
                  </span>
                )}
              </button>
            )}
            
            {/* User Controls */}
            <div className="flex items-center space-x-4 border-l border-pink-100 pl-6">
              {currentUser ? (
                <div className="flex items-center space-x-3">
                  <div className="text-right">
                    <p className="text-xs text-pink-400 font-medium">Hello,</p>
                    <p className="text-sm font-semibold text-slate-700">{currentUser.displayName}</p>
                  </div>
                  <div className="h-9 w-9 rounded-full bg-rose-50 flex items-center justify-center text-rose-600 border border-pink-100">
                    <User className="w-5 h-5" />
                  </div>
                  <button 
                    onClick={logoutUser}
                    className="p-2 rounded-full text-slate-400 hover:text-rose-500 hover:bg-rose-50/50 transition-colors cursor-pointer"
                    title="登出系統"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onOpenAuth}
                  className="px-5 py-2.5 text-xs tracking-wider uppercase font-semibold text-white bg-rose-500 hover:bg-rose-600 rounded-full cursor-pointer shadow-xs transition-colors"
                >
                  預約登入 / 註冊
                </motion.button>
              )}
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-500 hover:text-rose-500 hover:bg-pink-50 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu panel */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white/95 border-b border-pink-100 overflow-hidden backdrop-blur-md"
          >
            <div className="px-4 pt-4 pb-6 space-y-4">
              <button
                onClick={() => {
                  onScrollToPackages();
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left py-2 font-medium text-slate-700 hover:text-rose-500 transition-colors"
              >
                合約方案推薦
              </button>
              {currentUser ? (
                <>
                  <button
                    onClick={() => {
                      onScrollToBookings();
                      setMobileMenuOpen(false);
                    }}
                    className="w-full text-left py-2 font-medium text-slate-700 hover:text-rose-500 transition-colors flex justify-between items-center"
                  >
                    <span>我的預約合約</span>
                    <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-600 text-xs font-bold font-mono">
                      {bookings.length} 件
                    </span>
                  </button>
                  <div className="border-t border-pink-50 pt-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-pink-400">目前登入帳號</p>
                      <p className="text-sm font-semibold text-slate-800">{currentUser.displayName}</p>
                      <p className="text-xs text-slate-400 font-mono">{currentUser.email}</p>
                    </div>
                    <button
                      onClick={() => {
                        logoutUser();
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center space-x-1 py-1.5 px-3 rounded-lg border border-pink-100 text-xs text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>登出</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="border-t border-pink-50 pt-4">
                  <button
                    onClick={() => {
                      onOpenAuth();
                      setMobileMenuOpen(false);
                    }}
                    className="w-full text-center py-2.5 bg-rose-500 hover:bg-rose-600 text-white font-medium rounded-full shadow-xs"
                  >
                    顧客登入 / 註冊系統
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};
