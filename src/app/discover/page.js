"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { Globe, ChevronDown, MessageCircle, Plus, Minus } from 'lucide-react';
import { motion } from 'framer-motion';

// Minimalist Continuous Line-Art Separators with Framer Motion
const LineSeparator1 = () => (
  <div className="w-full flex justify-center py-6 sm:py-8">
    <svg className="w-16 h-32" viewBox="0 0 40 120" fill="none">
      <defs>
        <linearGradient id="grad1" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#065f46" stopOpacity="0" />
          <stop offset="50%" stopColor="#065f46" stopOpacity="1" />
          <stop offset="100%" stopColor="#065f46" stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path d="M20,0 L20,50 C20,70 10,85 20,95 C30,105 30,115 20,120" stroke="url(#grad1)" strokeWidth="2" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, margin: "-20% 0px" }} transition={{ duration: 1.5, ease: "easeInOut" }} />
    </svg>
  </div>
);

const LineSeparator2 = () => (
  <div className="w-full flex justify-center py-6 sm:py-8">
    <svg className="w-32 h-16" viewBox="0 0 120 40" fill="none">
      <defs>
        <linearGradient id="grad2" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#065f46" stopOpacity="0" />
          <stop offset="50%" stopColor="#065f46" stopOpacity="1" />
          <stop offset="100%" stopColor="#065f46" stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path d="M0,20 Q30,5 60,20 T120,20" stroke="url(#grad2)" strokeWidth="1.5" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, margin: "-20% 0px" }} transition={{ duration: 1.5, ease: "easeInOut" }} />
    </svg>
  </div>
);

const LineSeparator3 = () => (
  <div className="w-full flex justify-center py-6 sm:py-8">
    <svg className="w-20 h-28" viewBox="0 0 60 100" fill="none">
      <defs>
        <linearGradient id="grad3" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#065f46" stopOpacity="0" />
          <stop offset="50%" stopColor="#065f46" stopOpacity="1" />
          <stop offset="100%" stopColor="#065f46" stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path d="M30,0 C30,35 10,50 30,65 C50,80 30,100 30,100" stroke="url(#grad3)" strokeWidth="1.5" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, margin: "-20% 0px" }} transition={{ duration: 1.5, ease: "easeInOut" }} />
    </svg>
  </div>
);

const LineSeparator4 = () => (
  <div className="w-full flex justify-center py-6 sm:py-8">
    <svg className="w-28 h-16" viewBox="0 0 100 40" fill="none">
      <defs>
        <linearGradient id="grad4" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#065f46" stopOpacity="0" />
          <stop offset="50%" stopColor="#065f46" stopOpacity="1" />
          <stop offset="100%" stopColor="#065f46" stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path d="M0,25 C25,5 40,5 50,20 C60,35 75,35 100,15" stroke="url(#grad4)" strokeWidth="1.5" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, margin: "-20% 0px" }} transition={{ duration: 1.5, ease: "easeInOut" }} />
    </svg>
  </div>
);

const LineSeparator5 = () => (
  <div className="w-full flex justify-center py-6 sm:py-8">
    <svg className="w-8 h-24" viewBox="0 0 20 80" fill="none">
      <defs>
        <linearGradient id="grad5" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#065f46" stopOpacity="0" />
          <stop offset="50%" stopColor="#065f46" stopOpacity="1" />
          <stop offset="100%" stopColor="#065f46" stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.line x1="10" y1="0" x2="10" y2="80" stroke="url(#grad5)" strokeWidth="1.5" strokeDasharray="3,3" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, margin: "-20% 0px" }} transition={{ duration: 1.5, ease: "easeInOut" }} />
    </svg>
  </div>
);

