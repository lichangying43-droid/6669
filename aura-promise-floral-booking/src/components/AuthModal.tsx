import React, { useState } from 'react';
import { useAuthBooking } from '../context/AuthBookingContext';
import { Heart, X, Mail, Lock, User, Sparkles, CheckCircle, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { registerUser, loginUser, errorMsg, clearError } = useAuthBooking();
  const [isLoginTab, setIsLoginTab] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localLoading, setLocalLoading] = useState(false);
  const [localErr, setLocalErr] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalErr(null);
    clearError();

    // Validations
    if (!email.trim() || !password) {
      setLocalErr('請填寫所有必要欄位以進行身分認證。');
      return;
    }
    
    if (password.length < 6) {
      setLocalErr('為確保密碼契約安全，長度必須至少為 6 個字元。');
      return;
    }

    if (!isLoginTab && !name.trim()) {
      setLocalErr('請輸入您的真實姓名以便於合約署名。');
      return;
    }

    setLocalLoading(true);
    try {
      if (isLoginTab) {
        await loginUser(email, password);
      } else {
        await registerUser(email, password, name);
      }
      onClose();
    } catch (err: any) {
      console.error(err);
      // errors handled by context but we can catch
      setLocalErr(err.message || '認證程序發生錯誤，請重試。');
    } finally {
      setLocalLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      
      {/* Container modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="relative bg-white w-full max-w-md rounded-3xl overflow-hidden border border-rose-100 shadow-2xl p-6 sm:p-8 romantic-gradient-pink"
      >
        
        {/* Floating background blobs */}
        <div className="absolute top-0 right-0 w-36 h-36 bg-pink-100/50 rounded-full blur-2xl pointer-events-none"></div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-full transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Heart Logo Decoration */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-rose-500 text-white rounded-full flex items-center justify-center mx-auto mb-3 shadow-md">
            <Heart className="w-6 h-6 fill-current" />
          </div>
          <h3 className="text-2xl font-serif font-bold text-slate-800 tracking-tight romantic-font-serif">
            Aura Promise 客戶合約中心
          </h3>
          <p className="text-xs text-rose-500/80 font-medium mt-1">進入浪漫旅程，預定專屬約定書</p>
        </div>

        {/* Tab Toggle */}
        <div className="grid grid-cols-2 p-1 bg-pink-100/40 rounded-xl mb-6">
          <button
            onClick={() => {
              setIsLoginTab(true);
              setLocalErr(null);
              clearError();
            }}
            className={`py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              isLoginTab ? 'bg-white text-rose-600 shadow-xs' : 'text-slate-500 hover:text-rose-500'
            }`}
          >
            顧客登入
          </button>
          <button
            onClick={() => {
              setIsLoginTab(false);
              setLocalErr(null);
              clearError();
            }}
            className={`py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              !isLoginTab ? 'bg-white text-rose-600 shadow-xs' : 'text-slate-500 hover:text-rose-500'
            }`}
          >
            新客註冊
          </button>
        </div>

        {/* Auth form sheet */}
        <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
          
          {!isLoginTab && (
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-500">真實姓名 *</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-rose-300">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required
                  placeholder="例：林櫻花"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 text-xs text-slate-800 bg-white border border-pink-100/60 rounded-xl focus:outline-hidden focus:border-rose-400 placeholder:text-slate-300"
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-500">電子信箱 *</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-rose-300">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                required
                placeholder="yours@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 text-xs text-slate-800 bg-white border border-pink-100/60 rounded-xl focus:outline-hidden focus:border-rose-400 placeholder:text-slate-300"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-500">保護密碼 (最少6位) *</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-rose-300">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type="password"
                required
                placeholder="密碼須至少 6 個字元"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 text-xs text-slate-800 bg-white border border-pink-100/60 rounded-xl focus:outline-hidden focus:border-rose-400 placeholder:text-slate-300"
              />
            </div>
          </div>

          {/* Feedback banners */}
          {(localErr || errorMsg) && (
            <div className="p-3 bg-rose-50 text-rose-600 rounded-xl text-xs flex items-start gap-2 border border-rose-100/80">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{localErr || errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={localLoading}
            className="w-full py-3 bg-rose-500 hover:bg-rose-600 disabled:bg-rose-300 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md cursor-pointer transition-colors mt-2"
          >
            {localLoading ? '正進行認證，請稍候...' : isLoginTab ? '登入客戶中心' : '註冊加入浪漫會員'}
          </button>
        </form>

        <div className="mt-4 text-center text-[10px] text-slate-400 leading-relaxed max-w-[300px] mx-auto">
          簽署預定合約均經過端對端傳輸保護，您的個人隱私將依 AFA 專業標準加密儲存。
        </div>

      </motion.div>
    </div>
  );
};
