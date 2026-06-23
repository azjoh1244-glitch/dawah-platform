"use client";

import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { db } from '@/utils/db';
import { Search, BookOpen, Download, Globe, FileText, Bookmark, HelpCircle } from 'lucide-react';

export default function Library() {
  const { t, dir, language } = useLanguage();
  const [libraryData, setLibraryData] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLang, setSelectedLang] = useState('all');
  const [selectedType, setSelectedType] = useState('all');

  const [languagesList, setLanguagesList] = useState([]);
  const [newMuslimLangFilter, setNewMuslimLangFilter] = useState('ar');

  useEffect(() => {
    async function loadData() {
      const [items, langs] = await Promise.all([
        db.getLibrary(),
        db.getLanguages()
      ]);
      setLibraryData(items);
      setLanguagesList(langs);
    }
    loadData();
  }, []);

  // Language mapping labels
  const getLangName = (code) => {
    // Check dynamic languages first
    const match = languagesList.find(l => l.code === code);
    if (match) {
      return language === 'ar' ? match.nameAr : match.nameEn;
    }
    
    // Fallbacks
    const fallbackMap = {
      ar: { label: 'العربية', en: 'Arabic' },
      en: { label: 'English', en: 'English' },
      ur: { label: 'الأوردو (Urdu)', en: 'Urdu' },
      fil: { label: 'الفلبينية (Tagalog)', en: 'Filipino' },
      tl: { label: 'الفلبينية (Tagalog)', en: 'Filipino' },
      bn: { label: 'البنغالية (Bengali)', en: 'Bengali' },
      sw: { label: 'السواحيلية', en: 'Swahili' },
      ha: { nameAr: 'الهوسا', nameEn: 'Hausa' },
      uz: { nameAr: 'الأوزبكية', nameEn: 'Uzbek' },
      fr: { nameAr: 'الفرنسية', nameEn: 'French' },
      id: { nameAr: 'الإندونيسية', nameEn: 'Indonesian' }
    };

    const fb = fallbackMap[code];
    if (fb) {
      return language === 'ar' ? (fb.label || fb.nameAr) : (fb.en || fb.nameEn);
    }
    return code;
  };

  // Filter lists
  const uniqueLangs = ['all', ...new Set(libraryData.map(item => item.lang))];
  const uniqueTypes = ['all', 'book', 'article'];

  // Filtering Logic
  const filteredItems = libraryData.filter(item => {
    const titleMatch = (language === 'ar' ? item.title : item.titleEn)
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const authorMatch = (language === 'ar' ? item.author : item.authorEn)
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesSearch = titleMatch || authorMatch;

    const matchesLang = selectedLang === 'all' || item.lang === selectedLang;
    const matchesType = selectedType === 'all' || item.type === selectedType;

    return matchesSearch && matchesLang && matchesType;
  });

  // Separate New Muslim Books from other library materials and apply language filter
  const newMuslimBooks = libraryData.filter(item => item.isNewMuslim);
  const filteredNewMuslimBooks = newMuslimBooks.filter(book => 
    newMuslimLangFilter === 'all' || book.lang === newMuslimLangFilter
  );
  const newMuslimUniqueLangs = ['all', ...new Set(newMuslimBooks.map(b => b.lang))];
  const generalMaterials = filteredItems.filter(item => 
    item.category === 'general' || (!item.isNewMuslim && !item.category)
  );

  return (
    <div className="space-y-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" style={{ direction: dir }}>
      {/* Page Header */}
      <section className="text-center space-y-4 max-w-3xl mx-auto">
        <span className="text-primary font-bold text-xs uppercase tracking-widest bg-primary-light px-3 py-1 rounded-full border border-primary/10">
          {language === 'ar' ? 'المعرفة والتبصير' : 'Knowledge & Guidance'}
        </span>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-secondary text-glow">
          {t('libraryPage.title')}
        </h1>
        <div className="w-16 h-1 bg-primary mx-auto my-3 rounded-full"></div>
        <p className="text-sm sm:text-base text-secondary/80 leading-relaxed">
          {t('libraryPage.subtitle')}
        </p>
      </section>

      {/* 1. Prominent New Muslim Books Section */}
      <section className="bg-gradient-to-tr from-primary/10 via-najdi-gold/5 to-primary-light/40 border border-primary/20 rounded-3xl p-6 sm:p-10 space-y-8 relative overflow-hidden">
        {/* Arch decoration inside background */}
        <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full blur-2xl"></div>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-primary/15 pb-6">
          <div className="space-y-2">
            <h2 className="text-xl sm:text-2xl font-extrabold text-secondary flex items-center gap-2 font-cairo">
              <Bookmark className="w-6 h-6 text-primary" />
              {t('libraryPage.newMuslimSection')}
            </h2>
            <p className="text-xs sm:text-sm text-secondary/70 font-semibold">
              {t('libraryPage.newMuslimSubtitle')}
            </p>
          </div>
          {/* Dynamic Language Filter Tabs specifically for New Muslim Books */}
          <div className="flex flex-wrap gap-1.5 bg-secondary-light/35 p-1 rounded-2xl w-fit">
            {newMuslimUniqueLangs.map((langCode) => (
              <button
                key={langCode}
                onClick={() => setNewMuslimLangFilter(langCode)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                  newMuslimLangFilter === langCode
                    ? 'bg-primary text-white shadow-md'
                    : 'text-secondary hover:text-primary hover:bg-primary-light/40'
                }`}
              >
                {langCode === 'all' ? (language === 'ar' ? 'كل اللغات' : 'All') : getLangName(langCode)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredNewMuslimBooks.map((book) => (
            <div 
              key={book.id}
              className="bg-white rounded-2xl p-5 border border-primary/15 shadow-sm hover:shadow-xl hover:border-primary transition-all duration-300 flex flex-col justify-between relative group"
            >
              <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-najdi-gold/15 flex items-center justify-center text-najdi-gold font-bold text-[10px] z-10">
                ★
              </div>
              
              <div>
                {/* Book Cover Image */}
                {book.coverUrl ? (
                  <div className="h-56 w-full relative rounded-2xl overflow-hidden bg-[#faf9f6] flex items-center justify-center mb-4 border border-secondary/5 shadow-inner">
                    <img 
                      src={book.coverUrl} 
                      alt={language === 'ar' ? book.title : book.titleEn}
                      className="h-full w-auto object-contain py-2 group-hover:scale-103 transition-transform duration-300"
                    />
                  </div>
                ) : (
                  <div className="h-56 w-full rounded-2xl bg-[#faf9f6] flex flex-col items-center justify-center mb-4 border border-dashed border-secondary/10">
                    <BookOpen className="w-12 h-12 text-secondary/20 animate-pulse" />
                    <span className="text-[10px] text-secondary/35 font-bold mt-2">كتاب رقمي للتعلم</span>
                  </div>
                )}

                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-primary px-2.5 py-0.5 rounded-full bg-primary-light border border-primary/10">
                    <Globe className="w-3 h-3" />
                    {getLangName(book.lang)}
                  </span>
                  
                  <h3 className="font-extrabold text-sm sm:text-base text-secondary group-hover:text-primary transition-colors leading-relaxed pt-1 line-clamp-2">
                    {language === 'ar' ? book.title : book.titleEn}
                  </h3>
                  <p className="text-xs text-secondary/60 line-clamp-1">
                    {language === 'ar' ? `المؤلف: ${book.author}` : `Author: ${book.authorEn}`}
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-secondary/5 flex gap-2">
                <button
                  onClick={() => window.open(book.fileUrl, '_blank')}
                  className="flex-1 flex items-center justify-center gap-1.5 py-3 rounded-xl text-xs font-bold border border-secondary/15 text-secondary hover:bg-secondary-light/45 transition-colors cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{t('libraryPage.readOnline')}</span>
                </button>
                <a
                  href={book.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-3 rounded-xl text-xs font-bold bg-primary hover:bg-primary-hover text-white shadow-md hover:shadow-primary/10 transition-all flex items-center justify-center cursor-pointer"
                  title={t('libraryPage.download')}
                >
                  <Download className="w-4 h-4" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Main Digital Library Filters & Search */}
      <section className="space-y-6 pt-6">
        <div className="border-b border-secondary/10 pb-4 mb-6">
          <h2 className="text-xl sm:text-2xl font-extrabold text-secondary flex items-center gap-2 font-cairo">
            <BookOpen className="w-6 h-6 text-primary" />
            {t('libraryPage.generalSection')}
          </h2>
        </div>
        <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className={`absolute top-1/2 -translate-y-1/2 ${dir === 'rtl' ? 'right-4' : 'left-4'} text-secondary/40 w-5 h-5`} />
            <input
              type="text"
              placeholder={t('libraryPage.searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full bg-white border border-secondary/15 rounded-xl py-3.5 ${dir === 'rtl' ? 'pr-12 pl-4' : 'pl-12 pr-4'} text-sm focus:outline-none focus:border-primary/60 transition-colors shadow-sm`}
            />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap sm:flex-nowrap gap-3">
            {/* Language filter */}
            <div className="flex items-center gap-2 bg-white border border-secondary/15 rounded-xl px-3 py-2 flex-1 sm:flex-initial">
              <Globe className="w-4.5 h-4.5 text-secondary/50" />
              <select
                value={selectedLang}
                onChange={(e) => setSelectedLang(e.target.value)}
                className="bg-transparent border-none text-xs sm:text-sm text-secondary focus:outline-none cursor-pointer pr-4 font-semibold"
              >
                <option value="all">{t('libraryPage.allLanguages')}</option>
                {uniqueLangs.filter(l => l !== 'all').map(lang => (
                  <option key={lang} value={lang}>{getLangName(lang)}</option>
                ))}
              </select>
            </div>

            {/* Type filter */}
            <div className="flex items-center gap-2 bg-white border border-secondary/15 rounded-xl px-3 py-2 flex-1 sm:flex-initial">
              <BookOpen className="w-4.5 h-4.5 text-secondary/50" />
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="bg-transparent border-none text-xs sm:text-sm text-secondary focus:outline-none cursor-pointer pr-4 font-semibold"
              >
                <option value="all">{t('libraryPage.allTypes')}</option>
                <option value="book">{t('libraryPage.typeBook')}</option>
                <option value="article">{t('libraryPage.typeArticle')}</option>
              </select>
            </div>
          </div>
        </div>

        {/* General Materials List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
          {generalMaterials.length > 0 ? (
            generalMaterials.map((item) => (
              <div 
                key={item.id}
                className="bg-white rounded-2xl p-5 border border-secondary/10 shadow-sm hover:shadow-lg hover:border-primary/20 transition-all duration-300 flex flex-col justify-between group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-secondary/60 px-2 py-0.5 rounded-lg bg-secondary-light/40">
                      {getLangName(item.lang)}
                    </span>
                    <span className="text-[10px] font-bold text-secondary/40 flex items-center gap-1">
                      {item.type === 'book' ? <BookOpen className="w-3.5 h-3.5 text-primary" /> : <FileText className="w-3.5 h-3.5 text-najdi-gold" />}
                      {item.type === 'book' ? t('libraryPage.typeBook') : t('libraryPage.typeArticle')}
                    </span>
                  </div>

                  <h3 className="font-bold text-sm sm:text-base text-secondary group-hover:text-primary transition-colors duration-200 line-clamp-2 leading-relaxed">
                    {language === 'ar' ? item.title : item.titleEn}
                  </h3>
                  <p className="text-xs text-secondary/50">
                    {language === 'ar' ? `المؤلف: ${item.author}` : `Author: ${item.authorEn}`}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-secondary/5 flex gap-2">
                  <button
                    onClick={() => window.open(item.fileUrl, '_blank')}
                    className="flex-1 flex items-center justify-center gap-1.5 py-3 rounded-xl text-xs font-semibold border border-secondary/15 text-secondary hover:bg-secondary-light/45 transition-colors cursor-pointer"
                  >
                    <span>{t('libraryPage.readOnline')}</span>
                  </button>
                  <a
                    href={item.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 rounded-xl text-secondary hover:text-primary hover:bg-secondary-light/45 border border-secondary/15 transition-colors cursor-pointer flex items-center justify-center"
                    title={t('libraryPage.download')}
                  >
                    <Download className="w-4 h-4" />
                  </a>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-12 bg-white border border-dashed border-secondary/20 rounded-2xl">
              <HelpCircle className="w-10 h-10 text-secondary/30 mx-auto mb-2" />
              <p className="text-sm text-secondary/50 font-semibold">
                {language === 'ar' ? 'لم يتم العثور على أي كتب أو مقالات تطابق البحث.' : 'No materials found matching your criteria.'}
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
