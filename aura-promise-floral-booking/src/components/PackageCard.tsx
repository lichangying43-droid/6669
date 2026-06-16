import React from 'react';
import { BridalPackage } from '../types';
import { Heart, Sparkles, Star, CalendarDays } from 'lucide-react';
import { motion } from 'motion/react';

interface PackageCardProps {
  pkg: BridalPackage;
  onSelectPackage: (pkg: BridalPackage) => void;
}

export const PackageCard: React.FC<PackageCardProps> = ({ pkg, onSelectPackage }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.4 }}
      className="bg-white rounded-3xl overflow-hidden border border-rose-100/50 shadow-xs hover:shadow-lg transition-all flex flex-col group relative"
    >
      
      {/* Absolute badge overlay */}
      <div className="absolute top-4 left-4 z-10 flex flex-wrap gap-1.5">
        {pkg.tags.map((tag, idx) => (
          <span 
            key={idx}
            className="px-2.5 py-1 text-[10px] font-semibold bg-white/90 text-rose-500 rounded-full shadow-xs border border-rose-100"
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Floating Rating Badge */}
      <div className="absolute top-4 right-4 z-10 px-2 py-1 bg-rose-500/95 text-white rounded-lg flex items-center space-x-1 text-xs font-semibold shadow-xs">
        <Star className="w-3.5 h-3.5 fill-current text-white" />
        <span>{pkg.rating.toFixed(1)}</span>
      </div>

      {/* Package Image Area */}
      <div className="aspect-4/3 overflow-hidden relative bg-pink-50">
        <img
          src={pkg.image}
          alt={pkg.chName}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/25 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      </div>

      {/* Package Details Area */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        
        <div>
          {/* Custom Cursive or Serif Names */}
          <h4 className="text-[11px] text-pink-400 font-mono tracking-widest uppercase mb-1 font-semibold">{pkg.name}</h4>
          
          <h3 className="text-lg font-serif font-semibold text-slate-800 tracking-tight group-hover:text-rose-600 transition-colors romantic-font-serif">
            {pkg.chName}
          </h3>
          
          <p className="text-xs text-slate-500 leading-relaxed mt-2.5 line-clamp-3">
            {pkg.description}
          </p>

          <div className="mt-4 flex items-center text-xs text-slate-400 font-medium">
            <CalendarDays className="w-3.5 h-3.5 mr-1.5 text-pink-300" />
            <span>{pkg.duration}</span>
          </div>
        </div>

        {/* Pricing tag and Contract Trigger */}
        <div className="mt-6 pt-4 border-t border-rose-50 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">體驗合約價</span>
            <span className="text-xl font-serif font-semibold text-rose-600 romantic-font-serif">
              NT$ {pkg.price.toLocaleString()}
            </span>
          </div>

          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => onSelectPackage(pkg)}
            className="px-4 py-2.5 bg-pink-50 hover:bg-rose-500 text-rose-600 hover:text-white font-semibold text-xs tracking-wider rounded-xl transition-all shadow-xs flex items-center space-x-1 border border-pink-100 hover:border-rose-500 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>預約簽約</span>
          </motion.button>
        </div>

      </div>
    </motion.div>
  );
};
