/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { AuthBookingProvider, useAuthBooking, PACKAGES } from './context/AuthBookingContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { PackageCard } from './components/PackageCard';
import { BookingCard } from './components/BookingCard';
import { AuthModal } from './components/AuthModal';
import { BookingFormModal } from './components/BookingFormModal';
import { BridalPackage, BookingStatus } from './types';
import { 
  Heart, Sparkles, BookOpen, Clock, ShieldCheck, HeartHandshake, Eye, MapPin, 
  Smile, Lock, HelpCircle 
} from 'lucide-react';
import { motion } from 'motion/react';

// Hero banner image
import weddingSetupImg from './assets/images/wedding_setup_1781612935869.jpg';

function AppContent() {
  const { currentUser, bookings, loading } = useAuthBooking();
  const [selectedTag, setSelectedTag] = useState('');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [selectedPkg, setSelectedPkg] = useState<BridalPackage | null>(null);

  // Scroll targets
  const packagesRef = useRef<HTMLDivElement>(null);
  const bookingsRef = useRef<HTMLDivElement>(null);

  const scrollToPackages = () => {
    packagesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToBookings = () => {
    if (!currentUser) {
      setAuthModalOpen(true);
    } else {
      bookingsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Filter packages based on tag selection
  const filteredPackages = selectedTag
    ? PACKAGES.filter((p) => p.tags.includes(selectedTag))
    : PACKAGES;

  const handleSelectPackage = (pkg: BridalPackage) => {
    if (!currentUser) {
      setAuthModalOpen(true);
    } else {
      setSelectedPkg(pkg);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-romantic-50)] text-slate-800 flex flex-col justify-between">
      
      {/* 1. Header Navigation */}
      <Navbar 
        onOpenAuth={() => setAuthModalOpen(true)}
        onScrollToBookings={scrollToBookings}
        onScrollToPackages={scrollToPackages}
      />

      {/* 2. Main Content Hero banner */}
      <div className="relative py-20 overflow-hidden bg-cover bg-center" style={{ backgroundImage: `url(${weddingSetupImg})` }}>
        {/* Dark warm pink overlay for legibility */}
        <div className="absolute inset-0 bg-linear-to-r from-pink-900/80 via-pink-950/70 to-transparent"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-white">
          <div className="max-w-2xl space-y-6">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-rose-500/30 border border-rose-300/40 text-xs backdrop-blur-md text-pink-200"
            >
              <Sparkles className="w-4 h-4 text-rose-300" />
              <span>Aura Promise — 締結永恆的專屬契合</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-3xl sm:text-5xl font-serif font-medium tracking-tight leading-tight romantic-font-serif text-white shadow-2xs"
            >
              微風輕拂的浪漫承諾<br />
              <span className="text-pink-200 font-normal italic">專屬您的婚禮花藝合約預定</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.4 }}
              className="text-sm sm:text-base text-stone-200 font-light leading-relaxed max-w-lg"
            >
              我們秉持法式自然奢華美學，為您的婚禮、求婚攝影與精緻捧花提供最嚴謹、優雅的履約契約保障。即刻預定，為今生唯一的璀璨留下真實印記。
            </motion.p>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="pt-4 flex flex-wrap gap-4"
            >
              <button
                onClick={scrollToPackages}
                className="px-6 py-3 bg-rose-500 hover:bg-rose-600 text-white font-semibold text-xs tracking-wider uppercase rounded-full shadow-lg transition-all cursor-pointer"
              >
                探索精品合約方案
              </button>
              <button
                onClick={scrollToBookings}
                className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs tracking-wider uppercase rounded-full border border-stone-300/40 backdrop-blur-md transition-all cursor-pointer"
              >
                管理我的約定書
              </button>
            </motion.div>
          </div>
        </div>
      </div>

      {/* 3. Splitted Workspace Page Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1 w-full">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          
          {/* Responsive Left Sidebar */}
          <Sidebar 
            selectedTag={selectedTag}
            onSelectTag={setSelectedTag}
            onOpenAuth={() => setAuthModalOpen(true)}
          />

          {/* Right workspace panel */}
          <div className="flex-1 w-full space-y-16">
            
            {/* Packages Section */}
            <section ref={packagesRef} className="space-y-6">
              <div className="flex justify-between items-end border-b border-pink-100 pb-3">
                <div>
                  <h2 className="text-2xl font-serif font-bold text-slate-800 tracking-tight romantic-font-serif">
                    精雕細琢的合約服務
                  </h2>
                  <p className="text-xs text-rose-400 font-medium mt-1">
                    細緻美學配搭，合約流程全程透明公開
                  </p>
                </div>
                <span className="text-[10px] font-mono text-slate-400">
                  顯示：{filteredPackages.length} 筆方案
                </span>
              </div>

              {filteredPackages.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-3xl border border-pink-50 p-8">
                  <p className="text-slate-400 text-sm">無符合此標籤分類的方案。請選取其他類型！</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredPackages.map((pkg) => (
                    <PackageCard
                      key={pkg.id}
                      pkg={pkg}
                      onSelectPackage={handleSelectPackage}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* My Signed Bookings List Section */}
            <section ref={bookingsRef} className="space-y-6 pt-4">
              <div className="border-b border-pink-100 pb-3">
                <h2 className="text-2xl font-serif font-bold text-slate-800 tracking-tight romantic-font-serif flex items-center gap-2">
                  <BookOpen className="w-6 h-6 text-rose-500" />
                  我的預約合約清冊
                </h2>
                <p className="text-xs text-rose-400 font-medium mt-1">
                  管理您已簽署提交的服務規約，待確認狀態下您可點選修改細部履約細節
                </p>
              </div>

              {loading ? (
                <div className="text-center py-12">
                  <span className="inline-block px-4 py-2 rounded-full text-xs font-semibold bg-pink-100 text-rose-600 animate-pulse">
                    正在載入合約即時清單，請稍厚...
                  </span>
                </div>
              ) : !currentUser ? (
                /* Prompt login */
                <div className="p-8 sm:p-12 text-center bg-white rounded-3xl border border-pink-100/60 shadow-xs space-y-4">
                  <div className="w-12 h-12 bg-rose-50 rounded-full flex items-center justify-center mx-auto text-rose-500">
                    <Lock className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-700">會員專屬合約面板已被加密</h3>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
                      為確保客戶的 PII 隱私與簽名法律效力，請先登入系統以調閱、簽定或更改您專屬的履行與取貨規章。
                    </p>
                  </div>
                  <button
                    onClick={() => setAuthModalOpen(true)}
                    className="px-6 py-2.5 bg-rose-500 hover:bg-rose-600 text-white font-medium text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    立即登入調閱合約
                  </button>
                </div>
              ) : bookings.length === 0 ? (
                /* Logged in but has no bookings */
                <div className="p-8 sm:p-12 text-center bg-white rounded-3xl border border-pink-100/60 shadow-xs space-y-4">
                  <div className="w-12 h-12 bg-pink-50 rounded-full flex items-center justify-center mx-auto text-pink-400">
                    <Smile className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-700">您目前尚未擁有已登記的合約</h3>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
                      點選上方的「預約簽約」控制，填寫取貨日付與付款類別，即可在此處即時生成數位備份合約書。
                    </p>
                  </div>
                  <button
                    onClick={scrollToPackages}
                    className="px-6 py-2.5 bg-rose-50 text-rose-600 hover:bg-rose-100 font-semibold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    挑選體驗方案
                  </button>
                </div>
              ) : (
                /* Render booking cards list */
                <div className="space-y-6">
                  {bookings.map((booking) => (
                    <BookingCard
                      key={booking.id}
                      booking={booking}
                    />
                  ))}
                </div>
              )}
            </section>

          </div>
        </div>
      </main>

      {/* 4. Elegant Romantic Footer */}
      <footer className="bg-white border-t border-pink-100 py-10 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <div className="flex items-center justify-center space-x-2 text-rose-500">
            <Heart className="w-4 h-4 fill-current" />
            <span className="font-serif font-semibold tracking-wider romantic-font-serif">Aura Promise</span>
          </div>
          <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
            我們嚴格遵守國際 AFA 婚禮標準規章與消費者資訊保護保障。所有線上合約由端對端加密託管，在您選定的交貨時效內安全履行。
          </p>
          <div className="text-[10px] text-slate-400 font-mono">
            &copy; {new Date().getFullYear()} Aura Promise Studio. All rights reserved.
          </div>
        </div>
      </footer>

      {/* 5. Triggerable Modals */}
      <AuthModal 
        isOpen={authModalOpen} 
        onClose={() => setAuthModalOpen(false)} 
      />

      <BookingFormModal 
        selectedPkg={selectedPkg}
        onClose={() => setSelectedPkg(null)}
      />

    </div>
  );
}

export default function App() {
  return (
    <AuthBookingProvider>
      <AppContent />
    </AuthBookingProvider>
  );
}
