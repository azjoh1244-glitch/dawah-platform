"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { Globe, Menu, X, ShieldAlert, ChevronDown } from 'lucide-react';

export default function Header() {
  const { language, setLanguage, t, dir } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [mobileLangDropdownOpen, setMobileLangDropdownOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { name: t('nav.home'), path: '/' },
    { name: t('nav.about'), path: '/about' },
    { name: t('nav.transparency'), path: '/transparency' },
    { name: t('nav.library'), path: '/library' },
    { name: t('nav.news'), path: '/news' },
    { name: t('nav.articles'), path: '/articles' },
    { name: t('nav.discover_islam'), path: '/discover' },
  ];

  const languages = [
    { code: 'ar', name: 'العربية', nativeName: 'العربية' },
    { code: 'en', name: 'English', nativeName: 'English' },
    { code: 'ur', name: 'اردو', nativeName: 'اردو (Urdu)' },
    { code: 'hi', name: 'हिन्दी', nativeName: 'हिन्दी (Hindi)' },
    { code: 'tl', name: 'Tagalog', nativeName: 'Tagalog (Filipino)' },
    { code: 'sw', name: 'Kiswahili', nativeName: 'Kiswahili (Swahili)' },
    { code: 'zh-CN', name: '简体中文', nativeName: '简体中文 (Chinese)' },
    { code: 'es', name: 'Español', nativeName: 'Español (Spanish)' },
    { code: 'fr', name: 'Français', nativeName: 'Français (French)' },
  ];

  // Helper to check active path
  const isActive = (path) => {
    if (path === '/' && pathname === '/') return true;
    if (path !== '/' && pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <header 
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        scrolled 
          ? 'glass-panel py-3 shadow-md border-b border-secondary/10' 
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo Section */}
          <div className="flex-shrink-0 flex items-center">
            <Link href="/" className="flex items-center gap-3">
              <div className="relative h-16 w-auto max-w-[240px] flex items-center">
                {/* Visual placeholder if logo image is missing or failed to load, else render logo */}
                <img 
                  src="/logo.png" 
                  alt="جمعية الدعوة بالدرعية"
                  className="h-14 w-auto object-contain transition-transform duration-300 hover:scale-105"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
                <div className="hidden flex-row items-center gap-2">
                  <div className="w-10 h-10 bg-primary rounded-md flex items-center justify-center text-white font-bold text-lg">
                    D
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-sm block text-secondary">جمعية الدعوة بالدرعية</span>
                    <span className="text-xs text-primary block">Diriyah Dawah</span>
                  </div>
                </div>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-1 lg:space-x-4 items-center justify-center flex-grow mx-8" style={{ direction: dir }}>
            {navItems.map((item) => (
              <Link
                key={item.path}
                href={item.path}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive(item.path)
                    ? 'text-primary bg-primary-light font-semibold shadow-sm'
                    : 'text-secondary hover:text-primary hover:bg-secondary-light/30'
                }`}
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* Action Buttons (Language & Admin) */}
          <div className="hidden md:flex items-center gap-3">
            {/* Elegant Custom Language Dropdown */}
            <div className="relative">
              <button
                onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-secondary hover:text-primary hover:bg-secondary-light/30 border border-secondary/15 transition-all duration-200 cursor-pointer relative z-20"
              >
                <Globe className="h-4 w-4" />
                <span className="">{languages.find(l => l.code === language)?.name || 'العربية'}</span>
                <ChevronDown className={`h-3 w-3 transition-transform duration-200 ${langDropdownOpen ? 'rotate-180' : ''}`} />
              </button>
              {langDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setLangDropdownOpen(false)}></div>
                  <div className={`absolute mt-2 w-44 rounded-xl shadow-lg border border-secondary/10 bg-white/95 backdrop-blur-md p-1.5 z-20 animate-fade-in ${dir === 'rtl' ? 'left-0' : 'right-0'}`}>
                    {languages.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => {
                          setLanguage(lang.code);
                          setLangDropdownOpen(false);
                        }}
                        className={`w-full text-right ${dir === 'rtl' ? 'text-right' : 'text-left'} px-3 py-2 rounded-lg text-xs font-semibold hover:bg-primary-light hover:text-primary transition-colors cursor-pointer block ${
                          language === lang.code ? 'bg-primary-light text-primary' : 'text-secondary'
                        }`}
                      >
                        {lang.nativeName}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            <Link
              href="/admin"
              className={`p-2 rounded-lg text-secondary hover:text-primary hover:bg-secondary-light/30 border border-secondary/15 transition-all duration-200 flex items-center justify-center ${
                isActive('/admin') ? 'text-primary bg-primary-light border-primary/20' : ''
              }`}
              title={t('nav.admin')}
            >
              <ShieldAlert className="h-4 w-4 pointer-events-none" />
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center gap-2">
            {/* Elegant Mobile Language Dropdown */}
            <div className="relative">
              <button
                onClick={() => setMobileLangDropdownOpen(!mobileLangDropdownOpen)}
                className="p-3 rounded-lg text-secondary hover:text-primary hover:bg-secondary-light/30 border border-secondary/15 transition-all duration-200 cursor-pointer relative z-20"
                title="Change Language"
              >
                <Globe className="h-4.5 w-4.5 pointer-events-none text-primary" />
              </button>
              {mobileLangDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMobileLangDropdownOpen(false)}></div>
                  <div className={`absolute mt-2 w-40 rounded-xl shadow-lg border border-secondary/10 bg-white/95 backdrop-blur-md p-1.5 z-20 animate-fade-in ${dir === 'rtl' ? 'left-0' : 'right-0'}`}>
                    {languages.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => {
                          setLanguage(lang.code);
                          setMobileLangDropdownOpen(false);
                        }}
                        className={`w-full text-right ${dir === 'rtl' ? 'text-right' : 'text-left'} px-3 py-2.5 rounded-lg text-xs font-semibold hover:bg-primary-light hover:text-primary transition-colors cursor-pointer block ${
                          language === lang.code ? 'bg-primary-light text-primary' : 'text-secondary'
                        }`}
                      >
                        {lang.nativeName}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-3 rounded-lg text-secondary hover:bg-secondary-light/20 transition-colors focus:outline-none relative z-20"
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden glass-panel border-b border-secondary/10 animate-fade-in">
          <div className="px-2 pt-2 pb-4 space-y-1 sm:px-3 text-right" style={{ direction: dir }}>
            {navItems.map((item) => (
              <Link
                key={item.path}
                href={item.path}
                onClick={() => setIsOpen(false)}
                className={`block px-4 py-3 rounded-lg text-base font-medium transition-all duration-200 ${
                  isActive(item.path)
                    ? 'text-primary bg-primary-light font-semibold'
                    : 'text-secondary hover:text-primary hover:bg-secondary-light/20'
                }`}
              >
                {item.name}
              </Link>
            ))}
            <Link
              href="/admin"
              onClick={() => setIsOpen(false)}
              className={`flex items-center gap-2 px-4 py-3 rounded-lg text-base font-medium transition-all duration-200 ${
                isActive('/admin')
                  ? 'text-primary bg-primary-light font-semibold'
                  : 'text-secondary hover:text-primary hover:bg-secondary-light/20'
              }`}
            >
              <ShieldAlert className="h-4 w-4" />
              <span>{t('nav.admin')}</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

