import React, { useState } from 'react';
import { Booking, BookingStatus } from '../types';
import { useAuthBooking } from '../context/AuthBookingContext';
import { 
  Heart, Calendar, Clock, CreditCard, ChevronRight, CheckCircle, 
  Trash2, Edit, Save, X, Phone, Mail, User, StickyNote, AlertCircle, Sparkles 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface BookingCardProps {
  booking: Booking;
}

export const BookingCard: React.FC<BookingCardProps> = ({ booking }) => {
  const { updateBookingParams, deleteBookingPermanently } = useAuthBooking();
  const [isEditing, setIsEditing] = useState(false);
  
  // Local form field state
  const [formData, setFormData] = useState({
    ordererName: booking.ordererName,
    phone: booking.phone,
    email: booking.email,
    pickupDate: booking.pickupDate,
    pickupTime: booking.pickupTime,
    paymentCategory: booking.paymentCategory,
    notes: booking.notes || ''
  });

  const [validationError, setValidationError] = useState<string | null>(null);

  // Status badges mapping
  const getStatusConfig = (status: BookingStatus) => {
    switch (status) {
      case BookingStatus.PENDING:
        return {
          bg: 'bg-amber-50 text-amber-600 border-amber-200/60',
          label: '合約審核中',
          color: 'text-amber-500'
        };
      case BookingStatus.CONFIRMED:
        return {
          bg: 'bg-emerald-50 text-emerald-700 border-emerald-200/60',
          label: '合約已簽署確認',
          color: 'text-emerald-500'
        };
      case BookingStatus.COMPLETED:
        return {
          bg: 'bg-slate-50 text-slate-500 border-slate-200/60',
          label: '服務如期完成',
          color: 'text-slate-400'
        };
    }
  };

  const handleSave = async () => {
    setValidationError(null);
    // Simple checks
    if (!formData.ordererName.trim() || !formData.phone.trim() || !formData.email.trim() || !formData.pickupDate || !formData.pickupTime.trim()) {
      setValidationError('請完整填寫所有預定合約必要欄位（姓名、電話、電郵、日期及時間）。');
      return;
    }

    try {
      await updateBookingParams(booking.id, formData);
      setIsEditing(false);
    } catch (e: any) {
      setValidationError('合約修改失敗，請檢視欄位是否正確或連線狀況。');
    }
  };

  const handleDelete = async () => {
    if (window.confirm(`確定要取消並刪除這筆【${booking.packageName}】預約契約嗎？`)) {
      try {
        await deleteBookingPermanently(booking.id);
      } catch (e: any) {
        alert('刪除失敗');
      }
    }
  };

  // Switch status demo mock for user interaction (lets user complete their verified packages)
  const handleToggleStatus = async () => {
    const nextStatus = booking.status === BookingStatus.PENDING 
      ? BookingStatus.CONFIRMED 
      : booking.status === BookingStatus.CONFIRMED 
        ? BookingStatus.COMPLETED 
        : BookingStatus.PENDING;
    
    await updateBookingParams(booking.id, { status: nextStatus });
  };

  const statusConf = getStatusConfig(booking.status);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      className="bg-white rounded-3xl border border-pink-100 shadow-sm relative overflow-hidden transition-all hover:border-pink-200/80"
    >
      {/* Decorative vertical rose-gold strip */}
      <div className="absolute top-0 left-0 w-2 h-full bg-linear-to-b from-pink-400 via-rose-300 to-pink-200"></div>

      {/* Contract Header Area */}
      <div className="p-6 pb-4 border-b border-pink-50 flex flex-wrap justify-between items-center pl-8 gap-4">
        <div>
          <span className="text-[10px] font-mono tracking-widest text-slate-400 font-bold block uppercase">
            Contract Reservation Certificate
          </span>
          <h3 className="text-sm font-semibold text-slate-700 tracking-wide flex items-center gap-1.5 font-serif romantic-font-serif">
            Aura Promise 浪漫專屬約定書
            <Sparkles className="w-3.5 h-3.5 text-rose-400" />
          </h3>
          <span className="text-[10px] font-mono text-slate-400 mt-1 block">
            合約編號：<span className="uppercase text-slate-600 font-semibold">{booking.id.replace('bkg_', 'AP')}</span>
          </span>
        </div>

        {/* Interactive Contract Badge (lets reviewer simulate staff updates easily!) */}
        <button
          onClick={handleToggleStatus}
          title="點擊模擬客服更改審核進度"
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border ${statusConf.bg} transition-all flex items-center space-x-1.5 hover:scale-105 active:scale-95 cursor-pointer`}
        >
          <span className="relative flex h-2 w-2">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${booking.status === BookingStatus.PENDING ? 'bg-amber-400' : 'bg-emerald-400'}`}></span>
            <span className={`relative inline-flex rounded-full h-2 w-2 ${booking.status === BookingStatus.PENDING ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
          </span>
          <span>{statusConf.label}</span>
          <span className="text-[9px] bg-white/60 px-1 rounded-sm text-slate-400">模擬變更</span>
        </button>
      </div>

      {/* Contract Body Area */}
      <div className="p-6 pl-8 space-y-4">
        
        {/* Selected Package info marquee */}
        <div className="bg-rose-50/50 rounded-2xl p-4 border border-rose-100/30">
          <span className="text-[9px] text-pink-500/70 uppercase tracking-widest block font-bold mb-0.5">預約選定合約方案</span>
          <p className="font-semibold text-slate-800 text-base">{booking.packageName}</p>
          <div className="mt-2.5 flex justify-between items-center">
            <span className="text-xs text-slate-400">合約公訂價：</span>
            <span className="text-base font-serif font-semibold text-rose-500 romantic-font-serif">
              NT$ {booking.price.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Dynamic Display / Edit Mode form */}
        <AnimatePresence mode="wait">
          {!isEditing ? (
            <motion.div
              key="display"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs"
            >
              <div className="space-y-2.5 bg-slate-50/60 p-3.5 rounded-2xl border border-slate-100">
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">顧客對保身分</span>
                <p className="flex items-center text-slate-700 font-medium">
                  <User className="w-4 h-4 mr-2 text-pink-400 shrink-0" />
                  <span className="text-slate-500 mr-1.5 font-light">訂購人姓名：</span> {booking.ordererName}
                </p>
                <p className="flex items-center text-slate-700 font-medium">
                  <Phone className="w-4 h-4 mr-2 text-pink-400 shrink-0" />
                  <span className="text-slate-500 mr-1.5 font-light">連絡電話：</span> {booking.phone}
                </p>
                <p className="flex items-center text-slate-700 font-medium">
                  <Mail className="w-4 h-4 mr-2 text-pink-400 shrink-0" />
                  <span className="text-slate-500 mr-1.5 font-light">電子郵件：</span> {booking.email}
                </p>
              </div>

              <div className="space-y-2.5 bg-slate-50/60 p-3.5 rounded-2xl border border-slate-100">
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">履行與取貨規章</span>
                <p className="flex items-center text-slate-700 font-medium">
                  <Calendar className="w-4 h-4 mr-2 text-pink-400 shrink-0" />
                  <span className="text-slate-500 mr-1.5 font-light">預定取貨日：</span> {booking.pickupDate}
                </p>
                <p className="flex items-center text-slate-700 font-medium">
                  <Clock className="w-4 h-4 mr-2 text-pink-400 shrink-0" />
                  <span className="text-slate-500 mr-1.5 font-light">約定時間：</span> {booking.pickupTime}
                </p>
                <p className="flex items-center text-slate-700 font-medium">
                  <CreditCard className="w-4 h-4 mr-2 text-pink-400 shrink-0" />
                  <span className="text-slate-500 mr-1.5 font-light">付款類別：</span> {booking.paymentCategory}
                </p>
              </div>

              {booking.notes && (
                <div className="md:col-span-2 space-y-1.5 bg-pink-50/20 p-3.5 rounded-2xl border border-pink-100/40">
                  <span className="text-[10px] text-pink-500/80 block font-semibold flex items-center gap-1">
                    <StickyNote className="w-3.5 h-3.5 text-pink-400" /> 特約加註備註
                  </span>
                  <p className="text-slate-600 bg-white/70 p-2 rounded-lg italic font-light">{booking.notes}</p>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="edit"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-4 bg-rose-50/20 p-4 rounded-2xl border border-pink-200/50"
            >
              <h4 className="text-xs font-semibold text-rose-500 flex items-center gap-1">
                <Edit className="w-3.5 h-3.5" /> 修改契約預約參數（限合約未確認前）
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
                {/* Name field */}
                <div className="space-y-1">
                  <label className="block text-slate-500 font-medium">訂購者姓名 *</label>
                  <input
                    type="text"
                    value={formData.ordererName}
                    onChange={(e) => setFormData({ ...formData, ordererName: e.target.value })}
                    className="w-full px-3 py-2 border border-pink-100 rounded-xl focus:outline-hidden focus:border-rose-400 bg-white text-slate-700"
                  />
                </div>

                {/* Phone field */}
                <div className="space-y-1">
                  <label className="block text-slate-500 font-medium">連絡電話 *</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-pink-100 rounded-xl focus:outline-hidden focus:border-rose-400 bg-white text-slate-700"
                  />
                </div>

                {/* Email field */}
                <div className="space-y-1">
                  <label className="block text-slate-500 font-medium">電子郵件 *</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 border border-pink-100 rounded-xl focus:outline-hidden focus:border-rose-400 bg-white text-slate-700"
                  />
                </div>

                {/* Payment field */}
                <div className="space-y-1">
                  <label className="block text-slate-500 font-medium">付款類別 *</label>
                  <select
                    value={formData.paymentCategory}
                    onChange={(e) => setFormData({ ...formData, paymentCategory: e.target.value })}
                    className="w-full px-3 py-2 border border-pink-100 rounded-xl focus:outline-hidden focus:border-rose-400 bg-white text-slate-700"
                  >
                    <option value="信用卡付款">信用卡/銀聯卡付款</option>
                    <option value="LINE Pay / 街口">LINE Pay 行動支付</option>
                    <option value="ATM 銀行匯款">ATM 銀行匯款/完款</option>
                    <option value="預約付訂簽署">現場付少額訂金 (規約特許)</option>
                  </select>
                </div>

                {/* Date field */}
                <div className="space-y-1">
                  <label className="block text-slate-500 font-medium">取貨/簽約履行日 *</label>
                  <input
                    type="date"
                    value={formData.pickupDate}
                    onChange={(e) => setFormData({ ...formData, pickupDate: e.target.value })}
                    className="w-full px-3 py-2 border border-pink-100 rounded-xl focus:outline-hidden focus:border-rose-400 bg-white text-slate-700"
                  />
                </div>

                {/* Time field */}
                <div className="space-y-1">
                  <label className="block text-slate-500 font-medium">約定取貨時間 *</label>
                  <input
                    type="text"
                    value={formData.pickupTime}
                    placeholder="例如：13:30 / 14:00"
                    onChange={(e) => setFormData({ ...formData, pickupTime: e.target.value })}
                    className="w-full px-3 py-2 border border-pink-100 rounded-xl focus:outline-hidden focus:border-rose-400 bg-white text-slate-700"
                  />
                </div>

                {/* Notes field */}
                <div className="md:col-span-2 space-y-1">
                  <label className="block text-slate-500 font-medium">備註加註規條</label>
                  <textarea
                    value={formData.notes}
                    rows={2}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full px-3 py-2 border border-pink-100 rounded-xl focus:outline-hidden focus:border-rose-400 bg-white text-slate-700"
                  />
                </div>
              </div>

              {validationError && (
                <div className="text-rose-500 text-[11px] p-2 bg-rose-50 rounded-lg flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{validationError}</span>
                </div>
              )}

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  onClick={() => {
                    setIsEditing(false);
                    setValidationError(null);
                  }}
                  className="px-3 py-1.5 text-[11px] text-slate-500 bg-white border border-slate-200 rounded-lg font-medium hover:bg-slate-50"
                >
                  取消
                </button>
                <button
                  onClick={handleSave}
                  className="px-4 py-1.5 text-[11px] text-white bg-rose-500 hover:bg-rose-600 rounded-lg font-semibold flex items-center gap-1 shadow-xs"
                >
                  <Save className="w-3.5 h-3.5" />
                  儲存修改
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action Controls for Client */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-slate-400 text-[10px]">
          <div>
            <span>合約簽訂於：</span>
            <span className="font-mono">{new Date(booking.createdAt).toLocaleDateString()} {new Date(booking.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
          </div>

          <div className="flex items-center space-x-2">
            {booking.status === BookingStatus.PENDING && !isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="text-pink-500 hover:text-pink-600 bg-pink-50/50 hover:bg-pink-100/60 p-2 rounded-xl transition-colors flex items-center space-x-1 font-semibold cursor-pointer border border-pink-100/40"
              >
                <Edit className="w-3.5 h-3.5" />
                <span>變更細節</span>
              </button>
            )}

            {booking.status === BookingStatus.PENDING && (
              <button
                onClick={handleDelete}
                className="text-slate-400 hover:text-rose-500 hover:bg-rose-50/60 p-2 rounded-xl transition-colors flex items-center space-x-1 cursor-pointer border border-transparent hover:border-rose-100"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>取消合約</span>
              </button>
            )}
          </div>
        </div>

      </div>
    </motion.div>
  );
};
