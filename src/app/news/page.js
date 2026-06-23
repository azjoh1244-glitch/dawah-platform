"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { db } from '@/utils/db';
import { Calendar, Newspaper, Megaphone, ArrowLeft, ArrowRight, Search, FileText } from 'lucide-react';

export default function MediaCenter() {
  const { t, dir, language } = useLanguage();
  const [items, setItems] = useState([]);
  const [activeTab, setActiveTab] = useState('news'); // 'news' | 'announcements'
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [dbNews, dbAnnouncements] = await Promise.all([
          db.getNews(),
          db.getAnnouncements()
        ]);
        const combined = [...dbNews, ...dbAnnouncements].sort((a, b) => new Date(b.date) - new Date(a.date));
        setItems(combined);
      } catch (err) {
        console.error("Failed to load news items:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Filter items based on active tab and search query
  const filteredItems = items.filter(item => {
    const isAnnouncement = item.type === 'announcement';
    const matchesTab = activeTab === 'announcements' ? isAnnouncement : !isAnnouncement;

    const title = language === 'ar' ? (item.title || '') : (item.titleEn || item.title || '');
    const desc = language === 'ar' ? (item.desc || '') : (item.descEn || item.desc || '');
    const matchesSearch = title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          desc.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesTab && matchesSearch;
  });

  return (
    <div className="space-y-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" style={{ direction: dir }}>
      
      {/* Page Header */}
      <section className="text-center space-y-4 max-w-3xl mx-auto pt-4">
        <span className="text-primary font-bold text-xs uppercase tracking-widest bg-primary-light px-4 py-1.5 rounded-full border border-primary/15">
          {language === 'ar' ? 'المركز الإعلامي' : 'Media Center'}
        </span>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-secondary text-glow font-cairo">
          {language === 'ar' ? 'آخر التغطيات والإعلانات' : 'Latest Coverages & Announcements'}
        </h1>
        <div className="w-14 h-1 bg-primary mx-auto rounded-full"></div>
        <p className="text-sm sm:text-base text-secondary/75 leading-relaxed max-w-2xl mx-auto">
          {language === 'ar' 
            ? 'تابع التغطيات الحية لأبرز مشاريع وأنشطة الجمعية، وتعرّف على الإعلانات الرسمية والمناشط المستمرة.'
            : 'Follow live coverages of the association\'s prominent projects and activities, and see official announcements.'}
        </p>
      </section>

      {/* Controls: Tabs & Search */}
      <section className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between border-b border-secondary/10 pb-6">
        {/* Tab switcher */}
        <div className="flex gap-2 bg-secondary-light/30 p-1.5 rounded-2xl w-fit">
          <button
            onClick={() => setActiveTab('news')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 ${
              activeTab === 'news' 
                ? 'bg-primary text-white shadow-md shadow-primary/10' 
                : 'text-secondary hover:text-primary'
            }`}
          >
            <Newspaper className="w-4 h-4" />
            <span>{language === 'ar' ? 'أخبار الجمعية' : 'Association News'}</span>
          </button>
          <button
            onClick={() => setActiveTab('announcements')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 ${
              activeTab === 'announcements' 
                ? 'bg-secondary text-white shadow-md' 
                : 'text-secondary hover:text-secondary-hover'
            }`}
          >
            <Megaphone className="w-4 h-4" />
            <span>{language === 'ar' ? 'إعلانات هامة' : 'Important Announcements'}</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:max-w-xs">
          <Search className={`absolute top-1/2 -translate-y-1/2 ${dir === 'rtl' ? 'right-4' : 'left-4'} text-secondary/40 w-4.5 h-4.5`} />
          <input
            type="text"
            placeholder={language === 'ar' ? 'ابحث في التغطيات...' : 'Search in media...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full bg-white border border-secondary/15 rounded-xl py-2.5 ${dir === 'rtl' ? 'pr-11 pl-4' : 'pl-11 pr-4'} text-xs focus:outline-none focus:border-primary/60 transition-colors shadow-sm`}
          />
        </div>
      </section>

      {/* Grid Content */}
      <section className="min-h-[300px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-3">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs text-secondary/50 font-semibold">
              {language === 'ar' ? 'جاري تحميل المواد...' : 'Loading media items...'}
            </p>
          </div>
        ) : filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredItems.map((item) => (
              <Link
                href={`/news/${item.id}`}
                key={item.id}
                className="bg-white rounded-2xl overflow-hidden border border-secondary/10 shadow-sm hover:shadow-xl hover:border-primary/20 group transition-all duration-300 flex flex-col h-full cursor-pointer"
              >
                {/* Image */}
                <div className="h-48 overflow-hidden relative bg-[#faf9f6] flex items-center justify-center">
                  {item.imageUrl ? (
                    <img 
                      src={item.imageUrl} 
                      alt={language === 'ar' ? item.title : item.titleEn}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                    />
                  ) : (
                    <FileText className="w-12 h-12 text-secondary/20" />
                  )}
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-semibold bg-white/95 backdrop-blur-sm text-secondary border border-secondary/5">
                    <Calendar className="w-3 h-3 text-primary" />
                    {item.date}
                  </span>
                </div>

                {/* Content */}
                <div className="p-6 flex flex-col justify-between flex-grow space-y-4">
                  <div className="space-y-2">
                    <h3 className="font-extrabold text-sm sm:text-base text-secondary group-hover:text-primary transition-colors line-clamp-2 leading-relaxed">
                      {language === 'ar' ? item.title : (item.titleEn || item.title)}
                    </h3>
                    <p className="text-xs text-secondary/60 line-clamp-3 leading-relaxed">
                      {language === 'ar' ? item.desc : (item.descEn || item.desc)}
                    </p>
                  </div>
                  <div className="pt-2 flex items-center gap-1.5 text-xs font-bold text-primary border-t border-secondary/5">
                    <span>{t('news.readMore')}</span>
                    {dir === 'rtl' ? <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" /> : <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white border border-dashed border-secondary/20 rounded-3xl space-y-4">
            {activeTab === 'news' ? (
              <Newspaper className="w-12 h-12 text-secondary/30 mx-auto" />
            ) : (
              <Megaphone className="w-12 h-12 text-secondary/30 mx-auto" />
            )}
            <p className="text-sm text-secondary/50 font-semibold">
              {language === 'ar' ? 'لا توجد تغطيات أو إعلانات مطابقة حالياً.' : 'No media items or announcements found.'}
            </p>
          </div>
        )}
      </section>

    </div>
  );
}
