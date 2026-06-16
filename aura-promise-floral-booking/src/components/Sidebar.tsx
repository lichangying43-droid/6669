import React from 'react';
import { useAuthBooking, PACKAGES } from '../context/AuthBookingContext';
import { 
  Heart, Calendar, HeartHandshake, Phone, Mail, Award, Filter, Sparkles, AlertCircle
} from 'lucide-react';
import { BookingStatus } from '../types';

interface SidebarProps {
  selectedTag: string;
  onSelectTag: (tag: string) => void;
  onOpenAuth: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  selectedTag, 
  onSelectTag, 
  onOpenAuth 
}) => {
  const { currentUser, bookings, isFirebaseActive } = useAuthBooking();

  // Distinct tags collected from our elegant Packages
  const allTags = ['全部方案', '粉系外拍', '手工禮服', '新娘捧花', '禮堂佈置', '純手工製', '含妝髮'];

  // Status summaries of user contracts
  const pendingCount = bookings.filter(b => b.status === BookingStatus.PENDING).length;
  const confirmedCount = bookings.filter(b => b.status === BookingStatus.CONFIRMED).length;
  const completedCount = bookings.filter(b => b.status === BookingStatus.COMPLETED).length;

  return (
    <div className="w-full lg:w-80 shrink-0 bg-white border border-pink-100 rounded-3xl p-6 shadow-sm romantic-gradient-pink relative overflow-hidden transition-all duration-300">
      
      {/* Absolute decorative backdrops */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-pink-100/40 rounded-full blur-2xl pointer-events-none"></div>
      <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-rose-100/30 rounded-full blur-xl pointer-events-none"></div>

      <div className="space-y-8 relative z-10">
        
        {/* Step 1: Account Control and Info Card */}
        <div className="space-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-rose-400 font-mono flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> 顧客契約會員中心
          </h3>
          
          {currentUser ? (
            <div className="bg-white/90 rounded-2xl p-4 border border-pink-100/60 shadow-xs space-y-3">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-pink-100 text-rose-500 flex items-center justify-center font-bold text-lg border border-pink-200">
                  {currentUser.displayName.charAt(0)}
                </div>
                <div>
                  <h4 className="font-semibold text-slate-800 text-sm">{currentUser.displayName}</h4>
                  <p className="text-xs text-slate-400 truncate max-w-[150px] font-mono">{currentUser.email}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-2 pt-2 text-center border-t border-pink-50">
                <div className="p-1.5 bg-rose-50/50 rounded-xl">
                  <span className="block text-xs text-rose-600 font-bold font-mono">{bookings.length}</span>
                  <span className="text-[9px] text-slate-500">總合約</span>
                </div>
                <div className="p-1.5 bg-yellow-50/50 rounded-xl">
                  <span className="block text-xs text-amber-600 font-bold font-mono">{pendingCount}</span>
                  <span className="text-[9px] text-slate-500">待簽署</span>
                </div>
                <div className="p-1.5 bg-green-50/50 rounded-xl">
                  <span className="block text-xs text-green-600 font-bold font-mono">{confirmedCount}</span>
                  <span className="text-[9px] text-slate-500">已確認</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white/90 rounded-2xl p-4 border border-rose-100/80 shadow-xs text-center space-y-3">
              <p className="text-xs text-slate-500 leading-relaxed">
                立即註冊或登入，系統將為您建立專屬婚禮/花藝預約合約，保障您的取貨權益。
              </p>
              <button
                onClick={onOpenAuth}
                className="w-full py-2 bg-rose-400 hover:bg-rose-500 text-white font-medium text-xs rounded-xl transition-all shadow-xs cursor-pointer"
              >
                登入 / 註冊
              </button>
            </div>
          )}
        </div>

        {/* Step 2: Live status check of backend data */}
        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-rose-400 font-mono flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5" /> 方案類型篩選
          </h3>
          <div className="flex flex-wrap lg:flex-col gap-2">
            {allTags.map((tag) => {
              const count = tag === '全部方案' 
                ? PACKAGES.length 
                : PACKAGES.filter(p => p.tags.includes(tag)).length;

              const isSelected = selectedTag === tag || (tag === '全部方案' && selectedTag === '');

              return (
                <button
                  key={tag}
                  onClick={() => onSelectTag(tag === '全部方案' ? '' : tag)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium text-left transition-all flex justify-between items-center cursor-pointer border ${
                    isSelected
                      ? 'bg-rose-500 text-white border-rose-500 font-bold shadow-xs'
                      : 'bg-white/70 text-slate-600 border-pink-100 hover:bg-white/95 hover:border-pink-300'
                  }`}
                >
                  <span>{tag}</span>
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono leading-none ${
                    isSelected ? 'bg-white/35 text-white' : 'bg-pink-50 text-slate-500'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 3: Contract process indicator and timeline guidelines */}
        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-rose-400 font-mono flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" /> 預定合約履約流程
          </h3>
          <div className="bg-white/95 rounded-2xl p-4 border border-pink-100/60 shadow-xs space-y-4 text-xs text-slate-600">
            <div className="flex items-start space-x-3">
              <div className="w-5 h-5 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center font-bold text-[10px] mt-0.5">1</div>
              <div>
                <p className="font-semibold text-slate-800">提交預約單 (待簽核)</p>
                <p className="text-[10px] text-slate-400">填寫取貨日付付款類別，提交成立草稿契約。</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <div className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-[10px] mt-0.5">2</div>
              <div>
                <p className="font-semibold text-slate-800">專人核對訂單 (合約已確認)</p>
                <p className="text-[10px] text-slate-400">核對日期與庫存，雙方簽定。可隨時在系統修改細節。</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-[10px] mt-0.5">3</div>
              <div>
                <p className="font-semibold text-slate-800">如期履約 (已完成)</p>
                <p className="text-[10px] text-slate-400">於約定時間取貨，享受您的浪漫體驗！</p>
              </div>
            </div>
          </div>
        </div>

        {/* Step 4: Contact / Support Details */}
        <div className="p-4 bg-white/50 rounded-2xl border border-pink-100/50 space-y-2 text-[11px] text-slate-500">
          <p className="font-semibold text-slate-700 flex items-center gap-1">
            <HeartHandshake className="w-3.5 h-3.5 text-rose-500" /> Aura Promise 專屬諮詢
          </p>
          <p className="flex items-center gap-1.5">
            <Phone className="w-3 h-3 text-pink-400" /> 02-2775-9000 (10:00 - 19:30)
          </p>
          <p className="flex items-center gap-1.5">
            <Mail className="w-3 h-3 text-pink-400" /> promise@auraweddings.com
          </p>
          <div className="pt-2 text-[9px] text-pink-400 flex items-center gap-1 border-t border-pink-100">
            <Award className="w-3 h-3 text-amber-500" /> 國際花藝協會 AFA 認證金牌美學
          </div>

          <div className="pt-2">
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-medium font-mono ${
              isFirebaseActive ? 'bg-green-100 text-green-800' : 'bg-sky-100 text-sky-800'
            }`}>
              連線狀態：{isFirebaseActive ? 'Firestore 即時資料庫' : '離線安全備份 (LocalStorage)'}
            </span>
          </div>
        </div>

      </div>
    </div>
  );
};
