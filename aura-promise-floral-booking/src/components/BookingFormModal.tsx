import React, { useState, useEffect } from 'react';
import { useAuthBooking } from '../context/AuthBookingContext';
import { BridalPackage, BookingStatus } from '../types';
import { 
  Heart, X, Sparkles, User, Phone, Mail, Calendar, Clock, CreditCard, StickyNote, AlertCircle, CheckCircle 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface BookingFormModalProps {
  selectedPkg: BridalPackage | null;
  onClose: () => void;
}

export const BookingFormModal: React.FC<BookingFormModalProps> = ({ selectedPkg, onClose }) => {
  const { currentUser, createBooking, errorMsg, clearError, isFirebaseActive } = useAuthBooking();

  const [ordererName, setOrdererName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [pickupTime, setPickupTime] = useState('');
  const [paymentCategory, setPaymentCategory] = useState('信用卡付款');
  const [notes, setNotes] = useState('');

  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Sync profile details if available
  useEffect(() => {
    if (currentUser) {
      setOrdererName(currentUser.displayName || '');
      setEmail(currentUser.email || '');
    }
  }, [currentUser]);

  if (!selectedPkg) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    clearError();

    // Check parameters
    if (!ordererName.trim() || !phone.trim() || !email.trim() || !pickupDate || !pickupTime.trim()) {
      setFormError('請務必填寫所有星號 (*) 標記的必填合約資訊欄位。');
      return;
    }

    setSubmitting(true);
    try {
      await createBooking({
        ordererName,
        phone,
        email,
        pickupDate,
        pickupTime,
        paymentCategory,
        packageName: selectedPkg.chName,
        price: selectedPkg.price,
        notes: notes.trim() || ''
      });
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 3000);
    } catch (err: any) {
      console.error(err);
      setFormError(err.message || '預約合約提交失敗，請檢查資料或連線。');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="bg-white w-full max-w-2xl rounded-3xl overflow-hidden border border-rose-100 shadow-2xl relative"
      >
        {/* Floating background decorative shapes */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-pink-100/30 rounded-full blur-2xl pointer-events-none"></div>

        {/* Header Ribbon */}
        <div className="bg-pink-50/70 px-6 py-5 border-b border-pink-100 flex justify-between items-center">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-full bg-rose-500 text-white flex items-center justify-center">
              <Heart className="w-4 h-4 fill-current" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-serif font-semibold text-slate-800 romantic-font-serif">
                簽訂《{selectedPkg.chName}》預約契約書
              </h3>
              <p className="text-[10px] text-pink-500 font-medium tracking-wider uppercase">Drafting Booking Reservation Agreement</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content body wrapper */}
        <AnimatePresence mode="wait">
          {success ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-12 text-center space-y-4"
            >
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm border border-emerald-200">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h4 className="text-xl font-serif font-bold text-slate-800 romantic-font-serif">
                恭喜！預定合約草案簽訂成功！
              </h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                合約編號已成功產生並登記於您的帳戶中。本合約保障您的產品體驗，請隨時至「我的預約合約」列表跟進履約狀態與修改明細。
              </p>
              <div className="pt-2">
                <span className="inline-block px-3.5 py-1.5 rounded-full text-xs font-semibold bg-pink-50 text-rose-500 animate-pulse">
                  系統正在引導回儀表板...
                </span>
              </div>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6 max-h-[75vh] overflow-y-auto">
              
              {/* Slogan details banner */}
              <div className="bg-rose-50/50 rounded-2xl p-4 border border-rose-100/35 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <span className="text-[11px] text-pink-400 font-semibold block uppercase">體驗總款</span>
                  <span className="text-2xl font-serif font-bold text-rose-600 romantic-font-serif">
                    NT$ {selectedPkg.price.toLocaleString()}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 space-y-0.5 max-w-xs leading-relaxed border-l-2 border-rose-100/50 pl-3">
                  <p className="font-semibold text-slate-600">合約附帶保條：</p>
                  <p>1. 取貨日期前 48 小時支援細節免費修改。</p>
                  <p>2. 提供婚禮級低溫盒包裝，確保美學恆久耀眼。</p>
                </div>
              </div>

              {/* Form Input fields */}
              <div className="space-y-4">
                
                <h4 className="text-xs font-semibold text-rose-500 uppercase tracking-widest border-b border-pink-50 pb-1 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5" /> 1. 訂購契約人基本資料
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Orderer Name input */}
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-500">訂購者姓名 *</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-rose-300">
                        <User className="w-4 h-4" />
                      </span>
                      <input
                        type="text"
                        required
                        placeholder="請填入本人資訊"
                        value={ordererName}
                        onChange={(e) => setOrdererName(e.target.value)}
                        className="w-full pl-9 pr-4 py-2.5 text-xs text-slate-700 bg-white border border-pink-100/80 rounded-xl focus:outline-hidden focus:border-rose-400 placeholder:text-slate-300"
                      />
                    </div>
                  </div>

                  {/* Phone input */}
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-500">連絡電話 *</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-rose-300">
                        <Phone className="w-4 h-4" />
                      </span>
                      <input
                        type="tel"
                        required
                        placeholder="請鍵入市話或手機"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full pl-9 pr-4 py-2.5 text-xs text-slate-700 bg-white border border-pink-100/80 rounded-xl focus:outline-hidden focus:border-rose-400 placeholder:text-slate-300"
                      />
                    </div>
                  </div>

                  {/* Email input */}
                  <div className="space-y-1 md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-500">對對聯絡電子郵件 *</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-rose-300">
                        <Mail className="w-4 h-4" />
                      </span>
                      <input
                        type="email"
                        required
                        placeholder="contract@yourmail.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-9 pr-4 py-2.5 text-xs text-slate-700 bg-white border border-pink-100/80 rounded-xl focus:outline-hidden focus:border-rose-400 placeholder:text-slate-300"
                      />
                    </div>
                  </div>
                </div>

                <h4 className="text-xs font-semibold text-rose-500 uppercase tracking-widest border-b border-pink-50 pb-1 pt-2 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" /> 2. 履行交收與付款參數
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Date Input */}
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-500">約定取貨或履約日期 *</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-rose-300">
                        <Calendar className="w-4 h-4" />
                      </span>
                      <input
                        type="date"
                        required
                        value={pickupDate}
                        onChange={(e) => setPickupDate(e.target.value)}
                        className="w-full pl-9 pr-4 py-2.5 text-xs text-slate-700 bg-white border border-pink-100/80 rounded-xl focus:outline-hidden focus:border-rose-400"
                      />
                    </div>
                  </div>

                  {/* Time Input */}
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-500">約定時間 *</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-rose-300">
                        <Clock className="w-4 h-4" />
                      </span>
                      <input
                        type="text"
                        required
                        placeholder="例：下午 15:00"
                        value={pickupTime}
                        onChange={(e) => setPickupTime(e.target.value)}
                        className="w-full pl-9 pr-4 py-2.5 text-xs text-slate-700 bg-white border border-pink-100/80 rounded-xl focus:outline-hidden focus:border-rose-400 placeholder:text-slate-300"
                      />
                    </div>
                  </div>

                  {/* Payment selection */}
                  <div className="space-y-1 md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-500">付款類別 *</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-rose-300">
                        <CreditCard className="w-4 h-4" />
                      </span>
                      <select
                        value={paymentCategory}
                        onChange={(e) => setPaymentCategory(e.target.value)}
                        className="w-full pl-9 pr-4 py-2.5 text-xs text-slate-700 bg-white border border-pink-100/80 rounded-xl focus:outline-hidden focus:border-rose-400"
                      >
                        <option value="信用卡付款">線上信用卡分期付款 (VISA / MASTERCARD)</option>
                        <option value="LINE Pay 行動支付">LINE Pay / 街口行動快捷支付</option>
                        <option value="ATM 銀行匯款">ATM 自動櫃員機轉帳完款</option>
                        <option value="現場付少額訂金">簽約時現場付成數訂金 (店面預辦)</option>
                      </select>
                    </div>
                  </div>

                  {/* Notes / Particulars */}
                  <div className="space-y-1 md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-500 flex items-center gap-1">
                      <StickyNote className="w-3.5 h-3.5" />
                      <span>特約加註與細節備註</span>
                    </label>
                    <textarea
                      placeholder="如產品細節、是否需加字、指定花種色彩、或特定彩妝偏好..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={2}
                      className="w-full p-3.5 text-xs text-slate-700 bg-white border border-pink-100/80 rounded-xl focus:outline-hidden focus:border-rose-400 placeholder:text-slate-300"
                    />
                  </div>
                </div>

              </div>

              {/* Feedback panels */}
              {(formError || errorMsg) && (
                <div className="p-3 bg-rose-50 text-rose-600 rounded-xl text-xs flex items-start gap-2 border border-rose-100/80 animate-bounce">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{formError || errorMsg}</span>
                </div>
              )}

              {/* Action buttons */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-rose-50">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 text-xs font-semibold text-slate-500 hover:bg-slate-50 rounded-xl border border-slate-200 transition-colors cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 bg-rose-500 hover:bg-rose-600 disabled:bg-rose-300 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md transition-all flex items-center space-x-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{submitting ? '建立並備份中...' : '提交並簽署預約合約'}</span>
                </button>
              </div>

            </form>
          )}
        </AnimatePresence>

      </motion.div>
    </div>
  );
};