export default function DiscoverPage() {
  const { language, setLanguage, t, dir } = useLanguage();
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [activeFaq, setActiveFaq] = useState(null);

  const languages = [
    { code: 'ar', name: 'العربية' },
    { code: 'en', name: 'English' },
    { code: 'ur', name: 'اردو' },
    { code: 'hi', name: 'हिन्दी' },
    { code: 'tl', name: 'Tagalog' },
    { code: 'sw', name: 'Kiswahili' },
    { code: 'zh-CN', name: '简体中文' },
    { code: 'es', name: 'Español' },
    { code: 'fr', name: 'Français' }
  ];

  const faqItems = [
    { q: t('discover.faqQ1'), a: t('discover.faqA1') },
    { q: t('discover.faqQ2'), a: t('discover.faqA2') },
    { q: t('discover.faqQ3'), a: t('discover.faqA3') },
    { q: t('discover.faqQ4'), a: t('discover.faqA4') },
    { q: t('discover.faqQ5'), a: t('discover.faqA5') },
    { q: t('discover.faqQ6'), a: t('discover.faqA6') },
  ];

  const toggleFaq = (index) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const leadingClass = language === 'ur' ? 'leading-[2.0] md:leading-[1.8]' : 'leading-relaxed';

  return (
    <div 
      className="min-h-screen bg-warm-off-white text-dark-clay w-full overflow-x-clip selection:bg-emerald-800/20 selection:text-dark-clay"
      style={{ direction: dir }}
    >
      {/* Floating Minimalist Language Switcher */}
      <div className={`fixed top-6 z-50 ${dir === 'rtl' ? 'left-6' : 'right-6'}`}>
        <div className="relative">
          <button
            onClick={() => setLangDropdownOpen(!langDropdownOpen)}
            className="flex items-center gap-2 px-3 py-2 rounded-full text-xs font-semibold bg-warm-off-white/80 hover:bg-warm-off-white border border-dark-clay/10 shadow-sm hover:shadow transition-all duration-200 cursor-pointer text-dark-clay"
          >
            <Globe className="h-3.5 w-3.5 text-emerald-800" />
            <span>{languages.find(l => l.code === language)?.name || 'العربية'}</span>
            <ChevronDown className={`h-3 w-3 transition-transform duration-200 ${langDropdownOpen ? 'rotate-180' : ''}`} />
          </button>
          
          {langDropdownOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setLangDropdownOpen(false)}></div>
              <div className={`absolute mt-2 w-32 rounded-2xl shadow-md border border-dark-clay/5 bg-warm-off-white/95 backdrop-blur-sm p-1 z-20 ${dir === 'rtl' ? 'left-0' : 'right-0'}`}>
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      setLanguage(lang.code);
                      setLangDropdownOpen(false);
                    }}
                    className={`w-full text-right ${dir === 'rtl' ? 'text-right' : 'text-left'} px-3 py-2 rounded-xl text-xs font-medium hover:bg-emerald-800/10 hover:text-emerald-800 transition-colors cursor-pointer block ${
                      language === lang.code ? 'bg-emerald-800/10 text-emerald-800 font-semibold' : 'text-dark-clay/80'
                    }`}
                  >
                    {lang.name}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Block 1: Hero Scene */}
      <section className="relative min-h-[90vh] flex items-center justify-center bg-gradient-to-b from-dark-clay/[0.04] via-transparent to-transparent pt-8 pb-4 sm:pt-16 sm:pb-8 px-4 sm:px-6 text-center">
        <div className="max-w-4xl mx-auto">
          <span className="text-emerald-800 font-semibold tracking-widest text-xs uppercase mb-6 block">01 / {t('discover.heroTitle')}</span>
          <h1 className={`text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extralight text-dark-clay tracking-wide ${leadingClass}`}>
            {t('discover.block1')}
          </h1>
        </div>
      </section>

      <LineSeparator1 />

      {/* Block 2: Islam */}
      <section className="pt-8 pb-4 sm:pt-16 sm:pb-8 px-4 sm:px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <span className="text-emerald-800 font-semibold tracking-widest text-xs uppercase mb-6 block">02</span>
          <p className={`text-xl sm:text-2xl md:text-3xl font-light text-dark-clay ${leadingClass}`}>
            {t('discover.block2')}
          </p>
        </div>
      </section>

      <LineSeparator2 />

      {/* Block 3: Worship */}
      <section className="pt-8 pb-4 sm:pt-16 sm:pb-8 px-4 sm:px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <span className="text-emerald-800 font-semibold tracking-widest text-xs uppercase mb-6 block">03</span>
          <p className={`text-xl sm:text-2xl md:text-3xl font-light text-dark-clay ${leadingClass}`}>
            {t('discover.block3')}
          </p>
        </div>
      </section>

      <LineSeparator3 />

      {/* Block 4: The Prophet */}
      <section className="pt-8 pb-4 sm:pt-16 sm:pb-8 px-4 sm:px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <span className="text-emerald-800 font-semibold tracking-widest text-xs uppercase mb-6 block">04</span>
          <p className={`text-xl sm:text-2xl md:text-3xl font-light text-dark-clay ${leadingClass}`}>
            {t('discover.block4')}
          </p>
        </div>
      </section>

      <LineSeparator4 />

      {/* Block 5: Universality */}
      <section className="pt-8 pb-4 sm:pt-16 sm:pb-8 px-4 sm:px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <span className="text-emerald-800 font-semibold tracking-widest text-xs uppercase mb-6 block">05</span>
          <p className={`text-xl sm:text-2xl md:text-3xl font-light text-dark-clay ${leadingClass}`}>
            {t('discover.block5')}
          </p>
        </div>
      </section>

      <LineSeparator5 />

      {/* Block 6: Purpose */}
      <section className="pt-8 pb-4 sm:pt-16 sm:pb-8 px-4 sm:px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <span className="text-emerald-800 font-semibold tracking-widest text-xs uppercase mb-6 block">06</span>
          <p className={`text-xl sm:text-2xl md:text-3xl font-light text-dark-clay ${leadingClass}`}>
            {t('discover.block6')}
          </p>
        </div>
      </section>

      {/* Divider to FAQs */}
      <div className="max-w-xl mx-auto border-t border-dark-clay/10 my-16"></div>

      {/* FAQ Section */}
      <section className="pt-8 pb-4 sm:pt-16 sm:pb-8 px-4 sm:px-6 max-w-3xl mx-auto">
        <h2 className="text-2xl sm:text-3xl font-extralight text-dark-clay text-center mb-16 tracking-wide">
          {t('discover.faqTitle')}
        </h2>
        
        <div className="space-y-6">
          {faqItems.map((item, idx) => {
            const isOpen = activeFaq === idx;
            return (
              <div 
                key={idx} 
                className="border-b border-dark-clay/10 pb-4 transition-all duration-200"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full flex items-center justify-between text-right py-4 min-h-[56px] hover:text-emerald-800 transition-colors duration-200 focus:outline-none cursor-pointer gap-4 relative z-20"
                  style={{ textAlign: dir === 'rtl' ? 'right' : 'left' }}
                >
                  <span className="text-base sm:text-lg font-light tracking-wide text-dark-clay hover:text-emerald-800 transition-colors">
                    {item.q}
                  </span>
                  <span className="flex-shrink-0 text-emerald-800">
                    <Plus className={`h-5 w-5 transition-transform duration-300 ${isOpen ? 'rotate-45 text-dark-clay' : ''}`} />
                  </span>
                </button>
                
                <div 
                  className={`transition-all duration-300 ease-in-out overflow-hidden ${
                    isOpen ? 'max-h-[300px] opacity-100 mt-2' : 'max-h-0 opacity-0'
                  }`}
                >
                  <p className={`text-sm sm:text-base font-light text-dark-clay/80 px-1 pb-2 ${leadingClass}`}>
                    {item.a}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Call to Action & Minimalist Footer */}
      <section className="mt-16 sm:mt-24 pt-8 pb-4 sm:pt-16 sm:pb-8 px-4 sm:px-6 bg-dark-clay/[0.03] border-t border-dark-clay/[0.05] flex flex-col items-center justify-center text-center">
        <div className="max-w-2xl mx-auto flex flex-col items-center gap-8">
          <p className={`text-xl sm:text-2xl font-light text-dark-clay ${leadingClass}`}>
            {t('discover.ctaText')}
          </p>
          
          <a
            href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '966579622618'}?text=${encodeURIComponent(t('discover.whatsapp_msg') || '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 px-8 py-4 bg-emerald-800 hover:bg-[#73a471] text-warm-off-white font-medium rounded-full shadow-sm hover:shadow transition-all duration-300 transform hover:-translate-y-0.5 relative z-20"
          >
            <MessageCircle className="h-5 w-5" />
            <span className="text-sm tracking-wider font-semibold">{t('discover.ctaBtn')}</span>
          </a>

          {/* Monochrome Footer Logo */}
          <Link 
            href="/"
            className="mt-16 flex flex-col items-center gap-3 opacity-60 hover:opacity-100 transition-opacity duration-300 group cursor-pointer"
          >
            <img 
              src="/logo.png" 
              alt="Logo" 
              className="h-10 w-auto object-contain grayscale brightness-[0.4] sepia-[0.2] hue-rotate-[340deg] saturate-[0.8] transition-transform duration-300 group-hover:scale-105"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
            <span className="text-[10px] tracking-widest text-dark-clay font-medium uppercase mt-2 group-hover:text-emerald-800 transition-colors">
              {t('discover.footerLogoText')}
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}
